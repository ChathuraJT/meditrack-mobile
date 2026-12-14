const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
const path = require('node:path');
function compile(file, mocks = {}) {
  const filename = path.resolve(file);
  const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
  }).outputText;
  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  loaded.require = (name) => (name in mocks ? mocks[name] : require(name));
  loaded._compile(compiled, filename);
  return loaded.exports;
}
const dates = compile('src/features/channel-doctor/booking.ts');
test('booking dates use local calendar days and reject invalid or past dates', () => {
  const today = new Date(2026, 9, 20, 0, 5);
  assert.equal(dates.localDate(today), '2026-10-20');
  for (const value of [
    '2026-10-2',
    '2026-10-19',
    '2026-02-30',
    '2027-13-01',
    '2027-02-29',
    'not a date',
  ]) {
    assert.equal(dates.isBookableDate(value, today), false, value);
  }
  for (const value of ['2026-10-20', '2026-10-21', '2028-02-29'])
    assert.equal(dates.isBookableDate(value, today), true, value);
});
test('booking message separates a new token from an existing booking', () => {
  const appointment = {
    token_label: '#03',
    doctor_name: 'Dr. Test',
    appointment_date: '2026-10-20',
    estimated_time: '09:20 AM',
  };
  const booked = dates.bookingMessage({
    appointment: {
      ...appointment,
      session_start_time: '09:00 AM',
      estimated_wait_minutes: 20,
    },
  });
  assert.match(booked.title, /Confirmed/);
  assert.match(booked.body, /#03[^]*2026-10-20[^]*09:00 AM[^]*20 mins/);
  const existing = dates.bookingMessage({ already_booked: true, appointment });
  assert.equal(existing.title, 'You already have a booking');
  assert.match(existing.body, /No new token[^]*#03[^]*09:20 AM/);
  assert.doesNotMatch(existing.body, /0 mins/);
});
test('changing dates discards stale availability and blocks invalid booking and repeated submits', async () => {
  let cursor = 0;
  const states = [];
  const effects = [];
  const pending = [];
  let posts = 0;
  const react = {
    createElement: (type, props, ...children) => ({
      type,
      props: { ...props, children },
    }),
    useState(initial) {
      const id = cursor++;
      if (!(id in states)) states[id] = initial;
      return [
        states[id],
        (value) => {
          states[id] = typeof value === 'function' ? value(states[id]) : value;
        },
      ];
    },
    useRef(value) {
      const id = cursor++;
      return (states[id] ??= { current: value });
    },
    useCallback: (fn) => fn,
    useEffect: (fn) => {
      effects.push(fn);
    },
  };
  const doctor = {
    doctor_id: 'D1',
    doctors_name: 'Test Doctor',
    degrees: 'MBBS',
    working_hospital: 'Test Hospital',
    is_available: true,
  };
  const mocks = {
    react,
    'react-native': {
      View: 'View',
      ActivityIndicator: 'Spinner',
      StyleSheet: { create: (s) => s },
    },
    'expo-router': { useFocusEffect: (fn) => effects.push(fn) },
    './booking': dates,
    '@expo/vector-icons/Ionicons': 'Icon',
    '@/components/ui/AppMessage': { showMessage() {} },
    '@/components/ui/Screen': { Screen: 'Screen' },
    '@/components/ui/AppText': { AppText: 'Text' },
    '@/components/ui/ScreenHeader': { ScreenHeader: 'ScreenHeader' },
    '@/components/ui/AppButton': { AppButton: 'Button' },
    '@/components/ui/AppCard': { AppCard: 'Card' },
    '@/components/ui/AppInput': { AppInput: 'Input' },
    '@/components/ui/AppTextInput': { AppTextInput: 'TextInput' },
    '@/components/ui/Badge': { Badge: 'Badge' },
    '@/components/ui/CardHeader': {
      CardHeader: 'CardHeader',
      IconCircle: 'IconCircle',
    },
    '@/components/ui/OptionPills': { OptionPills: 'OptionPills' },
    '@/components/ui/Sheet': { Sheet: 'Sheet' },
    '@/features/home/DoctorQueue': {
      DoctorCard: 'DoctorCard',
      QueueTiles: 'QueueTiles',
      onlineUntil: () => 'online',
    },
    '@/theme/tokens': {
      useThemeColors: () => ({ care: { doctor: {} } }),
      radius: {},
    },
    '@/features/auth/AuthProvider': {
      useAuth: () => ({ session: { user: { username: 'patient' } } }),
    },
    '@/lib/api': {
      apiFetch: (url, options) => {
        if (options?.method === 'POST') {
          posts++;
          return new Promise(() => {});
        }
        if (url === '/get-doctor/')
          return Promise.resolve({ doctors: [doctor] });
        if (url.includes('my-queue'))
          return Promise.resolve({ has_appointment: false });
        return new Promise((resolve) => pending.push(resolve));
      },
    },
  };
  // The real booking sheet, so its disabled rule is tested too.
  const sheets = compile('src/features/home/QueueSheets.tsx', mocks);
  mocks['@/features/home/QueueSheets'] = sheets;
  const { ChannelDoctorScreen } = compile(
    'src/features/channel-doctor/ChannelDoctorScreen.tsx',
    mocks,
  );
  function render() {
    cursor = 0;
    effects.length = 0;
    return ChannelDoctorScreen();
  }
  function nodes(tree) {
    return !tree || typeof tree !== 'object'
      ? []
      : [tree, ...(tree.props?.children || []).flat(Infinity).flatMap(nodes)];
  }
  const flush = () => new Promise((resolve) => setImmediate(resolve));
  render();
  const cleanup = effects
    .map((effect) => effect())
    .filter((value) => typeof value === 'function');
  try {
    await flush();
    let tree = render();
    nodes(tree)
      .find((n) => n.type === 'DoctorCard')
      .props.onBook();
    const sheet = () => {
      const { type, props } = nodes(render()).find(
        (n) => n.type === sheets.BookingSheet,
      );
      return type(props);
    };
    assert.equal(sheet().props.visible, true);
    const dateInput = () =>
      nodes(sheet()).find(
        (n) => n.type === 'Input' && n.props.placeholder === 'YYYY-MM-DD',
      );
    dateInput().props.onChangeText('2099-01-01');
    pending[1]({ available: true, next_token: '2' });
    await flush();
    pending[0]({ available: false });
    await flush();
    const confirm = () => sheet().props.footer;
    assert.equal(
      confirm().props.disabled,
      false,
      'older response must not replace latest schedule',
    );
    dateInput().props.onChangeText('2099-01-0');
    assert.equal(confirm().props.disabled, true);
    assert.equal(posts, 0);
    dateInput().props.onChangeText('2099-01-02');
    pending[2]({ available: true });
    await flush();
    const submit = confirm().props.onPress;
    void submit();
    void submit();
    assert.equal(posts, 1, 'rapid taps must submit only once');
  } finally {
    cleanup.forEach((fn) => fn());
  }
});
