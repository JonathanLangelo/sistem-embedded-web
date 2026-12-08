import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Cpu,
  Zap,
  Thermometer,
  Sun,
  Fan,
  Bell,
  Volume2,
  VolumeX,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Play,
  Pause,
  RotateCcw,
  Terminal,
  Sliders,
  Upload,
  Code2,
  Award,
  AlertTriangle,
  Lightbulb,
  Power,
  Activity,
  Layers,
  Video,
  Home,
  Info,
  X,
  Check,
  Radio,
  StepForward,
  FileJson,
  Gauge,
  Shuffle,
  Wifi,
  WifiOff,
  TrendingUp,
  Bug,
} from 'lucide-react';

// ============================================================================
// 1. WEB AUDIO API SYNTHESIZER (TANPA FILE EKSTERNAL)
// ============================================================================
const createAudioEngine = () => {
  let ctx = null;

  const getContext = () => {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const playClick = (muted) => {
    if (muted) return;
    const audioCtx = getContext();
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.032);
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.036);
    } catch (_) {}
  };

  const playBuzzer = (muted, frequency = 1850, duration = 0.2) => {
    if (muted) return;
    const audioCtx = getContext();
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.01);
      gain.gain.setValueAtTime(0.085, now + duration - 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch (_) {}
  };

  const playAlarmPattern = (muted) => {
    if (muted) return;
    playBuzzer(false, 2000, 0.11);
    setTimeout(() => playBuzzer(false, 2000, 0.11), 150);
    setTimeout(() => playBuzzer(false, 2250, 0.18), 300);
  };

  const playQuizFeedback = (muted, isCorrect) => {
    if (muted) return;
    const audioCtx = getContext();
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const notes = isCorrect ? [523.25, 659.25, 783.99] : [311.13, 220.0];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.095;
        const dur = isCorrect ? 0.14 : 0.18;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = isCorrect ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(isCorrect ? 0.14 : 0.08, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.01);
      });
    } catch (_) {}
  };

  return { playClick, playBuzzer, playAlarmPattern, playQuizFeedback };
};

const audioEngine = createAudioEngine();

// ============================================================================
// 2. DATA STATIS: MODUL, PINOUT ESP32, & SOAL KUIS
// ============================================================================
const MODULES = [
  { id: 1, code: '01', title: 'Pengenalan Sistem Embedded', short: 'Diagram Blok' },
  { id: 2, code: '02', title: 'Anatomi Board ESP32', short: 'Pinout ESP32' },
  { id: 3, code: '03', title: 'Sinyal Digital & Breadboard', short: 'HIGH / LOW' },
  { id: 4, code: '04', title: 'Sinyal Analog & Konversi ADC', short: 'ADC 12-Bit' },
  { id: 5, code: '05', title: 'Sensor Lingkungan', short: 'Suhu & LDR' },
  { id: 6, code: '06', title: 'Aktuator Output', short: 'LED, Kipas, Buzzer' },
  { id: 7, code: '07', title: 'Logika Pemrograman Embedded', short: 'Debugger C++' },
  { id: 8, code: '08', title: 'Virtual Embedded Lab (Sandbox)', short: 'Lab Sandbox' },
  { id: 9, code: '09', title: 'Video Implementasi Hardware', short: 'Video Praktik' },
  { id: 10, code: '10', title: 'Rangkuman Sistem Otomasi', short: 'Ringkasan' },
];

const ESP32_LEFT_PINS = [
  { id: '3V3', label: '3V3', category: 'power', voltage: '3.3V Out', desc: 'Keluaran catu daya teregulasi 3.3V DC (maks ~600mA) untuk menyuplai sensor dan modul berlogika 3.3V.' },
  { id: 'EN', label: 'EN', category: 'control', voltage: '3.3V Logic', desc: 'Pin Enable / Reset chip ESP32. Menarik pin ini ke GND (LOW) akan me-restart mikrokontroler.' },
  { id: 'GPIO36', label: 'VP / G36', category: 'adc1', voltage: '0 - 3.3V (Input)', desc: 'ADC1 Channel 0. Khusus INPUT saja (tanpa pull-up/pull-down internal). Aman dipakai bersamaan dengan Wi-Fi.' },
  { id: 'GPIO39', label: 'VN / G39', category: 'adc1', voltage: '0 - 3.3V (Input)', desc: 'ADC1 Channel 3. Pin khusus INPUT analog/digital tanpa resistor internal. Ideal untuk sensor analog.' },
  { id: 'GPIO34', label: 'G34', category: 'adc1', voltage: '0 - 3.3V (Input)', desc: 'ADC1 Channel 6. Pin INPUT saja, sangat cocok untuk pembacaan sensor suhu atau potensiometer.' },
  { id: 'GPIO35', label: 'G35', category: 'adc1', voltage: '0 - 3.3V (Input)', desc: 'ADC1 Channel 7. Pin INPUT saja dengan resolusi 12-bit (0-4095), ideal untuk sensor cahaya LDR.' },
  { id: 'GPIO32', label: 'G32', category: 'adc1', voltage: '0 - 3.3V I/O', desc: 'Digital GPIO & ADC1 Channel 4 + Touch9. Mendukung input analog sekaligus output digital/PWM.' },
  { id: 'GPIO33', label: 'G33', category: 'adc1', voltage: '0 - 3.3V I/O', desc: 'Digital GPIO & ADC1 Channel 5 + Touch8. Stabil untuk pembacaan sensor analog saat Wi-Fi aktif.' },
  { id: 'GPIO25', label: 'G25', category: 'adc2', voltage: '0 - 3.3V I/O', desc: 'Digital GPIO, DAC1 (Digital-to-Analog), & ADC2_8. Catatan: ADC2 nonaktif saat Wi-Fi berjalan.' },
  { id: 'GPIO26', label: 'G26', category: 'adc2', voltage: '0 - 3.3V I/O', desc: 'Digital GPIO, DAC2, & ADC2_9. Dapat menghasilkan sinyal tegangan analog murni atau PWM.' },
  { id: 'GPIO27', label: 'G27', category: 'adc2', voltage: '0 - 3.3V I/O', desc: 'Digital GPIO, Touch7, & ADC2_7. Umumnya dipakai sebagai GPIO output/input digital.' },
  { id: 'GPIO14', label: 'G14', category: 'adc2', voltage: '0 - 3.3V I/O', desc: 'Digital GPIO, HSPI CLK, & ADC2_6. Mengeluarkan pulsa PWM singkat saat proses boot.' },
  { id: 'GPIO12', label: 'G12', category: 'adc2', voltage: '0 - 3.3V I/O', desc: 'Digital GPIO & ADC2_5 (Strapping Pin). Hindari menarik ke HIGH saat boot agar flash tidak gagal.' },
  { id: 'GND_L', label: 'GND', category: 'power', voltage: '0V (Referensi)', desc: 'Ground (0 Volt). Jalur referensi tegangan negatif untuk seluruh komponen sensor dan aktuator.' },
  { id: 'GPIO13', label: 'G13', category: 'adc2', voltage: '0 - 3.3V I/O', desc: 'Digital GPIO, Touch4, & ADC2_4. Fleksibel untuk kendali aktuator atau tombol digital.' },
];

const ESP32_RIGHT_PINS = [
  { id: 'VIN', label: 'VIN', category: 'power', voltage: '5V Input', desc: 'Tegangan masuk 5V DC dari sumber eksternal (atau VBUS USB) menuju regulator AMS1117 menjadi 3.3V.' },
  { id: 'GND_R', label: 'GND', category: 'power', voltage: '0V (Referensi)', desc: 'Ground (0 Volt) sisi kanan. Terhubung internal dengan seluruh pin GND pada board.' },
  { id: 'GPIO23', label: 'G23', category: 'digital', voltage: '3.3V I/O', desc: 'Digital GPIO & VSPI MOSI. Aman dan bebas strapping, ideal untuk relay, kipas, atau modul SPI.' },
  { id: 'GPIO22', label: 'G22', category: 'digital', voltage: '3.3V I/O', desc: 'Digital GPIO & default I2C SCL (Clock). Sering digunakan untuk LCD OLED atau sensor I2C.' },
  { id: 'TX0', label: 'TX0', category: 'digital', voltage: '3.3V UART', desc: 'GPIO 1 / UART0 Transmit. Mengirim data ke Serial Monitor via chip USB-UART CP2102.' },
  { id: 'RX0', label: 'RX0', category: 'digital', voltage: '3.3V UART', desc: 'GPIO 3 / UART0 Receive. Menerima data serial dari komputer saat upload firmware.' },
  { id: 'GPIO21', label: 'G21', category: 'digital', voltage: '3.3V I/O', desc: 'Digital GPIO & default I2C SDA (Data). Sangat andal untuk komunikasi sensor digital.' },
  { id: 'GPIO19', label: 'G19', category: 'digital', voltage: '3.3V I/O', desc: 'Digital GPIO & VSPI MISO. Aman digunakan sebagai input/output digital maupun PWM.' },
  { id: 'GPIO18', label: 'G18', category: 'digital', voltage: '3.3V I/O', desc: 'Digital GPIO & VSPI SCK. Sering dipakai mengendalikan driver relay/MOSFET kipas pendingin.' },
  { id: 'GPIO5', label: 'G5', category: 'digital', voltage: '3.3V I/O', desc: 'Digital GPIO & VSPI SS. Cocok untuk menggerakkan buzzer atau sinyal chip-select SPI.' },
  { id: 'GPIO17', label: 'G17', category: 'digital', voltage: '3.3V I/O', desc: 'Digital GPIO & UART2 TX2. Ideal untuk koneksi modul serial tambahan atau output PWM.' },
  { id: 'GPIO16', label: 'G16', category: 'digital', voltage: '3.3V I/O', desc: 'Digital GPIO & UART2 RX2. Stabil digunakan sebagai pin digital input/output.' },
  { id: 'GPIO4', label: 'G4', category: 'adc2', voltage: '0 - 3.3V I/O', desc: 'Digital GPIO & ADC2_0. Sangat umum dipakai untuk membaca Push Button atau sensor DHT.' },
  { id: 'GPIO2', label: 'G2', category: 'adc2', voltage: '0 - 3.3V I/O', desc: 'Digital GPIO & terhubung langsung ke LED Biru bawaan board (Built-in LED) & LED eksternal.' },
  { id: 'GPIO15', label: 'G15', category: 'adc2', voltage: '0 - 3.3V I/O', desc: 'Digital GPIO & ADC2_3 (Strapping Pin). Mengeluarkan log boot singkat saat board baru dinyalakan.' },
];

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: 'Dalam arsitektur dasar sistem embedded, manakah urutan aliran pemrosesan data otomasi yang tepat?',
    options: [
      'Aktuator -> Mikrokontroler -> Sensor',
      'Sensor (Input) -> Mikrokontroler (Process) -> Aktuator (Output)',
      'Mikrokontroler -> Sensor -> Sumber Daya',
      'Serial Monitor -> Aktuator -> Sensor',
    ],
    correctIndex: 1,
    explanation: 'Sistem embedded bekerja membaca kondisi fisik melalui Sensor (Input), mengolah logika keputusan di Mikrokontroler (Process), lalu menggerakkan Aktuator (Output).',
  },
  {
    id: 2,
    question: 'Berapakah tegangan logika kerja (GPIO operating voltage) standar pada pin digital mikrokontroler ESP32?',
    options: ['1.8 Volt', '3.3 Volt', '5.0 Volt', '12.0 Volt'],
    correctIndex: 1,
    explanation: 'Pin GPIO ESP32 bekerja pada level logika 3.3V (HIGH ≈ 3.3V, LOW = 0V). Memberi tegangan 5V langsung ke pin GPIO dapat merusak chip ESP32.',
  },
  {
    id: 3,
    question: 'Mengapa pin pada kelompok ADC1 (seperti GPIO 32 - 39) lebih disarankan untuk sensor analog dibandingkan ADC2 saat menggunakan fitur Wi-Fi ESP32?',
    options: [
      'Karena ADC1 beroperasi pada tegangan 12V',
      'Karena ADC2 tidak dapat digunakan saat modul Wi-Fi sedang aktif',
      'Karena ADC1 hanya mendukung sinyal digital HIGH/LOW',
      'Karena pin ADC2 tidak memiliki koneksi ke Ground',
    ],
    correctIndex: 1,
    explanation: 'Pada arsitektur ESP32, peripheral ADC2 berbagi sumber daya dengan driver Wi-Fi, sehingga pembacaan analogRead() pada ADC2 akan gagal saat Wi-Fi aktif.',
  },
  {
    id: 4,
    question: 'Pada rangkaian Push Button digital ke pin input ESP32, apa fungsi utama dari resistor pull-down 10kΩ yang dihubungkan ke GND?',
    options: [
      'Menaikkan tegangan input menjadi 5V agar lebih kuat',
      'Memastikan pin terbaca stabil LOW (0V) saat tombol tidak ditekan (mencegah floating)',
      'Mengubah sinyal digital menjadi analog 12-bit',
      'Membunyikan buzzer secara otomatis setiap 1 detik',
    ],
    correctIndex: 1,
    explanation: 'Tanpa resistor pull-down (atau pull-up), pin input yang terbuka menjadi mengambang (floating) dan rentan membaca noise listrik secara acak.',
  },
  {
    id: 5,
    question: 'ESP32 memiliki ADC dengan resolusi 12-bit pada rentang 0V hingga 3.3V. Jika tegangan sensor yang terbaca adalah 1.65V (tepat setengah skala), berapakah nilai digital ADC yang dihasilkan?',
    options: ['512', '1023', '2048', '4095'],
    correctIndex: 2,
    explanation: 'Resolusi 12-bit menghasilkan rentang 0 hingga 4095 (2^12 - 1). Setengah dari 3.3V (1.65V) akan dikonversi mendekati nilai tengah yaitu ~2048.',
  },
  {
    id: 6,
    question: 'Bagaimana karakteristik fisik sensor cahaya LDR (Light Dependent Resistor) ketika intensitas cahaya yang mengenainya semakin TERANG?',
    options: [
      'Nilai resistansinya menurun drastis sehingga arus listrik lebih mudah mengalir',
      'Nilai resistansinya naik hingga tak terhingga',
      'LDR berubah fungsi menjadi aktuator penghasil cahaya',
      'Tegangan referensi board langsung turun ke 0V',
    ],
    correctIndex: 0,
    explanation: 'Semakin banyak foton cahaya mengenai permukaan semikonduktor LDR, semakin banyak pembawa muatan bebas sehingga resistansinya menurun tajam.',
  },
  {
    id: 7,
    question: 'Mengapa aktuator berdaya besar seperti kipas DC atau solenoid tidak boleh dihubungkan langsung ke pin GPIO ESP32 tanpa driver (transistor/MOSFET/relay)?',
    options: [
      'Karena pin GPIO ESP32 hanya mampu menyuplai arus kecil (~12-40 mA) dan tegangan 3.3V',
      'Karena kipas DC hanya bekerja dengan sinyal UART serial',
      'Karena kode C++ tidak mendukung pengendalian kipas',
      'Karena pin GPIO tidak memiliki polaritas positif',
    ],
    correctIndex: 0,
    explanation: 'Arus maksimum per pin GPIO ESP32 sangat terbatas. Beban induktif/arus besar seperti kipas DC memerlukan driver (MOSFET/Relay) dan catu daya terpisah.',
  },
  {
    id: 8,
    question: 'Di dalam struktur pemrograman Arduino/ESP32 (C++), kode yang harus dieksekusi HANYA SATU KALI saat mikrokontroler pertama kali menyala diletakkan di dalam fungsi...',
    options: ['void loop()', 'void setup()', 'if (Serial.available())', 'digitalWrite()'],
    correctIndex: 1,
    explanation: 'Fungsi void setup() dijalankan satu kali saat boot/reset untuk inisialisasi pinMode(), Serial.begin(), dan konfigurasi awal, sedangkan void loop() berjalan terus-menerus.',
  },
  {
    id: 9,
    question: 'Perhatikan potongan kode: if (suhu >= 32) { digitalWrite(PIN_KIPAS, HIGH); } else { digitalWrite(PIN_KIPAS, LOW); }. Apa yang terjadi jika sensor membaca suhu tepat 32°C?',
    options: [
      'Kipas tetap mati karena menggunakan operator >=',
      'Kipas menyala (HIGH) karena kondisi 32 >= 32 bernilai benar (true)',
      'Mikrokontroler mengalami error kompilasi',
      'Kipas menyala dengan kecepatan 50% secara acak',
    ],
    correctIndex: 1,
    explanation: 'Operator >= berarti "lebih besar atau sama dengan". Karena 32 sama dengan 32, blok if dieksekusi dan kipas diberi logika HIGH (menyala).',
  },
  {
    id: 10,
    question: 'Apa kegunaan utama jendela Serial Monitor (misal via Serial.println()) saat melakukan pengujian dan debugging sistem otomasi mikrokontroler?',
    options: [
      'Menggantikan fungsi resistor pada LED di breadboard',
      'Menampilkan data pembacaan sensor dan status logika program secara real-time ke layar komputer',
      'Meningkatkan kecepatan clock CPU ESP32 hingga 10 GHz',
      'Mengubah kabel jumper menjadi koneksi nirkabel Bluetooth',
    ],
    correctIndex: 1,
    explanation: 'Serial Monitor memungkinkan developer memantau nilai mentah ADC, hasil konversi suhu/cahaya, dan alur percabangan logika secara real-time saat debugging.',
  },
];

// ============================================================================
// 3. KOMPONEN UI TAKTIL (NEO-BRUTALIST HARDWARE MANUAL)
// ============================================================================
const TactileCard = ({ children, className = '', dark = false }) => (
  <div
    className={`border-2 border-zinc-900 rounded-md shadow-[4px_4px_0px_#18181B] ${
      dark ? 'bg-zinc-900 text-zinc-100' : 'bg-white text-zinc-900'
    } ${className}`}
  >
    {children}
  </div>
);

const TactileButton = ({
  children,
  onClick,
  onMouseDown,
  onMouseUp,
  onMouseLeave,
  onTouchStart,
  onTouchEnd,
  variant = 'default',
  disabled = false,
  className = '',
  type = 'button',
  title,
}) => {
  const styles = {
    default: 'bg-white text-zinc-900 hover:bg-zinc-50',
    primary: 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400',
    amber: 'bg-amber-400 text-zinc-950 hover:bg-amber-300',
    dark: 'bg-zinc-900 text-emerald-400 hover:bg-zinc-800',
    danger: 'bg-red-500 text-white hover:bg-red-400',
  };

  return (
    <button
      type={type}
      title={title}
      disabled={disabled}
      onClick={onClick}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className={`inline-flex items-center justify-center gap-2 font-semibold border-2 border-zinc-900 rounded-md px-4 py-2.5 shadow-[4px_4px_0px_#18181B] transition-all cursor-pointer select-none ${
        disabled
          ? 'opacity-45 cursor-not-allowed bg-zinc-200 text-zinc-500 shadow-[2px_2px_0px_#18181B]'
          : `${styles[variant]} active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#18181B]`
      } ${className}`}
    >
      {children}
    </button>
  );
};

const SpecBadge = ({ children, color = 'zinc', className = '' }) => {
  const colors = {
    zinc: 'bg-zinc-100 text-zinc-900 border-zinc-900',
    emerald: 'bg-emerald-100 text-emerald-900 border-zinc-900',
    amber: 'bg-amber-100 text-amber-950 border-zinc-900',
    dark: 'bg-zinc-900 text-emerald-400 border-zinc-900',
    red: 'bg-red-100 text-red-900 border-zinc-900',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider px-2.5 py-1 border-2 rounded-sm ${colors[color]} ${className}`}
    >
      {children}
    </span>
  );
};

// ============================================================================
// 4. SHARED REALISTIC HARDWARE SVG PRIMITIVES
// ============================================================================

/**
 * Kabel Jumper Dupont realistis dengan bayangan, isolasi, sorotan inti, & konektor ujung.
 */
const DupontWire = ({
  d,
  color = '#10B981',
  active = false,
  highlight = false,
  dimmed = false,
  startPt,
  endPt,
  pulseColor = '#FFFFFF',
}) => (
  <g opacity={dimmed ? 0.25 : 1} style={{ transition: 'opacity 150ms ease' }}>
    {/* Wire Drop Shadow */}
    <path
      d={d}
      fill="none"
      stroke="rgba(0,0,0,0.28)"
      strokeWidth={highlight ? 7.5 : 5.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      transform="translate(0, 2)"
    />
    {/* Highlight Halo */}
    {highlight && (
      <path
        d={d}
        fill="none"
        stroke="#FACC15"
        strokeWidth="8.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
    )}
    {/* Wire Insulation */}
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Glossy Core */}
    <path
      d={d}
      fill="none"
      stroke="rgba(255,255,255,0.3)"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Active Electron Pulse Flow */}
    {active && (
      <path
        d={d}
        fill="none"
        stroke={pulseColor}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="wire-flow"
      />
    )}
    {/* Dupont Connector Boots */}
    {startPt && (
      <rect
        x={startPt[0] - 4}
        y={startPt[1] - 4}
        width="8"
        height="8"
        rx="1.5"
        fill="#18181B"
        stroke="#09090B"
        strokeWidth="1"
      />
    )}
    {endPt && (
      <rect
        x={endPt[0] - 4}
        y={endPt[1] - 4}
        width="8"
        height="8"
        rx="1.5"
        fill="#18181B"
        stroke="#09090B"
        strokeWidth="1"
      />
    )}
  </g>
);

/**
 * Breadboard Solderless Realistis (30 kolom dengan rel + / - dan lekukan DIP tengah).
 */
const BreadboardSvg = ({ x = 0, y = 0, cols = 28, pitch = 14 }) => {
  const width = cols * pitch + 32;
  const height = 186;
  const startX = 18;
  const topRows = [44, 57, 70, 83, 96];
  const botRows = [120, 133, 146, 159, 172];

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Drop Shadow */}
      <rect x="3" y="4" width={width} height={height} rx="6" fill="rgba(0,0,0,0.22)" />
      {/* ABS Off-White Plastic Body */}
      <rect x="0" y="0" width={width} height={height} rx="6" fill="#F8F7F3" stroke="#18181B" strokeWidth="2" />
      <rect x="4" y="4" width={width - 8} height={height - 8} rx="4" fill="none" stroke="#E4E4E7" strokeWidth="1" />

      {/* Top Power Rail (+ Merah, - Biru) */}
      <line x1={startX - 4} y1="13" x2={width - 14} y2="13" stroke="#DC2626" strokeWidth="1.8" />
      <line x1={startX - 4} y1="29" x2={width - 14} y2="29" stroke="#2563EB" strokeWidth="1.8" />
      <text x="7" y="17" className="font-mono text-[9px] font-black" fill="#DC2626">+</text>
      <text x="8" y="32" className="font-mono text-[10px] font-black" fill="#2563EB">-</text>

      {/* Center DIP Trench */}
      <rect x="10" y="103" width={width - 20} height="10" rx="2" fill="#E4E4E7" stroke="#D4D4D8" strokeWidth="1" />

      {/* Row Labels (a-e, f-j) */}
      {['a', 'b', 'c', 'd', 'e'].map((lbl, idx) => (
        <text key={lbl} x="7" y={topRows[idx] + 3} className="font-mono text-[7px] font-bold" fill="#71717A">
          {lbl}
        </text>
      ))}
      {['f', 'g', 'h', 'i', 'j'].map((lbl, idx) => (
        <text key={lbl} x="7" y={botRows[idx] + 3} className="font-mono text-[7px] font-bold" fill="#71717A">
          {lbl}
        </text>
      ))}

      {/* Tie-Points Matrix */}
      {Array.from({ length: cols }).map((_, c) => {
        const cx = startX + c * pitch;
        const showRailHole = c % 6 !== 5;
        return (
          <g key={c}>
            {/* Column number every 5 cols */}
            {(c === 0 || (c + 1) % 5 === 0) && (
              <text x={cx} y="40" textAnchor="middle" className="font-mono text-[7px] font-bold" fill="#71717A">
                {c + 1}
              </text>
            )}
            {/* Top rail holes */}
            {showRailHole && (
              <>
                <rect x={cx - 2.3} y="16" width="4.6" height="4.6" rx="0.8" fill="#27272A" />
                <rect x={cx - 2.3} y="22" width="4.6" height="4.6" rx="0.8" fill="#27272A" />
              </>
            )}
            {/* Main Matrix Rows */}
            {topRows.map((ry, r) => (
              <rect key={`t-${r}`} x={cx - 2.3} y={ry - 2.3} width="4.6" height="4.6" rx="0.8" fill="#27272A" />
            ))}
            {botRows.map((ry, r) => (
              <rect key={`b-${r}`} x={cx - 2.3} y={ry - 2.3} width="4.6" height="4.6" rx="0.8" fill="#27272A" />
            ))}
          </g>
        );
      })}
    </g>
  );
};

const SvgLabelPill = ({ x = 0, y = 0, text }) => {
  const width = Math.max(32, text.length * 5.6 + 10);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-width / 2}
        y="-7.5"
        width={width}
        height="13"
        rx="2.5"
        fill="#FFFFFF"
        fillOpacity="0.95"
        stroke="#18181B"
        strokeWidth="1.2"
      />
      <text x="0" y="2" textAnchor="middle" className="font-mono text-[7.5px] font-black" fill="#18181B">
        {text}
      </text>
    </g>
  );
};

/**
 * Resistor Aksial 4-Gelang Realistis dengan warna standar IEC.
 */
const AxialResistorSvg = ({
  x = 0,
  y = 0,
  horizontal = true,
  bands = ['#DC2626', '#DC2626', '#92400E', '#FACC15'],
  label = '220Ω',
}) => {
  if (!horizontal) {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <line x1="0" y1="-22" x2="0" y2="22" stroke="#94A3B8" strokeWidth="2.4" />
        <rect x="-5.5" y="-13" width="11" height="26" rx="4" fill="#FDE68A" stroke="#18181B" strokeWidth="1.4" />
        {bands.map((b, i) => (
          <rect key={i} x="-5" y={-9 + i * 5} width="10" height="2.6" fill={b} />
        ))}
        {label && <SvgLabelPill x={24} y={0} text={label} />}
      </g>
    );
  }
  return (
    <g transform={`translate(${x}, ${y})`}>
      <line x1="-22" y1="0" x2="22" y2="0" stroke="#94A3B8" strokeWidth="2.4" />
      <rect x="-13" y="-5.5" width="26" height="11" rx="4" fill="#FDE68A" stroke="#18181B" strokeWidth="1.4" />
      {bands.map((b, i) => (
        <rect key={i} x={-9 + i * 5} y="-5" width="2.6" height="10" fill={b} />
      ))}
      {label && <SvgLabelPill x={0} y={-14} text={label} />}
    </g>
  );
};

/**
 * LED 5mm THT Realistis (kubah bening, refleksi, anoda/katoda internal, & halo pendaran).
 */
const Led5mmSvg = ({ x = 0, y = 0, active = false, intensity = 1, color = '#EF4444', label = 'LED', labelOffsetY = -24 }) => {
  const glowOpacity = active ? Math.max(0.15, Math.min(0.65, intensity * 0.6)) : 0;
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Metal Leads spaced 14px (-7, +7) to fit standard breadboard columns */}
      <line x1="-7" y1="8" x2="-7" y2="22" stroke="#94A3B8" strokeWidth="2.2" />
      <line x1="7" y1="8" x2="7" y2="22" stroke="#94A3B8" strokeWidth="2.2" />
      {/* Halo Glow */}
      {active && (
        <>
          <circle cx="0" cy="-6" r={18 + intensity * 12} fill={color} opacity={glowOpacity * 0.45} />
          <circle cx="0" cy="-6" r={11 + intensity * 6} fill={color} opacity={glowOpacity} />
        </>
      )}
      {/* Epoxy Dome */}
      <path
        d="M -10 6 L -10 -7 A 10 10 0 0 1 10 -7 L 10 6 Z"
        fill={active ? color : '#7F1D1D'}
        fillOpacity={active ? 0.35 + intensity * 0.65 : 0.4}
        stroke="#18181B"
        strokeWidth="1.8"
      />
      {/* Internal Anvil & Post */}
      <path d="M -4 5 L -4 -4 L 1 -6" fill="none" stroke="#E4E4E7" strokeWidth="1.5" opacity="0.7" />
      <path d="M 4 5 L 4 -3" fill="none" stroke="#E4E4E7" strokeWidth="1.5" opacity="0.7" />
      {/* Rim Collar */}
      <rect x="-12" y="4" width="24" height="4.5" rx="1.5" fill={active ? color : '#991B1B'} stroke="#18181B" strokeWidth="1.5" />
      {/* Specular Reflection */}
      <path d="M -6 -8 A 6 6 0 0 1 -2 -12" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
      {label && <SvgLabelPill x={0} y={labelOffsetY} text={label} />}
    </g>
  );
};

/**
 * Push Button Taktil 4-Kaki Realistis di atas celah tengah breadboard.
 */
const PushButtonSvg = ({ x = 0, y = 0, pressed = false, onClick, onMouseDown, onMouseUp, label = 'BTN' }) => (
  <g
    transform={`translate(${x}, ${y})`}
    onClick={onClick}
    onMouseDown={onMouseDown}
    onMouseUp={onMouseUp}
    className="cursor-pointer"
  >
    {/* 4 Metal Pins spaced 28px (-14, +14) */}
    <rect x="-16" y="-19" width="4" height="8" fill="#94A3B8" stroke="#18181B" strokeWidth="1" />
    <rect x="12" y="-19" width="4" height="8" fill="#94A3B8" stroke="#18181B" strokeWidth="1" />
    <rect x="-16" y="11" width="4" height="8" fill="#94A3B8" stroke="#18181B" strokeWidth="1" />
    <rect x="12" y="11" width="4" height="8" fill="#94A3B8" stroke="#18181B" strokeWidth="1" />
    {/* Brushed Steel Housing */}
    <rect x="-18" y="-12" width="36" height="24" rx="3" fill="#CBD5E1" stroke="#18181B" strokeWidth="1.8" />
    {/* 4 Corner Rivets */}
    {[
      [-13, -8],
      [13, -8],
      [-13, 8],
      [13, 8],
    ].map(([rx, ry], i) => (
      <circle key={i} cx={rx} cy={ry} r="1.8" fill="#475569" />
    ))}
    {/* Tactile Plunger Cap */}
    <circle
      cx="0"
      cy={pressed ? 1 : 0}
      r="8.5"
      fill={pressed ? '#10B981' : '#18181B'}
      stroke="#09090B"
      strokeWidth="1.5"
    />
    <circle cx="-2.5" cy={pressed ? -1.5 : -2.5} r="2" fill="rgba(255,255,255,0.28)" />
    {label && <SvgLabelPill x={0} y={29} text={label} />}
  </g>
);

/**
 * Piezo Buzzer Silinder Hitam Realistis.
 */
const PiezoBuzzerSvg = ({ x = 0, y = 0, active = false, onClick, label = 'BUZZER', labelOffsetY = 34 }) => (
  <g transform={`translate(${x}, ${y})`} onClick={onClick} className={onClick ? 'cursor-pointer' : ''}>
    {/* Pins spaced 14px (-7, +7) */}
    <line x1="-7" y1="16" x2="-7" y2="26" stroke="#94A3B8" strokeWidth="2.2" />
    <line x1="7" y1="16" x2="7" y2="26" stroke="#94A3B8" strokeWidth="2.2" />
    {/* Drop Shadow */}
    <circle cx="2" cy="3" r="20" fill="rgba(0,0,0,0.25)" />
    {/* Outer Cylinder */}
    <circle cx="0" cy="0" r="20" fill="#1F242A" stroke="#18181B" strokeWidth="2" />
    <circle cx="0" cy="0" r="16" fill="#272D35" stroke="#3F3F46" strokeWidth="1" />
    {/* Acoustic Hole */}
    <circle cx="0" cy="0" r="5" fill={active ? '#FACC15' : '#09090B'} stroke="#52525B" strokeWidth="1.2" />
    {/* Polarity Mark */}
    <text x="-10" y="-6" className="font-mono text-[8px] font-black" fill="#E4E4E7">+</text>
    {/* Sound Waves when Active */}
    {active && (
      <>
        <circle cx="0" cy="0" r="25" fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 3" />
        <circle cx="0" cy="0" r="31" fill="none" stroke="#FACC15" strokeWidth="1.5" strokeDasharray="4 4" />
      </>
    )}
    {label && <SvgLabelPill x={0} y={labelOffsetY} text={label} />}
  </g>
);

/**
 * Board ESP32 DevKit V1 Realistis (Compact Mode untuk Canvas Lab / Breadboard).
 */
const Esp32CompactSvg = ({
  x = 0,
  y = 0,
  pwrOn = true,
  ledG2On = false,
  txBlink = false,
  selected = false,
  onClick,
}) => (
  <g transform={`translate(${x}, ${y})`} onClick={onClick} className={onClick ? 'cursor-pointer' : ''}>
    <defs>
      <linearGradient id="shieldMetal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#E2E8F0" />
        <stop offset="50%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#94A3B8" />
      </linearGradient>
    </defs>

    {/* Board Shadow */}
    <rect x="4" y="5" width="128" height="236" rx="6" fill="rgba(0,0,0,0.25)" />
    {/* Selection Ring */}
    {selected && (
      <rect x="-4" y="-4" width="136" height="244" rx="9" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 3" />
    )}
    {/* Matte Dark PCB */}
    <rect x="0" y="0" width="128" height="236" rx="6" fill="#181C20" stroke="#09090B" strokeWidth="2" />

    {/* Mounting Holes */}
    {[
      [9, 9],
      [119, 9],
      [9, 227],
      [119, 227],
    ].map(([mx, my], i) => (
      <circle key={i} cx={mx} cy={my} r="3.8" fill="#F4F3EE" stroke="#CA8A04" strokeWidth="1.5" />
    ))}

    {/* Antenna PCB Area */}
    <rect x="26" y="4" width="76" height="24" fill="#111316" />
    <path
      d="M 34 22 V 9 H 46 V 22 H 58 V 9 H 70 V 22 H 82 V 9 H 94 V 22"
      fill="none"
      stroke="#CA8A04"
      strokeWidth="2"
    />

    {/* Brushed Aluminum RF Shield */}
    <rect x="24" y="28" width="80" height="72" rx="3" fill="url(#shieldMetal)" stroke="#475569" strokeWidth="1.5" />
    <text x="64" y="57" textAnchor="middle" className="font-mono text-[9px] font-black" fill="#1E293B">
      ESP-WROOM-32
    </text>
    <text x="64" y="70" textAnchor="middle" className="font-mono text-[6.5px] font-bold" fill="#475569">
      Wi-Fi + BLE // 3.3V
    </text>
    <rect x="40" y="79" width="48" height="10" rx="1.5" fill="#1E293B" opacity="0.15" />

    {/* Voltage Regulator AMS1117 */}
    <rect x="28" y="118" width="22" height="18" rx="1.5" fill="#0F172A" stroke="#64748B" strokeWidth="1" />
    <rect x="33" y="114" width="12" height="4" fill="#CBD5E1" />
    <text x="39" y="145" textAnchor="middle" className="font-mono text-[5.5px]" fill="#94A3B8">
      AMS1117
    </text>

    {/* CP2102 USB-UART */}
    <rect x="74" y="148" width="26" height="26" rx="2" fill="#0F172A" stroke="#64748B" strokeWidth="1" />
    <text x="87" y="163" textAnchor="middle" className="font-mono text-[6px]" fill="#4ADE80">
      CP2102
    </text>

    {/* Onboard LEDs */}
    {/* PWR Red LED */}
    <circle cx="30" cy="176" r="3" fill={pwrOn ? '#EF4444' : '#450A0A'} />
    {pwrOn && <circle cx="30" cy="176" r="6" fill="#EF4444" opacity="0.35" />}
    <text x="39" y="178" className="font-mono text-[6px]" fill="#FCA5A5">PWR</text>

    {/* GPIO2 Blue LED */}
    <circle cx="96" cy="186" r="3" fill={ledG2On ? '#3B82F6' : '#172554'} />
    {ledG2On && <circle cx="96" cy="186" r="7" fill="#60A5FA" opacity="0.5" />}
    <text x="80" y="188" className="font-mono text-[6px]" fill="#93C5FD">G2</text>

    {/* TX Amber LED */}
    <circle cx="64" cy="182" r="2.5" fill={txBlink ? '#FACC15' : '#422006'} />
    {txBlink && <circle cx="64" cy="182" r="5" fill="#FACC15" opacity="0.45" />}

    {/* EN & BOOT Switches */}
    <rect x="22" y="196" width="18" height="14" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
    <circle cx="31" cy="203" r="3.5" fill="#18181B" />
    <text x="31" y="218" textAnchor="middle" className="font-mono text-[6px]" fill="#CBD5E1">EN</text>

    <rect x="88" y="196" width="18" height="14" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
    <circle cx="97" cy="203" r="3.5" fill="#18181B" />
    <text x="97" y="218" textAnchor="middle" className="font-mono text-[6px]" fill="#CBD5E1">BOOT</text>

    {/* Micro USB Port */}
    <rect x="46" y="213" width="36" height="25" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
    <rect x="52" y="220" width="24" height="14" rx="1" fill="#334155" />

    {/* Gold Pin Header Strips Left & Right (12 representative pins cleanly spaced) */}
    {['3V3', 'EN', 'G36', 'G39', 'G34', 'G35', 'G32', 'G33', 'G25', 'G26', 'G14', 'GND'].map((lbl, idx) => {
      const py = 26 + idx * 16;
      return (
        <g key={`L-${lbl}`}>
          <circle cx="7" cy={py} r="3.6" fill="#FACC15" stroke="#854D0E" strokeWidth="1" />
          <circle cx="7" cy={py} r="1.4" fill="#18181B" />
          <text x="14" y={py + 2.5} className="font-mono text-[6px] font-bold" fill="#E2E8F0">
            {lbl}
          </text>
        </g>
      );
    })}

    {['VIN', 'GND', 'G23', 'G22', 'TX0', 'RX0', 'G21', 'G19', 'G18', 'G5', 'G4', 'G2'].map((lbl, idx) => {
      const py = 26 + idx * 16;
      return (
        <g key={`R-${lbl}`}>
          <circle cx="121" cy={py} r="3.6" fill="#FACC15" stroke="#854D0E" strokeWidth="1" />
          <circle cx="121" cy={py} r="1.4" fill="#18181B" />
          <text x="114" y={py + 2.5} textAnchor="end" className="font-mono text-[6px] font-bold" fill="#E2E8F0">
            {lbl}
          </text>
        </g>
      );
    })}
  </g>
);

/**
 * Modul Sensor Suhu DHT22/NTC (casing putih berlubang + PCB breakout 3-pin).
 */
const Dht22ModuleSvg = ({ x = 0, y = 0, temp = 27, isHot = false, selected = false, onClick }) => (
  <g transform={`translate(${x}, ${y})`} onClick={onClick} className={onClick ? 'cursor-pointer' : ''}>
    {/* Shadow */}
    <rect x="3" y="4" width="76" height="106" rx="4" fill="rgba(0,0,0,0.22)" />
    {selected && (
      <rect x="-4" y="-4" width="84" height="114" rx="7" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 3" />
    )}
    {/* Breakout Green PCB */}
    <rect x="0" y="46" width="76" height="62" rx="4" fill="#047857" stroke="#18181B" strokeWidth="2" />
    {/* White DHT22 Housing */}
    <rect x="8" y="0" width="60" height="62" rx="4" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
    {/* Screw hole at top */}
    <circle cx="38" cy="8" r="3" fill="#CBD5E1" stroke="#18181B" strokeWidth="1" />
    {/* Ventilation Grille */}
    {[0, 1, 2, 3].map((row) =>
      [0, 1, 2, 3].map((col) => (
        <rect
          key={`${row}-${col}`}
          x={16 + col * 12}
          y={17 + row * 9}
          width="8"
          height="5.5"
          rx="1"
          fill={isHot ? '#FCA5A5' : '#E2E8F0'}
          stroke="#64748B"
          strokeWidth="0.8"
        />
      ))
    )}
    {/* Heat Waves when hot */}
    {isHot && (
      <g stroke="#EF4444" strokeWidth="2" fill="none">
        <path d="M 73 20 Q 81 12 73 4" />
        <path d="M 81 26 Q 89 18 81 10" />
      </g>
    )}
    {/* PCB Markings & 3 Header Pins */}
    <text x="38" y="76" textAnchor="middle" className="font-mono text-[8px] font-black" fill="#FFFFFF">
      TEMP // {temp}°C
    </text>
    {/* Tiny Power LED cleanly in PCB corner */}
    <circle cx="67" cy="54" r="2.6" fill="#4ADE80" />
    {/* 3 Pins: VCC, AO, GND */}
    {[
      { px: 19, lbl: 'VCC' },
      { px: 38, lbl: 'AO' },
      { px: 57, lbl: 'GND' },
    ].map((p) => (
      <g key={p.lbl}>
        <text x={p.px} y="92" textAnchor="middle" className="font-mono text-[6.5px] font-bold" fill="#E2E8F0">
          {p.lbl}
        </text>
        <rect x={p.px - 2.5} y="98" width="5" height="14" fill="#FACC15" stroke="#18181B" strokeWidth="1" />
      </g>
    ))}
  </g>
);

/**
 * Modul Sensor Cahaya LDR (Photoresistor Breakout PCB Biru + Trimpot + LM393).
 */
const LdrModuleSvg = ({ x = 0, y = 0, light = 60, selected = false, onClick }) => (
  <g transform={`translate(${x}, ${y})`} onClick={onClick} className={onClick ? 'cursor-pointer' : ''}>
    {/* Shadow */}
    <rect x="3" y="4" width="76" height="106" rx="4" fill="rgba(0,0,0,0.22)" />
    {selected && (
      <rect x="-4" y="-4" width="84" height="114" rx="7" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 3" />
    )}
    {/* Blue Breakout PCB */}
    <rect x="0" y="24" width="76" height="84" rx="4" fill="#1D4ED8" stroke="#18181B" strokeWidth="2" />
    {/* LDR Sensor Disc protruding at top */}
    <line x1="28" y1="24" x2="28" y2="14" stroke="#94A3B8" strokeWidth="2" />
    <line x1="48" y1="24" x2="48" y2="14" stroke="#94A3B8" strokeWidth="2" />
    <circle cx="38" cy="14" r="15" fill={light > 40 ? '#FDE68A' : '#94A3B8'} stroke="#18181B" strokeWidth="1.8" />
    <path
      d="M 27 9 H 49 L 27 14 H 49 L 27 19 H 49"
      fill="none"
      stroke="#B45309"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Light Rays hitting LDR */}
    {light > 25 && (
      <g stroke="#FACC15" strokeWidth="2">
        <line x1="6" y1="2" x2="18" y2="10" />
        <line x1="4" y1="14" x2="17" y2="16" />
      </g>
    )}
    {/* LM393 Comparator Chip */}
    <rect x="12" y="42" width="22" height="18" rx="1.5" fill="#18181B" stroke="#94A3B8" strokeWidth="0.8" />
    <text x="23" y="53" textAnchor="middle" className="font-mono text-[5.5px]" fill="#CBD5E1">LM393</text>
    {/* Blue Trimpot */}
    <rect x="44" y="40" width="20" height="20" rx="2" fill="#3B82F6" stroke="#18181B" strokeWidth="1.2" />
    <circle cx="54" cy="50" r="5" fill="#E2E8F0" stroke="#18181B" strokeWidth="1" />
    <line x1="51" y1="47" x2="57" y2="53" stroke="#18181B" strokeWidth="1.2" />

    <text x="38" y="76" textAnchor="middle" className="font-mono text-[8px] font-black" fill="#FFFFFF">
      LDR // {light}%
    </text>
    {/* 3 Pins */}
    {[
      { px: 19, lbl: 'VCC' },
      { px: 38, lbl: 'AO' },
      { px: 57, lbl: 'GND' },
    ].map((p) => (
      <g key={p.lbl}>
        <text x={p.px} y="92" textAnchor="middle" className="font-mono text-[6.5px] font-bold" fill="#DBEAFE">
          {p.lbl}
        </text>
        <rect x={p.px - 2.5} y="98" width="5" height="14" fill="#FACC15" stroke="#18181B" strokeWidth="1" />
      </g>
    ))}
  </g>
);

/**
 * Modul Relay 5V + Kipas Pendingin Brushless DC Realistis.
 */
const RelayFanAssemblySvg = ({ x = 0, y = 0, active = false, speed = 2, selected = false, onClick }) => {
  const dur = !active || speed === 0 ? '0s' : speed === 1 ? '1.2s' : '0.35s';
  return (
    <g transform={`translate(${x}, ${y})`} onClick={onClick} className={onClick ? 'cursor-pointer' : ''}>
      {selected && (
        <rect x="-6" y="-6" width="212" height="118" rx="8" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 3" />
      )}
      {/* 5V Relay Module PCB (Left) */}
      <rect x="2" y="16" width="76" height="84" rx="4" fill="rgba(0,0,0,0.2)" />
      <rect x="0" y="14" width="76" height="84" rx="4" fill="#DC2626" stroke="#18181B" strokeWidth="2" />
      {/* Blue SRD-05VDC Relay Cube */}
      <rect x="10" y="22" width="40" height="44" rx="2" fill="#2563EB" stroke="#18181B" strokeWidth="1.5" />
      <text x="30" y="42" textAnchor="middle" className="font-mono text-[6px] font-bold" fill="#FFFFFF">
        SRD-05V
      </text>
      <text x="30" y="52" textAnchor="middle" className="font-mono text-[5.5px]" fill="#DBEAFE">
        RELAY
      </text>
      {/* Green Terminal Block */}
      <rect x="55" y="22" width="16" height="44" rx="1.5" fill="#16A34A" stroke="#18181B" strokeWidth="1.2" />
      <circle cx="63" cy="31" r="3" fill="#CBD5E1" stroke="#18181B" strokeWidth="0.8" />
      <circle cx="63" cy="44" r="3" fill="#CBD5E1" stroke="#18181B" strokeWidth="0.8" />
      <circle cx="63" cy="57" r="3" fill="#CBD5E1" stroke="#18181B" strokeWidth="0.8" />
      {/* Relay Status LED */}
      <circle cx="15" cy="76" r="3" fill={active ? '#4ADE80' : '#14532D'} />
      {active && <circle cx="15" cy="76" r="6" fill="#4ADE80" opacity="0.45" />}
      <text x="43" y="79" textAnchor="middle" className="font-mono text-[6.5px] font-bold" fill="#FFFFFF">
        {active ? 'RLY: ON' : 'RLY: OFF'}
      </text>
      {/* Relay Input Pin */}
      <text x="15" y="92" className="font-mono text-[6.5px] font-bold" fill="#FEF2F2">IN</text>

      {/* Power Wires Relay -> Fan */}
      <path d="M 71 31 H 98" fill="none" stroke="#DC2626" strokeWidth="3" />
      <path d="M 71 57 H 98" fill="none" stroke="#18181B" strokeWidth="3" />

      {/* Industrial Brushless DC Fan (Right) */}
      <rect x="98" y="3" width="102" height="102" rx="10" fill="rgba(0,0,0,0.25)" />
      <rect x="96" y="0" width="102" height="102" rx="10" fill="#1F242A" stroke="#18181B" strokeWidth="2.2" />
      {/* 4 Corner Mounting Screws */}
      {[
        [105, 9],
        [189, 9],
        [105, 93],
        [189, 93],
      ].map(([sx, sy], i) => (
        <circle key={i} cx={sx} cy={sy} r="3.2" fill="#94A3B8" stroke="#09090B" strokeWidth="1" />
      ))}
      {/* Shroud Cavity */}
      <circle cx="147" cy="51" r="41" fill="#0F172A" stroke="#475569" strokeWidth="1.5" />
      {/* Rotating Impeller */}
      <g
        style={{
          transformOrigin: '147px 51px',
          animation: active && speed > 0 ? `spinFan ${dur} linear infinite` : 'none',
        }}
      >
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M 147 51 C 138 30, 151 14, 163 18 C 170 22, 162 40, 147 51 Z"
            fill={active ? '#10B981' : '#64748B'}
            stroke="#0F172A"
            strokeWidth="1.2"
            transform={`rotate(${deg} 147 51)`}
          />
        ))}
        <circle cx="147" cy="51" r="11" fill="#334155" stroke="#0F172A" strokeWidth="1.5" />
        <circle cx="147" cy="51" r="4" fill={active ? '#4ADE80' : '#94A3B8'} />
      </g>
    </g>
  );
};

/**
 * Layar LCD 16x2 I2C Virtual (Terhubung ke GPIO 22 SCL & GPIO 21 SDA).
 */
const Lcd16x2Svg = ({ x = 0, y = 0, line1 = '', line2 = '', backlightOn = true, selected = false, onClick }) => (
  <g transform={`translate(${x}, ${y})`} onClick={onClick} className={onClick ? 'cursor-pointer' : ''}>
    <rect x="3" y="4" width="212" height="94" rx="5" fill="rgba(0,0,0,0.22)" />
    {selected && (
      <rect x="-4" y="-4" width="220" height="102" rx="7" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 3" />
    )}
    {/* Green LCD PCB */}
    <rect x="0" y="0" width="212" height="94" rx="5" fill="#065F46" stroke="#18181B" strokeWidth="2" />
    {/* Corner mounting holes */}
    {[
      [8, 8],
      [204, 8],
      [8, 86],
      [204, 86],
    ].map(([cx, cy], idx) => (
      <circle key={idx} cx={cx} cy={cy} r="3" fill="#FDE68A" stroke="#18181B" strokeWidth="1" />
    ))}
    {/* Metal Bezel */}
    <rect x="16" y="10" width="180" height="66" rx="3" fill="#181C20" stroke="#09090B" strokeWidth="1.5" />
    {/* Backlit Screen */}
    <rect
      x="24"
      y="18"
      width="164"
      height="50"
      rx="2"
      fill={backlightOn ? '#65A30D' : '#1E293B'}
      stroke="#365314"
      strokeWidth="1.2"
    />
    <text x="31" y="39" className="font-mono text-[12px] font-black tracking-wide" fill={backlightOn ? '#090D04' : '#64748B'}>
      {line1}
    </text>
    <text x="31" y="59" className="font-mono text-[12px] font-black tracking-wide" fill={backlightOn ? '#090D04' : '#64748B'}>
      {line2}
    </text>
    {/* I2C Pins Label */}
    <text x="106" y="88" textAnchor="middle" className="font-mono text-[7px] font-bold" fill="#A7F3D0">
      LCD 16x2 I2C // SCL(G22) SDA(G21)
    </text>
  </g>
);

/**
 * Digital Twin Ruangan Pintar Mini (Jembatan visual antara sirkuit dengan ruangan fisik nyata).
 */
const DigitalTwinRoomSvg = ({ temp = 27, light = 60, fanOn = false, ledOn = false }) => {
  const ambientDarkness = Math.max(0.08, Math.min(0.72, (100 - light) / 135));
  return (
    <svg viewBox="0 0 280 146" className="w-full h-auto select-none border-2 border-zinc-900 rounded-md bg-white">
      {/* Room Wall Background */}
      <rect x="0" y="0" width="280" height="146" fill="#F8FAFC" />
      {/* Darkness overlay based on LDR light % */}
      <rect x="0" y="0" width="280" height="146" fill="#0F172A" opacity={ledOn ? ambientDarkness * 0.35 : ambientDarkness} />

      {/* Floor & Room Frame */}
      <rect x="0" y="118" width="280" height="28" fill="#CBD5E1" stroke="#18181B" strokeWidth="1.5" />
      <line x1="0" y1="118" x2="280" y2="118" stroke="#18181B" strokeWidth="2" />

      {/* Window showing day/night outside */}
      <rect x="18" y="26" width="58" height="48" rx="2" fill={light > 40 ? '#BAE6FD' : '#1E293B'} stroke="#18181B" strokeWidth="2" />
      <line x1="47" y1="26" x2="47" y2="74" stroke="#18181B" strokeWidth="1.5" />
      <line x1="18" y1="50" x2="76" y2="50" stroke="#18181B" strokeWidth="1.5" />
      {light > 40 ? (
        <circle cx="62" cy="37" r="6" fill="#FACC15" />
      ) : (
        <circle cx="62" cy="37" r="5" fill="#E2E8F0" />
      )}

      {/* Ceiling Automatic Lamp (Driven by LED G2) */}
      <line x1="140" y1="0" x2="140" y2="16" stroke="#18181B" strokeWidth="2" />
      {ledOn && (
        <polygon points="124,26 156,26 186,118 94,118" fill="#FDE047" opacity="0.28" />
      )}
      <path d="M 124 26 L 132 16 H 148 L 156 26 Z" fill="#334155" stroke="#18181B" strokeWidth="1.5" />
      <circle cx="140" cy="28" r="6" fill={ledOn ? '#FEF08A' : '#64748B'} stroke="#18181B" strokeWidth="1.2" />

      {/* Wall Exhaust Cooling Fan (Driven by Relay G18) */}
      <rect x="210" y="30" width="48" height="48" rx="4" fill="#1E293B" stroke="#18181B" strokeWidth="2" />
      <circle cx="234" cy="54" r="18" fill="#0F172A" stroke="#64748B" strokeWidth="1" />
      <g
        style={{
          transformOrigin: '234px 54px',
          animation: fanOn ? 'spinFan 0.35s linear infinite' : 'none',
        }}
      >
        {[0, 90, 180, 270].map((deg) => (
          <path
            key={deg}
            d="M 234 54 C 230 43, 237 37, 242 39 C 245 41, 241 49, 234 54 Z"
            fill={fanOn ? '#10B981' : '#64748B'}
            transform={`rotate(${deg} 234 54)`}
          />
        ))}
      </g>
      {fanOn && (
        <g stroke="#10B981" strokeWidth="2" fill="none" strokeLinecap="round">
          <path d="M 204 44 H 184" />
          <path d="M 204 54 H 178" />
          <path d="M 204 64 H 184" />
        </g>
      )}

      {/* Room Telemetry Footer Strip */}
      <rect x="8" y="123" width="264" height="18" rx="3" fill="#18181B" />
      <text x="140" y="135" textAnchor="middle" className="font-mono text-[8px] font-bold" fill="#4ADE80">
        {`SUHU:${temp}°C | KIPAS:${fanOn ? 'ON' : 'OFF'} | LAMPU:${ledOn ? 'NYALA' : 'MATI'}`}
      </text>
    </svg>
  );
};

// ============================================================================
// 5. HALAMAN DEPAN (LANDING PAGE + MODAL PETUNJUK)
// ============================================================================
const LandingPage = ({ onStart, onOpenGuide, onGoSandbox, muted }) => {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <TactileCard className="p-6 md:p-8 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b-2 border-zinc-900">
          <div className="flex flex-wrap items-center gap-2">
            <SpecBadge color="dark">MATA KULIAH // SISTEM EMBEDDED</SpecBadge>
            <SpecBadge color="emerald">MODUL // 01-10 + VIRTUAL LAB + KUIS</SpecBadge>
          </div>
          <span className="font-mono text-xs text-zinc-500 font-semibold">
            DOC-ID: EMB-ESP32-REV2
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kiri: Judul & Aksi */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 bg-amber-100 border-2 border-zinc-900 px-3 py-1 rounded-sm font-mono text-xs font-bold text-zinc-900">
              <Cpu className="w-4 h-4 text-amber-600" />
              MEDIA PEMBELAJARAN INTERAKTIF
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-zinc-900 leading-tight">
              Sistem Otomasi Mikrokontroler
              <span className="block text-emerald-600 mt-1">
                (Sensor, Logika Kontrol, &amp; Aktuator)
              </span>
            </h1>

            <p className="text-zinc-700 text-base leading-relaxed">
              Pelajari cara kerja sistem tertanam melalui simulator hardware interaktif: mulai dari
              arsitektur mikrokontroler <strong>ESP32</strong>, rangkaian breadboard digital,
              potensiometer ADC 12-bit, sensor suhu &amp; LDR, debugger kode C++, hingga{' '}
              <strong>Virtual Embedded Lab</strong> real-time.
            </p>

            {/* Ringkasan Fitur */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="border-2 border-zinc-900 rounded-md p-3 bg-[#F4F3EE]">
                <div className="font-mono text-xl font-black text-zinc-900">10</div>
                <div className="text-xs font-semibold text-zinc-700">Modul Terstruktur</div>
              </div>
              <div className="border-2 border-zinc-900 rounded-md p-3 bg-amber-50">
                <div className="font-mono text-xl font-black text-amber-700">LAB</div>
                <div className="text-xs font-semibold text-zinc-700">Workbench Real-Time</div>
              </div>
              <div className="border-2 border-zinc-900 rounded-md p-3 bg-emerald-50">
                <div className="font-mono text-xl font-black text-emerald-700">10</div>
                <div className="text-xs font-semibold text-zinc-700">Soal Evaluasi</div>
              </div>
            </div>

            {/* Tombol Aksi */}
            <div className="flex flex-wrap gap-3 pt-2">
              <TactileButton
                variant="primary"
                onClick={() => {
                  audioEngine.playClick(muted);
                  onStart();
                }}
                className="text-base px-6 py-3"
              >
                Mulai Pembelajaran
                <ArrowRight className="w-5 h-5" />
              </TactileButton>

              <TactileButton
                variant="amber"
                onClick={() => {
                  audioEngine.playClick(muted);
                  onOpenGuide();
                }}
                className="text-sm"
              >
                <HelpCircle className="w-4 h-4" />
                Petunjuk Penggunaan
              </TactileButton>

              <TactileButton
                variant="default"
                onClick={() => {
                  audioEngine.playClick(muted);
                  onGoSandbox();
                }}
                className="text-sm"
              >
                <Terminal className="w-4 h-4 text-emerald-600" />
                Buka Lab Sandbox
              </TactileButton>
            </div>
          </div>

          {/* Kanan: ID Badge Teknis */}
          <div className="lg:col-span-5">
            <div className="border-2 border-zinc-900 rounded-md bg-[#F4F3EE] shadow-[4px_4px_0px_#18181B] overflow-hidden">
              <div className="bg-zinc-900 text-white px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                  <span className="font-mono text-xs font-bold tracking-widest uppercase">
                    ID BADGE TEKNIS // PENYUSUN
                  </span>
                </div>
                <div className="w-8 h-2 bg-zinc-700 rounded-full border border-zinc-500" />
              </div>

              <div className="p-5 space-y-4 bg-white">
                <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-dashed border-zinc-300">
                  <div>
                    <div className="font-mono text-[11px] uppercase text-zinc-500 font-bold">
                      NAMA MAHASISWA
                    </div>
                    <div className="text-lg font-extrabold text-zinc-900 leading-snug mt-0.5">
                      Jonathan Immanuel Mazar Langelo
                    </div>
                  </div>
                  <div className="w-11 h-11 shrink-0 border-2 border-zinc-900 bg-emerald-400 rounded-md flex items-center justify-center font-mono font-black text-zinc-900">
                    JI
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 font-mono text-sm">
                  <div className="bg-[#F4F3EE] border-2 border-zinc-900 rounded-sm px-3 py-2">
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">
                      NOMOR INDUK MAHASISWA (NIM)
                    </div>
                    <div className="text-base font-black text-zinc-900 tracking-wider">
                      2401020141
                    </div>
                  </div>

                  <div className="bg-[#F4F3EE] border-2 border-zinc-900 rounded-sm px-3 py-2">
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">
                      PROGRAM STUDI
                    </div>
                    <div className="text-sm font-bold text-zinc-900">
                      Rekayasa Sistem Komputer
                    </div>
                  </div>

                  <div className="bg-[#F4F3EE] border-2 border-zinc-900 rounded-sm px-3 py-2">
                    <div className="text-[10px] text-zinc-500 font-bold uppercase">
                      PERGURUAN TINGGI
                    </div>
                    <div className="text-sm font-bold text-zinc-900">
                      Institut Bisnis dan Teknologi Indonesia
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t-2 border-zinc-900 flex items-center justify-between">
                  <div className="flex items-center gap-[2px] h-5" aria-hidden="true">
                    {[3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 4, 2, 1].map((w, i) => (
                      <span
                        key={i}
                        className="bg-zinc-900 h-full inline-block"
                        style={{ width: `${w * 2}px` }}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[10px] font-bold text-zinc-600">
                    STATELESS // RAM-ONLY
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </TactileCard>

      {/* Peta 10 Modul */}
      <TactileCard className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-600" />
            Daftar Isi Silabus (10 Halaman Materi)
          </h2>
          <span className="font-mono text-xs text-zinc-500">Klik modul untuk akses cepat</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {MODULES.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => {
                audioEngine.playClick(muted);
                onStart(mod.id);
              }}
              className="text-left p-2.5 border-2 border-zinc-900 rounded-md bg-[#F4F3EE] hover:bg-emerald-50 shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer"
            >
              <div className="font-mono text-[11px] font-bold text-emerald-700">
                MODUL // {mod.code}
              </div>
              <div className="text-xs font-bold text-zinc-900 mt-0.5 line-clamp-2">
                {mod.title}
              </div>
            </button>
          ))}
        </div>
      </TactileCard>
    </div>
  );
};

// ============================================================================
// MODAL PETUNJUK PENGGUNAAN
// ============================================================================
const GuideModal = ({ open, onClose, muted }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-zinc-900/75 flex items-center justify-center p-4">
      <TactileCard className="max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-zinc-900">
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-extrabold uppercase tracking-tight">
              Petunjuk Penggunaan Aplikasi
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick(muted);
              onClose();
            }}
            className="p-1.5 border-2 border-zinc-900 rounded-md bg-zinc-100 hover:bg-zinc-200 cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-zinc-800">
          <div className="p-3.5 border-2 border-zinc-900 rounded-md bg-[#F4F3EE]">
            <div className="font-mono text-xs font-bold text-emerald-700 uppercase mb-1">
              1. Alur 10 Halaman Materi Terstruktur
            </div>
            <p className="leading-relaxed">
              Ikuti pembelajaran secara berurutan dari <strong>Modul 01 hingga Modul 10</strong>{' '}
              menggunakan tombol <strong>Sebelumnya</strong> dan <strong>Selanjutnya</strong>,
              atau pilih nomor modul pada bilah progres di atas. Setiap modul memiliki komponen
              simulasi interaktif yang dapat Anda tekan, putar, dan inspeksi langsung.
            </p>
          </div>

          <div className="p-3.5 border-2 border-zinc-900 rounded-md bg-amber-50">
            <div className="font-mono text-xs font-bold text-amber-800 uppercase mb-1">
              2. Cara Memakai Virtual Embedded Lab (Sandbox Modul 8)
            </div>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Tekan tombol <strong>Play / Pause Simulasi</strong> di bar atas workbench untuk
                menjalankan atau menghentikan loop real-time ESP32.
              </li>
              <li>
                Klik komponen fisik di kanvas (DHT22, LDR, LED, Relay+Kipas, Buzzer, ESP32) untuk
                melihat detail jalur kabel &amp; telemetri pinnya.
              </li>
              <li>
                Geser <strong>Slider Suhu &amp; Cahaya</strong>, ubah ambang batas di editor{' '}
                <code>sketch.ino</code>, lalu klik <strong>"Upload &amp; Jalankan Kode"</strong>{' '}
                dan pantau output real-time di <strong>Serial Monitor</strong>.
              </li>
            </ul>
          </div>

          <div className="p-3.5 border-2 border-zinc-900 rounded-md bg-emerald-50">
            <div className="font-mono text-xs font-bold text-emerald-800 uppercase mb-1">
              3. Aturan Pengerjaan Kuis Evaluasi
            </div>
            <ul className="list-disc pl-5 space-y-1">
              <li>Terdapat <strong>10 soal pilihan ganda</strong> di akhir modul.</li>
              <li>
                Saat Anda memilih jawaban, pilihan akan <strong>langsung terkunci</strong> disertai
                indikator BENAR/SALAH, efek suara, dan kotak penjelasan teknis.
              </li>
              <li>
                Seluruh state disimpan di memori sesi sementara (RAM) tanpa database, sehingga
                me-refresh browser akan mereset aplikasi ke awal secara bersih.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t-2 border-zinc-900 flex justify-end">
          <TactileButton
            variant="primary"
            onClick={() => {
              audioEngine.playClick(muted);
              onClose();
            }}
          >
            Saya Mengerti, Lanjutkan
          </TactileButton>
        </div>
      </TactileCard>
    </div>
  );
};

// ============================================================================
// 6. MODUL 01 - PENGENALAN SISTEM EMBEDDED & DIAGRAM BLOK INTERAKTIF
// ============================================================================
const Module1View = ({ muted }) => {
  const [selectedBlock, setSelectedBlock] = useState('process');
  const [pulseActive, setPulseActive] = useState(true);

  const blocks = {
    input: {
      title: 'BLOK 1: INPUT (SENSOR)',
      tag: 'TRANSDUSER FISIK -> LISTRIK',
      color: 'amber',
      summary:
        'Mengubah besaran fisik dunia nyata (suhu, cahaya, tekanan, sentuhan tombol) menjadi sinyal listrik analog atau digital agar bisa dibaca oleh mikrokontroler.',
      examples: ['Sensor Suhu DHT22 / NTC', 'Sensor Cahaya LDR', 'Push Button / Limit Switch'],
      signal: 'Tegangan 0V - 3.3V atau Logika HIGH/LOW',
    },
    process: {
      title: 'BLOK 2: PROCESS (MIKROKONTROLER)',
      tag: 'OTAK KENDALI & LOGIKA C/C++',
      color: 'emerald',
      summary:
        'Unit pemroses tertanam (seperti ESP32) yang berisi CPU, memori Flash/RAM, ADC, dan GPIO. Menjalankan instruksi logika (if-else) berulang-ulang dalam loop.',
      examples: ['ESP32 Dual-Core Xtensa 240MHz', 'ADC 12-bit Internal (0-4095)', 'Logika Ambang Batas (Threshold)'],
      signal: 'Pemrosesan biner & pengambilan keputusan dalam mikrodetik',
    },
    output: {
      title: 'BLOK 3: OUTPUT (AKTUATOR)',
      tag: 'LISTRIK -> AKSI FISIK',
      color: 'dark',
      summary:
        'Menerima perintah sinyal kendali dari mikrokontroler untuk menghasilkan aksi nyata di lingkungan: cahaya, putaran motor kipas, bunyi alarm, atau tampilan layar.',
      examples: ['LED Indikator & Lampu Otomatis', 'Kipas DC (via Driver Relay/MOSFET)', 'Piezo Buzzer Alarm'],
      signal: 'Arus penggerak GPIO / PWM / Saklar Relay',
    },
  };

  const active = blocks[selectedBlock];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <TactileCard className="lg:col-span-7 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SpecBadge color="emerald">DIAGRAM BLOK INTERAKTIF</SpecBadge>
          <TactileButton
            variant={pulseActive ? 'amber' : 'default'}
            onClick={() => {
              audioEngine.playClick(muted);
              setPulseActive((p) => !p);
            }}
            className="text-xs px-3 py-1.5"
          >
            <Activity className="w-3.5 h-3.5" />
            {pulseActive ? 'Aliran Sinyal: AKTIF' : 'Aliran Sinyal: JEDA'}
          </TactileButton>
        </div>

        <p className="text-sm text-zinc-700 leading-relaxed">
          <strong>Sistem Embedded</strong> adalah komputer khusus tertanam yang bekerja dalam siklus
          tertutup: membaca lingkungan lewat <strong>Sensor</strong>, mengevaluasi aturan di{' '}
          <strong>Mikrokontroler</strong>, lalu menggerakkan <strong>Aktuator</strong>. Klik tiap
          blok perangkat di bawah untuk inspeksi teknis.
        </p>

        {/* Interactive Hardware Block Diagram SVG */}
        <div className="border-2 border-zinc-900 rounded-md bg-[#F4F3EE] p-3">
          <svg viewBox="0 0 680 250" className="w-full h-auto select-none">
            {/* Bus Traces */}
            <DupontWire
              d="M 192 95 L 246 95"
              color="#F59E0B"
              active={pulseActive}
              startPt={[192, 95]}
              endPt={[246, 95]}
            />
            <DupontWire
              d="M 434 95 L 488 95"
              color="#10B981"
              active={pulseActive}
              startPt={[434, 95]}
              endPt={[488, 95]}
            />
            {/* Feedback Loop */}
            <DupontWire
              d="M 578 152 L 578 212 L 106 212 L 106 152"
              color="#52525B"
              active={pulseActive}
              pulseColor="#FACC15"
              startPt={[578, 152]}
              endPt={[106, 152]}
            />

            <rect x="240" y="198" width="200" height="26" rx="4" fill="#18181B" stroke="#18181B" strokeWidth="1.5" />
            <text x="340" y="215" textAnchor="middle" className="font-mono text-[10px] font-bold" fill="#4ADE80">
              UMPAN BALIK FISIK LINGKUNGAN
            </text>

            {/* Block 1: INPUT */}
            <g
              onClick={() => {
                audioEngine.playClick(muted);
                setSelectedBlock('input');
              }}
              className="cursor-pointer"
            >
              <rect x="24" y="38" width="168" height="114" rx="6" fill="#18181B" transform="translate(4,4)" />
              <rect
                x="20"
                y="34"
                width="168"
                height="114"
                rx="6"
                fill={selectedBlock === 'input' ? '#FEF3C7' : '#FFFFFF'}
                stroke="#18181B"
                strokeWidth="2.5"
              />
              {/* Mini Sensor Icon */}
              <rect x="74" y="45" width="60" height="22" rx="3" fill="#047857" stroke="#18181B" strokeWidth="1.5" />
              <circle cx="104" cy="56" r="6" fill="#FDE68A" stroke="#18181B" strokeWidth="1.2" />
              <text x="104" y="86" textAnchor="middle" className="font-mono text-[10px] font-bold" fill="#B45309">
                01 // INPUT
              </text>
              <text x="104" y="108" textAnchor="middle" className="text-[16px] font-extrabold" fill="#18181B">
                SENSOR
              </text>
              <text x="104" y="130" textAnchor="middle" className="font-mono text-[9.5px]" fill="#52525B">
                DHT22, LDR, Tombol
              </text>
            </g>

            {/* Block 2: PROCESS */}
            <g
              onClick={() => {
                audioEngine.playClick(muted);
                setSelectedBlock('process');
              }}
              className="cursor-pointer"
            >
              <rect x="250" y="38" width="184" height="114" rx="6" fill="#18181B" transform="translate(4,4)" />
              <rect
                x="246"
                y="34"
                width="184"
                height="114"
                rx="6"
                fill={selectedBlock === 'process' ? '#D1FAE5' : '#FFFFFF'}
                stroke="#18181B"
                strokeWidth="2.5"
              />
              {/* Mini ESP32 Chip Icon */}
              <rect x="308" y="44" width="60" height="24" rx="2" fill="#181C20" stroke="#18181B" strokeWidth="1.5" />
              <rect x="318" y="48" width="40" height="16" rx="1" fill="#CBD5E1" />
              <text x="338" y="86" textAnchor="middle" className="font-mono text-[10px] font-bold" fill="#047857">
                02 // PROCESS
              </text>
              <text x="338" y="108" textAnchor="middle" className="text-[16px] font-extrabold" fill="#18181B">
                MIKROKONTROLER
              </text>
              <text x="338" y="130" textAnchor="middle" className="font-mono text-[9.5px]" fill="#52525B">
                ESP32 + Firmware C++
              </text>
            </g>

            {/* Block 3: OUTPUT */}
            <g
              onClick={() => {
                audioEngine.playClick(muted);
                setSelectedBlock('output');
              }}
              className="cursor-pointer"
            >
              <rect x="492" y="38" width="168" height="114" rx="6" fill="#18181B" transform="translate(4,4)" />
              <rect
                x="488"
                y="34"
                width="168"
                height="114"
                rx="6"
                fill={selectedBlock === 'output' ? '#18181B' : '#FFFFFF'}
                stroke="#18181B"
                strokeWidth="2.5"
              />
              {/* Mini LED & Fan Icon */}
              <circle cx="556" cy="56" r="8" fill="#EF4444" stroke={selectedBlock === 'output' ? '#FFFFFF' : '#18181B'} strokeWidth="1.5" />
              <circle cx="588" cy="56" r="8" fill="#10B981" stroke={selectedBlock === 'output' ? '#FFFFFF' : '#18181B'} strokeWidth="1.5" />
              <text
                x="572"
                y="86"
                textAnchor="middle"
                className="font-mono text-[10px] font-bold"
                fill={selectedBlock === 'output' ? '#4ADE80' : '#18181B'}
              >
                03 // OUTPUT
              </text>
              <text
                x="572"
                y="108"
                textAnchor="middle"
                className="text-[16px] font-extrabold"
                fill={selectedBlock === 'output' ? '#FFFFFF' : '#18181B'}
              >
                AKTUATOR
              </text>
              <text
                x="572"
                y="130"
                textAnchor="middle"
                className="font-mono text-[9.5px]"
                fill={selectedBlock === 'output' ? '#FACC15' : '#52525B'}
              >
                LED, Kipas, Buzzer
              </text>
            </g>
          </svg>
        </div>
      </TactileCard>

      {/* Inspector Detail Blok */}
      <TactileCard className="lg:col-span-5 p-5 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SpecBadge color={active.color}>{active.tag}</SpecBadge>
            <span className="font-mono text-xs font-bold text-zinc-500">INSPEKTOR BLOK</span>
          </div>

          <h3 className="text-xl font-extrabold text-zinc-900">{active.title}</h3>
          <p className="text-sm text-zinc-700 leading-relaxed">{active.summary}</p>

          <div className="border-2 border-zinc-900 rounded-md p-3 bg-[#F4F3EE]">
            <div className="font-mono text-[11px] font-bold uppercase text-zinc-600 mb-1.5">
              Contoh Komponen Nyata:
            </div>
            <ul className="space-y-1 text-sm font-medium text-zinc-900">
              {active.examples.map((ex, i) => (
                <li key={i} className="flex items-center gap-2 font-mono text-xs">
                  <span className="w-2 h-2 bg-emerald-500 border border-zinc-900 inline-block" />
                  {ex}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-zinc-900 text-emerald-400 p-3 rounded-md border-2 border-zinc-900 font-mono text-xs">
            <div className="text-amber-400 font-bold mb-0.5">// BENTUK SINYAL</div>
            {active.signal}
          </div>
        </div>

        <div className="flex gap-2 mt-4 pt-3 border-t-2 border-zinc-200">
          {['input', 'process', 'output'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                audioEngine.playClick(muted);
                setSelectedBlock(key);
              }}
              className={`flex-1 py-1.5 font-mono text-xs font-bold uppercase border-2 border-zinc-900 rounded-sm cursor-pointer ${
                selectedBlock === key ? 'bg-emerald-400 text-zinc-900' : 'bg-white text-zinc-700'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </TactileCard>
      </div>

      {/* Pendalaman Materi Modul 01 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="dark">KARAKTERISTIK EMBEDDED</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">4 Ciri Utama Sistem Tertanam</h4>
          <ul className="text-xs text-zinc-700 space-y-1.5 leading-relaxed list-disc pl-4">
            <li><strong>Terdedikasi (Dedicated):</strong> Dirancang untuk tugas spesifik, bukan komputasi serbaguna seperti laptop.</li>
            <li><strong>Real-Time &amp; Deterministik:</strong> Harus merespons perubahan sensor dalam batas waktu ketat (milidetik).</li>
            <li><strong>Batasan Sumber Daya:</strong> Bekerja dengan RAM kecil (KB) dan konsumsi daya rendah (mW–W).</li>
            <li><strong>Operasi Kontinu:</strong> Berjalan 24/7 dengan proteksi <em>Watchdog Timer</em> agar pulih otomatis jika hang.</li>
          </ul>
        </TactileCard>

        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="amber">OPEN-LOOP VS CLOSED-LOOP</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Peran Umpan Balik (Feedback)</h4>
          <div className="text-xs space-y-2 leading-relaxed">
            <div className="p-2.5 border border-zinc-900 rounded-sm bg-[#F4F3EE]">
              <strong>Open-Loop (Tanpa Sensor):</strong> Aktuator bekerja berdasar waktu/perintah tetap tanpa mengecek hasil (misal: kipas dengan timer 30 menit).
            </div>
            <div className="p-2.5 border border-zinc-900 rounded-sm bg-emerald-50">
              <strong>Closed-Loop (Umpan Balik):</strong> Sensor terus memantau hasil output agar sistem mengoreksi diri secara otomatis (misal: AC menjaga suhu tetap 24°C).
            </div>
          </div>
        </TactileCard>

        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="emerald">MCU VS MICROPROCESSOR</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Mengapa Memakai Mikrokontroler?</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Berbeda dengan <strong>Mikroprosesor</strong> (CPU PC seperti Intel/ARM desktop yang butuh RAM, storage, dan chipset eksternal terpisah), <strong>Mikrokontroler (MCU)</strong> seperti ESP32 mengintegrasikan <em>CPU, Flash, SRAM, ADC, PWM, dan GPIO</em> dalam satu chip tunggal (<strong>SoC</strong>), sehingga hemat biaya, ringkas, dan siap langsung membaca sensor.
          </p>
        </TactileCard>
      </div>
    </div>
  );
};

// ============================================================================
// 7. MODUL 02 - ANATOMI BOARD MIKROKONTROLER ESP32 (DATASHEET REALISTIS)
// ============================================================================
const Module2View = ({ muted }) => {
  const [selectedPin, setSelectedPin] = useState(ESP32_RIGHT_PINS[13]); // GPIO2
  const [filterCat, setFilterCat] = useState('all');
  const [wifiActive, setWifiActive] = useState(false);

  const catStyle = {
    power: { fill: '#FCA5A5', badge: 'red', label: 'Power (3.3V / VIN / GND)' },
    digital: { fill: '#6EE7B7', badge: 'emerald', label: 'Digital GPIO' },
    adc1: { fill: '#FCD34D', badge: 'amber', label: 'Analog ADC1 (Wi-Fi Safe)' },
    adc2: { fill: '#93C5FD', badge: 'zinc', label: 'GPIO / Analog ADC2' },
    control: { fill: '#D4D4D8', badge: 'zinc', label: 'Enable / Reset' },
  };

  const isHighlighted = (cat) => filterCat === 'all' || filterCat === cat;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <TactileCard className="lg:col-span-7 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <SpecBadge color="dark">ESP32 DEVKIT V1 // 30-PIN DATASHEET</SpecBadge>
          <div className="flex flex-wrap gap-1.5">
            {[
              { key: 'all', text: 'Semua' },
              { key: 'power', text: 'Power' },
              { key: 'digital', text: 'Digital' },
              { key: 'adc1', text: 'ADC1' },
              { key: 'adc2', text: 'ADC2' },
            ].map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => {
                  audioEngine.playClick(muted);
                  setFilterCat(f.key);
                }}
                className={`px-2 py-1 text-[11px] font-mono font-bold border-2 border-zinc-900 rounded-sm cursor-pointer ${
                  filterCat === f.key ? 'bg-amber-400 text-zinc-900' : 'bg-[#F4F3EE] text-zinc-700'
                }`}
              >
                {f.text}
              </button>
            ))}
          </div>
        </div>

        <div className="border-2 border-zinc-900 rounded-md bg-[#F4F3EE] p-3 overflow-x-auto">
          <svg viewBox="0 0 580 515" className="w-full max-w-[560px] mx-auto h-auto select-none">
            <defs>
              <linearGradient id="espShieldFull" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F1F5F9" />
                <stop offset="50%" stopColor="#CBD5E1" />
                <stop offset="100%" stopColor="#94A3B8" />
              </linearGradient>
            </defs>

            {/* PCB Shadow */}
            <rect x="174" y="29" width="240" height="462" rx="10" fill="rgba(0,0,0,0.22)" />
            {/* Matte Dark PCB */}
            <rect x="170" y="25" width="240" height="462" rx="10" fill="#181C20" stroke="#09090B" strokeWidth="2.5" />

            {/* Mounting Holes */}
            {[
              [184, 39],
              [396, 39],
              [184, 473],
              [396, 473],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="6.5" fill="#F4F3EE" stroke="#CA8A04" strokeWidth="2" />
            ))}

            {/* PCB Antenna Cutout */}
            <rect x="218" y="34" width="144" height="36" rx="2" fill="#111316" />
            <path d="M234 62 V42 H254 V62 H274 V42 H294 V62 H314 V42 H334 V62" fill="none" stroke="#CA8A04" strokeWidth="2.8" />

            {/* ESP-WROOM-32 Brushed Metal Shield */}
            <rect x="210" y="70" width="160" height="140" rx="4" fill="url(#espShieldFull)" stroke="#475569" strokeWidth="2" />
            <text x="290" y="122" textAnchor="middle" className="font-mono text-[13px] font-black" fill="#1E293B">
              ESP-WROOM-32
            </text>
            <text x="290" y="142" textAnchor="middle" className="font-mono text-[9.5px] font-bold" fill="#475569">
              240MHz DUAL-CORE
            </text>
            <text x="290" y="158" textAnchor="middle" className="font-mono text-[9px]" fill="#475569">
              Wi-Fi + BLE // 3.3V
            </text>
            <rect x="255" y="175" width="70" height="18" rx="2" fill="#1E293B" opacity="0.12" />

            {/* Copper PCB Traces */}
            <path d="M 240 210 V 250 M 265 210 V 290 M 315 210 V 330 M 340 210 V 270" stroke="#334155" strokeWidth="1.5" fill="none" />

            {/* AMS1117 Voltage Regulator */}
            <rect x="225" y="242" width="40" height="30" rx="2" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
            <rect x="234" y="236" width="22" height="6" fill="#CBD5E1" />
            <text x="245" y="261" textAnchor="middle" className="font-mono text-[7.5px] font-bold" fill="#E2E8F0">
              AMS1117
            </text>
            <text x="245" y="284" textAnchor="middle" className="font-mono text-[8px]" fill="#94A3B8">
              REG 3.3V
            </text>

            {/* CP2102 USB-UART Chip */}
            <rect x="296" y="335" width="44" height="44" rx="2" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
            <text x="318" y="361" textAnchor="middle" className="font-mono text-[8.5px] font-bold" fill="#4ADE80">
              CP2102
            </text>

            {/* PWR Red LED & GPIO2 Blue LED */}
            <circle cx="230" cy="368" r="4.5" fill="#EF4444" />
            <circle cx="230" cy="368" r="9" fill="#EF4444" opacity="0.3" />
            <text x="244" y="371" className="font-mono text-[7.5px]" fill="#FCA5A5">PWR</text>

            <circle
              cx="354"
              cy="374"
              r="5"
              fill={selectedPin?.id === 'GPIO2' ? '#60A5FA' : '#1D4ED8'}
              stroke="#E2E8F0"
              strokeWidth="1"
            />
            {selectedPin?.id === 'GPIO2' && <circle cx="354" cy="374" r="10" fill="#60A5FA" opacity="0.4" />}
            <text x="354" y="391" textAnchor="middle" className="font-mono text-[7.5px]" fill="#93C5FD">
              LED G2
            </text>

            {/* EN & BOOT Tactile Buttons */}
            <rect x="210" y="405" width="34" height="26" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
            <circle cx="227" cy="418" r="6" fill="#18181B" />
            <text x="227" y="443" textAnchor="middle" className="font-mono text-[8px] font-bold" fill="#E4E4E7">
              EN
            </text>

            <rect x="336" y="405" width="34" height="26" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
            <circle cx="353" cy="418" r="6" fill="#18181B" />
            <text x="353" y="443" textAnchor="middle" className="font-mono text-[8px] font-bold" fill="#E4E4E7">
              BOOT
            </text>

            {/* Micro-USB Port */}
            <rect x="260" y="454" width="60" height="38" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
            <rect x="270" y="465" width="40" height="20" rx="2" fill="#334155" />
            <text x="290" y="478" textAnchor="middle" className="font-mono text-[8.5px] font-bold" fill="#F8FAFC">
              USB 5V
            </text>

            {/* LEFT 15 PINS */}
            {ESP32_LEFT_PINS.map((pin, idx) => {
              const y = 70 + idx * 27;
              const active = selectedPin?.id === pin.id;
              const dim = !isHighlighted(pin.category);
              const color = catStyle[pin.category]?.fill || '#E4E4E7';
              return (
                <g
                  key={pin.id}
                  onClick={() => {
                    audioEngine.playClick(muted);
                    setSelectedPin(pin);
                  }}
                  className="cursor-pointer"
                  opacity={dim ? 0.28 : 1}
                >
                  <rect
                    x="14"
                    y={y - 10}
                    width="136"
                    height="20"
                    rx="3"
                    fill={active ? '#18181B' : color}
                    stroke="#18181B"
                    strokeWidth={active ? '2.5' : '1.5'}
                  />
                  <text
                    x="82"
                    y={y + 4}
                    textAnchor="middle"
                    className="font-mono text-[10px] font-bold"
                    fill={active ? '#4ADE80' : '#18181B'}
                  >
                    {pin.label}
                  </text>
                  <line x1="150" y1={y} x2="182" y2={y} stroke="#18181B" strokeWidth="2" />
                  <circle cx="186" cy={y} r="6.5" fill="#FACC15" stroke="#854D0E" strokeWidth="1.5" />
                  <circle cx="186" cy={y} r="2.5" fill="#18181B" />
                </g>
              );
            })}

            {/* RIGHT 15 PINS */}
            {ESP32_RIGHT_PINS.map((pin, idx) => {
              const y = 70 + idx * 27;
              const active = selectedPin?.id === pin.id;
              const dim = !isHighlighted(pin.category);
              const color = catStyle[pin.category]?.fill || '#E4E4E7';
              return (
                <g
                  key={pin.id}
                  onClick={() => {
                    audioEngine.playClick(muted);
                    setSelectedPin(pin);
                  }}
                  className="cursor-pointer"
                  opacity={dim ? 0.28 : 1}
                >
                  <circle cx="394" cy={y} r="6.5" fill="#FACC15" stroke="#854D0E" strokeWidth="1.5" />
                  <circle cx="394" cy={y} r="2.5" fill="#18181B" />
                  <line x1="398" y1={y} x2="430" y2={y} stroke="#18181B" strokeWidth="2" />
                  <rect
                    x="430"
                    y={y - 10}
                    width="136"
                    height="20"
                    rx="3"
                    fill={active ? '#18181B' : color}
                    stroke="#18181B"
                    strokeWidth={active ? '2.5' : '1.5'}
                  />
                  <text
                    x="498"
                    y={y + 4}
                    textAnchor="middle"
                    className="font-mono text-[10px] font-bold"
                    fill={active ? '#4ADE80' : '#18181B'}
                  >
                    {pin.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </TactileCard>

      {/* Right Column: Pin Inspector & Legend */}
      <div className="lg:col-span-5 space-y-5">
        <TactileCard className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b-2 border-zinc-900 pb-3">
            <span className="font-mono text-xs font-bold uppercase text-zinc-500">
              PIN INSPECTOR // KLIK PIN DI BOARD
            </span>
            <SpecBadge color={catStyle[selectedPin.category]?.badge || 'zinc'}>
              {selectedPin.category.toUpperCase()}
            </SpecBadge>
          </div>

          <div className="flex items-center justify-between bg-zinc-900 text-white p-4 rounded-md border-2 border-zinc-900">
            <div>
              <div className="font-mono text-[11px] text-zinc-400">NAMA PIN TERPILIH</div>
              <div className="font-mono text-2xl font-black text-emerald-400">
                {selectedPin.label}
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-[11px] text-zinc-400">TEGANGAN KERJA</div>
              <div className="font-mono text-sm font-bold text-amber-400">
                {selectedPin.voltage}
              </div>
            </div>
          </div>

          <p className="text-sm text-zinc-800 leading-relaxed">{selectedPin.desc}</p>

          {/* Simulasi Konflik Wi-Fi vs ADC2 */}
          <div className="p-3 border-2 border-zinc-900 rounded-md bg-[#F4F3EE] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-zinc-800">
                UJI MODE WI-FI ESP32:
              </span>
              <TactileButton
                variant={wifiActive ? 'primary' : 'default'}
                onClick={() => {
                  audioEngine.playClick(muted);
                  setWifiActive((w) => !w);
                }}
                className="px-3 py-1 text-xs"
              >
                {wifiActive ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                {wifiActive ? 'Wi-Fi: AKTIF' : 'Wi-Fi: MATI'}
              </TactileButton>
            </div>
            {wifiActive && selectedPin.category === 'adc2' && (
              <div className="p-2.5 bg-red-100 border-2 border-red-700 rounded-sm text-xs text-red-950 font-semibold">
                KONFLIK HARDWARE: Pin <strong>{selectedPin.label}</strong> berada di jalur{' '}
                <strong>ADC2</strong>! Pembacaan <code>analogRead()</code> akan gagal saat Wi-Fi aktif. Pindahkan sensor analog ke <strong>ADC1 (G32–G39)</strong>.
              </div>
            )}
            {wifiActive && selectedPin.category === 'adc1' && (
              <div className="p-2.5 bg-emerald-100 border-2 border-emerald-700 rounded-sm text-xs text-emerald-950 font-semibold">
                AMAN UNTUK IOT: Pin <strong>{selectedPin.label} (ADC1)</strong> tetap stabil membaca sensor analog meskipun Wi-Fi aktif.
              </div>
            )}
          </div>

          <div className="border-2 border-zinc-900 rounded-md p-3 bg-[#F4F3EE] space-y-2">
            <div className="font-mono text-xs font-bold uppercase text-zinc-700">
              Legenda Warna Pin Datasheet:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 bg-red-300 border-2 border-zinc-900 rounded-xs inline-block" />
                <span>Power (3.3V/VIN/GND)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 bg-emerald-300 border-2 border-zinc-900 rounded-xs inline-block" />
                <span>Digital GPIO (I/O)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 bg-amber-300 border-2 border-zinc-900 rounded-xs inline-block" />
                <span>Analog ADC1 (Prioritas)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 bg-blue-300 border-2 border-zinc-900 rounded-xs inline-block" />
                <span>GPIO / Analog ADC2</span>
              </div>
            </div>
          </div>
        </TactileCard>

        <TactileCard className="p-4 bg-amber-50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-zinc-800 leading-relaxed">
              <strong>Aturan Keselamatan Hardware:</strong> Pin GPIO ESP32 tidak toleran 5V!
              Selalu gunakan 3.3V untuk input sensor atau pembagi tegangan, dan prioritaskan{' '}
              <strong>GPIO 32–39 (ADC1)</strong> jika perangkat memakai Wi-Fi.
            </div>
          </div>
        </TactileCard>
      </div>
      </div>

      {/* Pendalaman Materi Modul 02: Datasheet & Kategori Pin Khusus */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <TactileCard className="lg:col-span-6 p-5 space-y-3">
          <SpecBadge color="dark">DATASHEET RINGKAS // ESP32-WROOM-32</SpecBadge>
          <div className="border-2 border-zinc-900 rounded-md overflow-hidden font-mono text-xs">
            {[
              ['Arsitektur CPU', 'Xtensa Dual-Core 32-bit LX6 @ 240 MHz'],
              ['Memori Utama', '520 KB SRAM + 4 MB Flash Memory'],
              ['Tegangan Logika / VIN', '3.3V Logic GPIO / 5V Input via USB atau VIN'],
              ['Antarmuka Analog', '18 Channel ADC (12-bit) + 2 Channel DAC (8-bit)'],
              ['Peripheral & Bus', '16 PWM (LEDC), 3× UART, 2× I2C, 3× SPI'],
              ['Konektivitas Nirkabel', 'Wi-Fi 802.11 b/g/n (2.4 GHz) + Bluetooth 4.2 BLE'],
            ].map(([k, v], idx) => (
              <div
                key={k}
                className={`grid grid-cols-12 px-3 py-2 border-b last:border-b-0 border-zinc-300 ${
                  idx % 2 === 0 ? 'bg-[#F4F3EE]' : 'bg-white'
                }`}
              >
                <span className="col-span-5 font-bold text-zinc-700">{k}</span>
                <span className="col-span-7 text-zinc-900 font-semibold">{v}</span>
              </div>
            ))}
          </div>
        </TactileCard>

        <TactileCard className="lg:col-span-6 p-5 space-y-3">
          <SpecBadge color="emerald">PANDUAN REKAYASA PIN KRITIS</SpecBadge>
          <div className="space-y-2.5 text-xs text-zinc-800 leading-relaxed">
            <div className="p-3 border-2 border-zinc-900 rounded-md bg-[#F4F3EE]">
              <strong className="font-mono text-zinc-900">1. Pin Input-Only (GPIO 34, 35, 36, 39):</strong>{' '}
              Pin ini tidak memiliki sirkuit driver output maupun resistor pull-up/pull-down internal. Gunakan khusus untuk membaca sensor analog atau tambahkan resistor eksternal bila dipakai sebagai input tombol.
            </div>
            <div className="p-3 border-2 border-zinc-900 rounded-md bg-amber-50">
              <strong className="font-mono text-amber-900">2. Strapping Pins (GPIO 0, 2, 12, 15):</strong>{' '}
              Kondisi tegangan pin ini dibaca saat chip baru menyala untuk menentukan mode boot. Hindari menghubungkan sensor yang menarik <strong>GPIO 12</strong> ke HIGH saat boot karena dapat membuat ESP32 gagal booting.
            </div>
            <div className="p-3 border-2 border-zinc-900 rounded-md bg-emerald-50">
              <strong className="font-mono text-emerald-900">3. ADC1 vs ADC2 saat Wi-Fi Aktif:</strong>{' '}
              Driver Wi-Fi memakai modul ADC2 secara internal. Jika program menggunakan Wi-Fi/IoT, seluruh sensor analog wajib dipindahkan ke pin <strong>ADC1 (GPIO 32–39)</strong>.
            </div>
          </div>
        </TactileCard>
      </div>
    </div>
  );
};

// ============================================================================
// 8. MODUL 03 - SINYAL DIGITAL (HIGH/LOW) & BREADBOARD REALISTIS
// ============================================================================
const Module3View = ({ muted }) => {
  const [buttonPressed, setButtonPressed] = useState(false);
  const [history, setHistory] = useState([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const [faultMissingPullDown, setFaultMissingPullDown] = useState(false);
  const [faultBypassLedResistor, setFaultBypassLedResistor] = useState(false);
  const [floatingJitter, setFloatingJitter] = useState(0);

  // Simulasikan noise floating acak jika resistor pull-down 10kOhm dilepas dan tombol tidak ditekan
  useEffect(() => {
    if (!faultMissingPullDown || buttonPressed) {
      setFloatingJitter(0);
      return;
    }
    const timer = setInterval(() => {
      const noiseBit = Math.random() > 0.48 ? 1 : 0;
      setFloatingJitter(noiseBit);
      setHistory((prev) => [...prev.slice(1), noiseBit]);
    }, 340);
    return () => clearInterval(timer);
  }, [faultMissingPullDown, buttonPressed]);

  const effectiveGpio4High = buttonPressed || (faultMissingPullDown && floatingJitter === 1);
  const ledOvercurrent = effectiveGpio4High && faultBypassLedResistor;

  const setPressState = (nextState) => {
    if (nextState === buttonPressed) return;
    setButtonPressed(nextState);
    setHistory((prev) => [...prev.slice(1), nextState ? 1 : 0]);
    audioEngine.playClick(muted);
    if (nextState) {
      audioEngine.playBuzzer(muted, 1700, 0.16);
    }
  };

  // Build square wave path for Logic Analyzer
  const buildWave = () => {
    const w = 360;
    const step = w / history.length;
    let d = `M 0 ${history[0] ? 12 : 42}`;
    history.forEach((val, idx) => {
      const x1 = idx * step;
      const x2 = (idx + 1) * step;
      const y = val ? 12 : 42;
      d += ` L ${x1} ${y} L ${x2} ${y}`;
    });
    return d;
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Realistic Breadboard & ESP32 Workbench */}
      <TactileCard className="lg:col-span-8 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SpecBadge color="emerald">SIMULATOR BREADBOARD // DIGITAL I/O</SpecBadge>
          <SpecBadge
            color={
              ledOvercurrent
                ? 'red'
                : faultMissingPullDown && !buttonPressed
                ? 'amber'
                : effectiveGpio4High
                ? 'emerald'
                : 'zinc'
            }
          >
            {ledOvercurrent
              ? 'PERINGATAN: LED OVERCURRENT!'
              : faultMissingPullDown && !buttonPressed
              ? `FLOATING NOISE: ${effectiveGpio4High ? 'HIGH?' : 'LOW?'}`
              : `LOGIKA GPIO4: ${effectiveGpio4High ? 'HIGH (3.30V)' : 'LOW (0.00V)'}`}
          </SpecBadge>
        </div>

        <div className="border-2 border-zinc-900 rounded-md bg-[#F4F3EE] p-3">
          <svg viewBox="0 0 680 325" className="w-full h-auto select-none">
            {/* ESP32 Board on Left */}
            <Esp32CompactSvg x={24} y={35} pwrOn={true} ledG2On={effectiveGpio4High} />

            {/* Realistic 28-Col Breadboard on Right (startX=228, pitch=14, +rail y=80, -rail y=86, row c=132, row e=158, row f=182, row h=208) */}
            <BreadboardSvg x={210} y={62} cols={28} pitch={14} />

            {/* JUMPER WIRES (Authentic Dupont Routing) */}
            {/* ESP32 3V3 (31,61) -> Breadboard + Rail (col 2: 242,80) */}
            <DupontWire
              d="M 31 61 L 12 61 L 12 18 L 242 18 L 242 80"
              color="#DC2626"
              active={true}
              pulseColor="#FCA5A5"
              startPt={[31, 61]}
              endPt={[242, 80]}
            />
            {/* ESP32 GND (145,77) -> Breadboard - Rail (col 3: 256,86) */}
            <DupontWire
              d="M 145 77 L 185 77 L 185 28 L 256 28 L 256 86"
              color="#18181B"
              startPt={[145, 77]}
              endPt={[256, 86]}
            />

            {/* Breadboard + Rail -> Push Button Top Left Pin (col 6: 298,119) */}
            <DupontWire
              d="M 298 80 V 119"
              color="#DC2626"
              active={true}
              pulseColor="#FCA5A5"
              startPt={[298, 80]}
              endPt={[298, 119]}
            />

            {/* ESP32 GPIO4 (145,221) -> Push Button Bottom Left Pin (col 6: 298,208) */}
            <DupontWire
              d="M 145 221 L 180 221 L 180 282 L 298 282 L 298 208"
              color="#F59E0B"
              active={effectiveGpio4High}
              startPt={[145, 221]}
              endPt={[298, 208]}
            />

            {/* ESP32 GPIO2 (145,237) -> 220R & Red LED Anode (col 15: 424,221) */}
            <DupontWire
              d="M 145 237 L 166 237 L 166 296 L 424 296 L 424 221"
              color="#10B981"
              active={effectiveGpio4High}
              startPt={[145, 237]}
              endPt={[424, 221]}
            />

            {/* ESP32 GPIO5 (145,205) -> Piezo Buzzer + (col 22: 522,208) */}
            <DupontWire
              d="M 145 205 L 195 205 L 195 310 L 522 310 L 522 208"
              color="#3B82F6"
              active={buttonPressed}
              startPt={[145, 205]}
              endPt={[522, 208]}
            />

            {/* Ground wires from LED cathode (col 16: 438) & Buzzer - (col 23: 536) to - Rail */}
            <DupontWire d="M 438 132 V 86" color="#18181B" startPt={[438, 132]} endPt={[438, 86]} />
            <DupontWire d="M 536 145 V 86" color="#18181B" startPt={[536, 145]} endPt={[536, 86]} />

            {/* COMPONENT 1: 4-Pin Tactile Push Button straddling DIP trench (cols 6..8 -> center 312) */}
            <PushButtonSvg
              x={312}
              y={170}
              pressed={buttonPressed}
              onClick={() => setPressState(!buttonPressed)}
              label="PUSH BUTTON (G4)"
            />

            {/* COMPONENT 2: 10k Pull-Down Resistor (dimmed/putus when fault injected) */}
            <g opacity={faultMissingPullDown ? 0.25 : 1}>
              <AxialResistorSvg
                x={348}
                y={132}
                horizontal={true}
                bands={['#78350F', '#18181B', '#F97316', '#FACC15']}
                label={faultMissingPullDown ? 'PUTUS!' : '10kΩ'}
              />
              <DupontWire d="M 368 132 V 86" color="#18181B" startPt={[368, 132]} endPt={[368, 86]} />
            </g>

            {/* COMPONENT 3: 220R Resistor (or straight jumper bypass if fault active) + 5mm Red LED */}
            {faultBypassLedResistor ? (
              <g>
                <DupontWire d="M 424 206 V 162" color="#EF4444" active={effectiveGpio4High} />
                <SvgLabelPill x={448} y={184} text="BYPASS!" />
              </g>
            ) : (
              <AxialResistorSvg
                x={424}
                y={184}
                horizontal={false}
                bands={['#DC2626', '#DC2626', '#92400E', '#FACC15']}
                label="220Ω"
              />
            )}

            <Led5mmSvg
              x={431}
              y={122}
              active={effectiveGpio4High}
              intensity={ledOvercurrent ? 1.6 : 1}
              color={ledOvercurrent ? '#F97316' : '#EF4444'}
              label={ledOvercurrent ? 'OVERCURRENT!' : 'LED (G2)'}
              labelOffsetY={-20}
            />

            {/* COMPONENT 4: Piezo Buzzer on Breadboard (col 22..23 -> center 529, y=144) */}
            <PiezoBuzzerSvg
              x={529}
              y={148}
              active={buttonPressed}
              onClick={() => setPressState(!buttonPressed)}
              label="BUZZER (G5)"
              labelOffsetY={36}
            />
          </svg>
        </div>

        {/* Digital Logic Analyzer Waveform Strip */}
        <div className="bg-zinc-900 border-2 border-zinc-900 rounded-md p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] font-bold text-amber-400 uppercase">
              LOGIC ANALYZER // PIN GPIO 4
            </div>
            <div className={`font-mono text-xs ${faultMissingPullDown && !buttonPressed ? 'text-amber-300' : 'text-emerald-400'}`}>
              {faultMissingPullDown && !buttonPressed
                ? 'SINYAL FLOATING (NOISE ACAK 0/1)'
                : effectiveGpio4High
                ? 'LEVEL: HIGH (1) — 3.30V'
                : 'LEVEL: LOW (0) — 0.00V'}
            </div>
          </div>
          <svg viewBox="0 0 360 54" className="w-full sm:w-80 h-12 bg-zinc-950 border border-zinc-800 rounded">
            <line x1="0" y1="27" x2="360" y2="27" stroke="#27272A" strokeDasharray="4 4" />
            <path d={buildWave()} fill="none" stroke={faultMissingPullDown && !buttonPressed ? '#FACC15' : '#4ADE80'} strokeWidth="2.5" />
          </svg>
        </div>
      </TactileCard>

      {/* Panel Kontrol Saklar Virtual & Fault Injection */}
      <div className="lg:col-span-4 space-y-4">
        <TactileCard className="p-5 space-y-4">
          <SpecBadge color="amber">KONTROL SAKLAR HARDWARE</SpecBadge>
          <h3 className="text-lg font-extrabold">Uji Tombol &amp; Pull-Down</h3>
          <p className="text-sm text-zinc-700 leading-relaxed">
            Saat tombol dilepas, resistor <strong>10kΩ pull-down</strong> menarik GPIO 4 ke{' '}
            <code>GND (LOW)</code> agar tidak mengambang. Saat ditekan, arus <code>3.3V</code>{' '}
            masuk sehingga LED dan Buzzer aktif.
          </p>

          <div className="space-y-2.5">
            <TactileButton
              variant="amber"
              onMouseDown={() => setPressState(true)}
              onMouseUp={() => setPressState(false)}
              onMouseLeave={() => buttonPressed && setPressState(false)}
              onTouchStart={() => setPressState(true)}
              onTouchEnd={() => setPressState(false)}
              className="w-full py-3.5 text-sm"
            >
              <Power className="w-4 h-4" />
              TEKAN &amp; TAHAN (MOMENTARY)
            </TactileButton>

            <TactileButton
              variant={buttonPressed ? 'primary' : 'default'}
              onClick={() => setPressState(!buttonPressed)}
              className="w-full py-3 text-sm"
            >
              {buttonPressed ? 'KUNCI SAKLAR: ON (KLIK UNTUK OFF)' : 'KUNCI SAKLAR: OFF (TOGGLE)'}
            </TactileButton>
          </div>

          <div className="bg-zinc-900 border-2 border-zinc-900 rounded-md p-4 font-mono text-xs space-y-2">
            <div className="text-zinc-400 border-b border-zinc-700 pb-1">
              TELEMETRI PIN // REAL-TIME
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-300">GPIO 4 (BUTTON):</span>
              <span className={effectiveGpio4High ? 'text-amber-400 font-bold' : 'text-zinc-500'}>
                {faultMissingPullDown && !buttonPressed
                  ? `FLOATING (${effectiveGpio4High ? '1' : '0'})`
                  : effectiveGpio4High
                  ? 'HIGH (3.30V)'
                  : 'LOW (0.00V)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-300">GPIO 2 (LED):</span>
              <span className={ledOvercurrent ? 'text-red-400 font-bold' : effectiveGpio4High ? 'text-emerald-400 font-bold' : 'text-zinc-500'}>
                {ledOvercurrent ? 'OVERCURRENT (>120 mA!)' : effectiveGpio4High ? 'ON (~5.9 mA)' : 'OFF (0 mA)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-300">GPIO 5 (BUZZER):</span>
              <span className={buttonPressed ? 'text-emerald-400 font-bold' : 'text-zinc-500'}>
                {buttonPressed ? 'BEEP 1700Hz' : 'SILENT'}
              </span>
            </div>
          </div>
        </TactileCard>

        {/* Mode Detektif Kerusakan (Fault Injection) */}
        <TactileCard className="p-4 bg-red-50 space-y-2.5">
          <div className="flex items-center gap-2">
            <Bug className="w-4 h-4 text-red-700" />
            <SpecBadge color="red">SIMULASI GANGGUAN (TROUBLESHOOTING)</SpecBadge>
          </div>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Uji apa yang terjadi jika komponen pengaman pada rangkaian breadboard dicabut:
          </p>
          <div className="space-y-2">
            <TactileButton
              variant={faultMissingPullDown ? 'danger' : 'default'}
              onClick={() => {
                audioEngine.playClick(muted);
                setFaultMissingPullDown((v) => !v);
              }}
              className="w-full text-xs py-2"
            >
              {faultMissingPullDown ? '✓ Pull-Down 10kΩ DICABUT (Floating)' : 'Simulasi: Cabut Pull-Down 10kΩ'}
            </TactileButton>
            <TactileButton
              variant={faultBypassLedResistor ? 'danger' : 'default'}
              onClick={() => {
                audioEngine.playClick(muted);
                setFaultBypassLedResistor((v) => !v);
              }}
              className="w-full text-xs py-2"
            >
              {faultBypassLedResistor ? '✓ Resistor LED 220Ω DI-BYPASS!' : 'Simulasi: Bypass Resistor LED 220Ω'}
            </TactileButton>
          </div>
        </TactileCard>
      </div>
      </div>

      {/* Pendalaman Materi Modul 03 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="dark">AMBANG LOGIKA CMOS 3.3V</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Batas Tegangan HIGH &amp; LOW</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Pin input digital ESP32 tidak menuntut tepat 3.3V atau 0.0V. Mengacu datasheet CMOS 3.3V:
          </p>
          <div className="font-mono text-xs space-y-1.5">
            <div className="p-2 border border-zinc-900 rounded-sm bg-emerald-100 text-emerald-950 font-bold">
              HIGH (1): V_in ≥ 2.48V (0.75 × Vcc)
            </div>
            <div className="p-2 border border-zinc-900 rounded-sm bg-zinc-100 text-zinc-900 font-bold">
              LOW (0): V_in ≤ 0.83V (0.25 × Vcc)
            </div>
            <div className="p-2 border border-zinc-900 rounded-sm bg-amber-50 text-amber-950">
              Zona 0.83V–2.48V: Undefined (Rawan salah baca)
            </div>
          </div>
        </TactileCard>

        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="emerald">PULL-DOWN VS INPUT_PULLUP</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Mencegah Kondisi Floating</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Pin input terbuka bersifat seperti antena (<em>floating</em>) yang menangkap noise listrik acak. Selain <strong>Pull-Down 10kΩ</strong> ke GND (Active-High), ESP32 memiliki resistor internal via{' '}
            <code className="font-mono bg-zinc-100 px-1 border border-zinc-300">pinMode(4, INPUT_PULLUP)</code> yang menghasilkan logika terbalik (<strong>Active-Low</strong>: tombol ditekan = LOW, dilepas = HIGH).
          </p>
        </TactileCard>

        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="amber">DEBOUNCING &amp; HUKUM OHM</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Contact Bounce &amp; Resistor LED</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Tombol mekanik memantul selama <strong>5–20 ms</strong> saat ditekan (<em>bouncing</em>), sehingga perlu filter waktu (<em>debouncing</em>) di kode. Untuk LED merah (V_LED ≈ 2.0V, arus aman 6 mA), resistor seri dihitung dengan Hukum Ohm:
          </p>
          <div className="bg-zinc-900 text-emerald-400 font-mono text-xs p-2.5 rounded-sm">
            R = (3.3V - 2.0V) / 0.006A = 216.7Ω → 220Ω
          </div>
        </TactileCard>
      </div>
    </div>
  );
};

// ============================================================================
// 9. MODUL 04 - SINYAL ANALOG & KONVERSI ADC 12-BIT (POTENTIOMETER + OSCILLOSCOPE)
// ============================================================================
const Module4View = ({ muted }) => {
  const [voltage, setVoltage] = useState(1.65);

  const adcValue = Math.round((voltage / 3.3) * 4095);
  const percent = Math.round((voltage / 3.3) * 100);
  const binaryRaw = adcValue.toString(2).padStart(12, '0');
  const binaryStr = binaryRaw.replace(/(.{4})/g, '$1 ').trim();

  // Knob rotation angle (-135 deg to +135 deg)
  const knobAngle = -135 + (voltage / 3.3) * 270;

  const width = 520;
  const height = 195;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const analogPoints = Array.from({ length: 40 }).map((_, i) => {
    const t = i / 39;
    const x = padL + t * plotW;
    const y = padT + plotH - t * plotH;
    return `${x},${y}`;
  });

  const steps = 12;
  let stairPath = `M ${padL} ${padT + plotH}`;
  for (let s = 0; s < steps; s++) {
    const x1 = padL + (s / steps) * plotW;
    const x2 = padL + ((s + 1) / steps) * plotW;
    const y = padT + plotH - (s / (steps - 1)) * plotH;
    stairPath += ` L ${x1} ${y} L ${x2} ${y}`;
  }

  const cursorX = padL + (voltage / 3.3) * plotW;
  const cursorY = padT + plotH - (voltage / 3.3) * plotH;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <TactileCard className="lg:col-span-7 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SpecBadge color="amber">SIMULATOR POTENSIOMETER &amp; ADC 12-BIT</SpecBadge>
          <span className="font-mono text-xs text-zinc-600">Resolusi: 0 – 4095 (2¹² - 1)</span>
        </div>

        {/* Interactive Potentiometer + ESP32 Hardware Bench */}
        <div className="border-2 border-zinc-900 rounded-md bg-[#F4F3EE] p-3">
          <svg viewBox="0 0 540 165" className="w-full h-auto">
            {/* Potentiometer Blue Module */}
            <g transform="translate(80, 74)">
              <rect x="-36" y="-42" width="72" height="84" rx="5" fill="#1D4ED8" stroke="#18181B" strokeWidth="2" />
              {/* 3 Pins at bottom */}
              <rect x="-22" y="42" width="5" height="14" fill="#FACC15" stroke="#18181B" strokeWidth="1" />
              <rect x="-2.5" y="42" width="5" height="14" fill="#FACC15" stroke="#18181B" strokeWidth="1" />
              <rect x="17" y="42" width="5" height="14" fill="#FACC15" stroke="#18181B" strokeWidth="1" />
              <text x="-20" y="37" textAnchor="middle" className="font-mono text-[6.5px] font-bold" fill="#FFFFFF">VCC</text>
              <text x="0" y="37" textAnchor="middle" className="font-mono text-[6.5px] font-bold" fill="#FACC15">SIG</text>
              <text x="20" y="37" textAnchor="middle" className="font-mono text-[6.5px] font-bold" fill="#FFFFFF">GND</text>
              {/* Scale Tick Marks */}
              <circle cx="0" cy="-6" r="24" fill="#E2E8F0" stroke="#18181B" strokeWidth="2" />
              <g transform={`rotate(${knobAngle} 0 -6)`}>
                <circle cx="0" cy="-6" r="18" fill="#18181B" stroke="#475569" strokeWidth="1.5" />
                <line x1="0" y1="-6" x2="0" y2="-22" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
              </g>
              <text x="0" y="-50" textAnchor="middle" className="font-mono text-[9px] font-bold" fill="#18181B">
                POTENSIOMETER 10kΩ
              </text>
            </g>

            {/* Jumper Wires to ESP32 ADC Block (Clean non-crossing parallel lanes) */}
            <DupontWire d="M 60 130 V 142 H 242 V 62 H 270" color="#DC2626" active={true} startPt={[60, 130]} endPt={[270, 62]} />
            <DupontWire d="M 80 130 V 150 H 252 V 82 H 270" color="#F59E0B" active={voltage > 0.05} startPt={[80, 130]} endPt={[270, 82]} />
            <DupontWire d="M 100 130 V 158 H 262 V 102 H 270" color="#18181B" startPt={[100, 130]} endPt={[270, 102]} />

            {/* ESP32 ADC Sampling Unit */}
            <rect x="270" y="24" width="245" height="106" rx="6" fill="#181C20" stroke="#18181B" strokeWidth="2.5" />
            <text x="392" y="45" textAnchor="middle" className="font-mono text-[10px] font-bold" fill="#FACC15">
              ESP32 // ADC1_CH6 (GPIO 34)
            </text>
            <rect x="285" y="54" width="215" height="36" rx="3" fill="#09090B" stroke="#334155" strokeWidth="1" />
            <text x="392" y="77" textAnchor="middle" className="font-mono text-[15px] font-black" fill="#4ADE80">
              V={voltage.toFixed(2)}V → ADC={adcValue}
            </text>
            {/* 12-Bit LED Bar inside Chip Monitor */}
            <text x="285" y="104" className="font-mono text-[7.5px]" fill="#94A3B8">
              12-BIT REGISTER:
            </text>
            {binaryRaw.split('').map((bit, i) => (
              <rect
                key={i}
                x={365 + i * 11}
                y="96"
                width="8"
                height="12"
                rx="1.5"
                fill={bit === '1' ? '#4ADE80' : '#27272A'}
                stroke="#52525B"
                strokeWidth="0.8"
              />
            ))}
          </svg>
        </div>

        {/* Voltage Slider */}
        <div className="p-3.5 border-2 border-zinc-900 rounded-md bg-white space-y-2.5">
          <div className="flex items-center justify-between">
            <label htmlFor="adc-slider" className="font-mono text-xs font-bold uppercase">
              Putar Knob / Geser Tegangan (V_in):
            </label>
            <span className="font-mono text-base font-black text-zinc-900 bg-amber-300 px-2.5 py-0.5 border-2 border-zinc-900 rounded-sm">
              {voltage.toFixed(2)} V
            </span>
          </div>

          <input
            id="adc-slider"
            type="range"
            min="0"
            max="3.3"
            step="0.01"
            value={voltage}
            onChange={(e) => setVoltage(parseFloat(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />

          <div className="flex flex-wrap gap-2">
            {[0, 0.82, 1.65, 2.48, 3.3].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  audioEngine.playClick(muted);
                  setVoltage(preset);
                }}
                className="px-2.5 py-1 text-xs font-mono font-bold border-2 border-zinc-900 rounded-sm bg-[#F4F3EE] hover:bg-emerald-100 cursor-pointer"
              >
                {preset.toFixed(2)}V
              </button>
            ))}
          </div>
        </div>

        {/* Dark Oscilloscope Analog vs Staircase Digital Graph */}
        <div className="border-2 border-zinc-900 rounded-md bg-zinc-900 p-3">
          <div className="flex items-center justify-between mb-2 font-mono text-[11px] text-zinc-300">
            <span className="font-bold text-emerald-400">OSCILLOSCOPE // ANALOG VS KUANTISASI ADC</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-amber-400 inline-block" /> Analog
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-emerald-400 inline-block" /> ADC 12-bit
              </span>
            </div>
          </div>

          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto bg-zinc-950 rounded border border-zinc-800">
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#52525B" strokeWidth="1.5" />
            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#52525B" strokeWidth="1.5" />

            {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
              const y = padT + plotH - r * plotH;
              return (
                <g key={i}>
                  <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#27272A" strokeDasharray="4 4" />
                  <text x={padL - 6} y={y + 3} textAnchor="end" className="font-mono text-[9px]" fill="#A1A1AA">
                    {Math.round(r * 4095)}
                  </text>
                </g>
              );
            })}

            <path d={stairPath} fill="none" stroke="#4ADE80" strokeWidth="2.5" />
            <polyline points={analogPoints.join(' ')} fill="none" stroke="#FACC15" strokeWidth="2" strokeDasharray="5 3" />

            <line x1={cursorX} y1={padT} x2={cursorX} y2={padT + plotH} stroke="#FFFFFF" strokeDasharray="3 3" opacity="0.5" />
            <circle cx={cursorX} cy={cursorY} r="6" fill="#4ADE80" stroke="#FFFFFF" strokeWidth="2" />

            <text x={padL + plotW / 2} y={height - 6} textAnchor="middle" className="font-mono text-[10px] font-bold" fill="#A1A1AA">
              TEGANGAN INPUT (0.00V → 3.30V)
            </text>
          </svg>
        </div>
      </TactileCard>

      {/* Right Column: Readout Digital */}
      <div className="lg:col-span-5 space-y-5">
        <TactileCard dark className="p-5 space-y-4">
          <div className="font-mono text-xs font-bold text-amber-400 uppercase tracking-wider">
            HASIL KONVERSI ADC_12BIT // ESP32
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 border border-zinc-700 rounded-md bg-zinc-950">
              <div className="font-mono text-[10px] text-zinc-400">NILAI DESIMAL ADC</div>
              <div className="font-mono text-3xl font-black text-emerald-400 mt-1">
                {adcValue}
              </div>
              <div className="font-mono text-[10px] text-zinc-500">skala 0 – 4095</div>
            </div>

            <div className="p-3 border border-zinc-700 rounded-md bg-zinc-950">
              <div className="font-mono text-[10px] text-zinc-400">PERSENTASE SKALA</div>
              <div className="font-mono text-3xl font-black text-amber-400 mt-1">
                {percent}%
              </div>
              <div className="font-mono text-[10px] text-zinc-500">V_in = {voltage.toFixed(2)}V</div>
            </div>
          </div>

          <div className="p-3 border border-zinc-700 rounded-md bg-zinc-950">
            <div className="font-mono text-[10px] text-zinc-400 mb-1">REPRESENTASI BINER 12-BIT</div>
            <div className="font-mono text-lg font-bold text-emerald-400 tracking-widest">
              {binaryStr}
            </div>
          </div>

          <div className="p-3 border border-zinc-700 rounded-md bg-zinc-950 font-mono text-xs text-zinc-300 space-y-1">
            <div className="text-amber-400 font-bold">// RUMUS KONVERSI</div>
            <div>ADC = (V_in / 3.3V) × 4095</div>
            <div className="text-emerald-400">
              ADC = ({voltage.toFixed(2)} / 3.30) × 4095 ≈ {adcValue}
            </div>
          </div>
        </TactileCard>

        <TactileCard className="p-4 bg-[#F4F3EE]">
          <div className="font-mono text-xs font-bold uppercase text-zinc-800 mb-1">
            Fungsi Kode di ESP32:
          </div>
          <pre className="bg-zinc-900 text-emerald-400 p-3 rounded-md font-mono text-xs overflow-x-auto">
{`int rawADC = analogRead(34); // 0 - 4095
float volt = (rawADC / 4095.0) * 3.3;`}
          </pre>
        </TactileCard>
      </div>
      </div>

      {/* Pendalaman Materi Modul 04 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="dark">3 TAHAP KONVERSI ADC</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Dari Tegangan ke Biner</h4>
          <ol className="text-xs text-zinc-700 space-y-1.5 leading-relaxed list-decimal pl-4">
            <li><strong>Sampling (Pencuplikan):</strong> Mengambil cuplikan tegangan analog pada interval waktu teratur (Teorema Nyquist: f_sample ≥ 2 × f_sinyal).</li>
            <li><strong>Quantization (Kuantisasi):</strong> Membulatkan amplitudo tegangan ke salah satu dari 4.096 tingkat diskrit terdekat.</li>
            <li><strong>Encoding (Pengkodean):</strong> Mengonversi nomor tingkat tersebut menjadi 12 bit biner di register CPU.</li>
          </ol>
        </TactileCard>

        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="amber">PERBANDINGAN RESOLUSI</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">10-Bit vs 12-Bit (Step Size)</h4>
          <div className="text-xs space-y-2 leading-relaxed">
            <div className="p-2.5 border border-zinc-900 rounded-sm bg-[#F4F3EE]">
              <strong>Arduino Uno (10-bit @ 5V):</strong> Rentang 0–1023. Satu langkah (LSB) = 5.0V / 1023 ≈ <strong>4.89 mV</strong>.
            </div>
            <div className="p-2.5 border border-zinc-900 rounded-sm bg-emerald-50">
              <strong>ESP32 (12-bit @ 3.3V):</strong> Rentang 0–4095. Satu langkah (LSB) = 3.3V / 4095 ≈ <strong>0.806 mV</strong> (jauh lebih halus &amp; sensitif).
            </div>
          </div>
        </TactileCard>

        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="emerald">NOISE FILTER &amp; DAC VS PWM</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Stabilisasi Pembacaan &amp; Output</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Pembacaan ADC ESP32 rentan <em>noise</em> frekuensi tinggi. Praktik terbaiknya adalah melakukan <strong>Moving Average</strong> (rata-rata 10–20 kali <code className="font-mono">analogRead()</code>). Untuk output, ESP32 memiliki 2 pin <strong>DAC 8-bit asli</strong> (<code className="font-mono">GPIO25/26</code>) dan 16 kanal <strong>PWM</strong> (<code className="font-mono">ledcWrite</code>).
          </p>
        </TactileCard>
      </div>
    </div>
  );
};

// ============================================================================
// 10. MODUL 05 - SENSOR LINGKUNGAN (BREAKOUT DHT22 & LDR REALISTIS)
// ============================================================================
const Module5View = () => {
  const [temp, setTemp] = useState(28);
  const [light, setLight] = useState(65);

  const tempVolt = ((temp - 15) / 35) * 2.8 + 0.3;
  const tempAdc = Math.round((tempVolt / 3.3) * 4095);

  const ldrKohm = Math.max(0.4, (100 - light) * 0.45 + 0.5).toFixed(1);
  const ldrVolt = (3.3 * (10 / (10 + parseFloat(ldrKohm)))).toFixed(2);
  const ldrAdc = Math.round((parseFloat(ldrVolt) / 3.3) * 4095);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Sensor Suhu */}
      <TactileCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <SpecBadge color="amber">MODUL SENSOR SUHU (DHT22 / NTC)</SpecBadge>
          <Thermometer className="w-5 h-5 text-red-500" />
        </div>

        <p className="text-sm text-zinc-700 leading-relaxed">
          Sensor suhu mendeteksi energi panas di udara melalui elemen termistor presisi di balik
          kisi ventilasi, lalu mengirimkan perubahan tegangan atau data digital ke mikrokontroler.
        </p>

        <div className="border-2 border-zinc-900 rounded-md bg-[#F4F3EE] p-3">
          <svg viewBox="0 0 360 165" className="w-full h-auto">
            <Dht22ModuleSvg x={25} y={18} temp={temp} isHot={temp >= 33} />

            {/* Signal Wire from AO pin (x:63, y:126) -> Multimeter */}
            <DupontWire
              d="M 63 126 V 144 H 170 V 82 H 195"
              color="#F59E0B"
              active={true}
              startPt={[63, 126]}
              endPt={[195, 82]}
            />

            {/* Digital Multimeter LCD Readout */}
            <rect x="195" y="25" width="145" height="114" rx="6" fill="#181C20" stroke="#18181B" strokeWidth="2.2" />
            <text x="267" y="44" textAnchor="middle" className="font-mono text-[8.5px] font-bold" fill="#FACC15">
              DIGITAL MULTIMETER
            </text>
            <rect x="208" y="52" width="119" height="52" rx="3" fill="#09090B" stroke="#334155" strokeWidth="1" />
            <text x="267" y="75" textAnchor="middle" className="font-mono text-[16px] font-black" fill="#4ADE80">
              {tempVolt.toFixed(2)} V
            </text>
            <text x="267" y="95" textAnchor="middle" className="font-mono text-[10px]" fill="#A1A1AA">
              ADC_12: {tempAdc}
            </text>
            <text x="267" y="125" textAnchor="middle" className="font-mono text-[8px] font-bold" fill={temp >= 33 ? '#F87171' : '#34D399'}>
              STATUS: {temp >= 33 ? 'OVERHEAT' : 'NORMAL'}
            </text>
          </svg>
        </div>

        <div className="p-3.5 border-2 border-zinc-900 rounded-md bg-white space-y-2">
          <div className="flex justify-between items-center font-mono text-xs font-bold">
            <span>SIMULASI SUHU RUANGAN:</span>
            <span className="px-2 py-0.5 bg-amber-300 border border-zinc-900 rounded-sm">
              {temp}°C ({temp >= 33 ? 'PANAS' : temp <= 21 ? 'DINGIN' : 'NORMAL'})
            </span>
          </div>
          <input
            type="range"
            min="15"
            max="50"
            value={temp}
            onChange={(e) => setTemp(Number(e.target.value))}
            className="w-full accent-red-500 cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[11px] text-zinc-500">
            <span>15°C</span>
            <span>32°C</span>
            <span>50°C</span>
          </div>
        </div>
      </TactileCard>

      {/* Sensor Cahaya LDR */}
      <TactileCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <SpecBadge color="emerald">MODUL SENSOR CAHAYA (LDR)</SpecBadge>
          <Sun className="w-5 h-5 text-amber-500" />
        </div>

        <p className="text-sm text-zinc-700 leading-relaxed">
          <strong>LDR (Photoresistor)</strong> menurunkan resistansinya saat terkena foton cahaya.
          Dikombinasikan dengan resistor seri 10kΩ dan komparator LM393 untuk pembacaan stabil.
        </p>

        <div className="border-2 border-zinc-900 rounded-md bg-[#F4F3EE] p-3">
          <svg viewBox="0 0 360 165" className="w-full h-auto">
            <LdrModuleSvg x={25} y={18} light={light} />

            {/* Signal Wire from AO pin -> Multimeter */}
            <DupontWire
              d="M 63 126 V 144 H 170 V 82 H 195"
              color="#10B981"
              active={true}
              startPt={[63, 126]}
              endPt={[195, 82]}
            />

            <rect x="195" y="25" width="145" height="114" rx="6" fill="#181C20" stroke="#18181B" strokeWidth="2.2" />
            <text x="267" y="44" textAnchor="middle" className="font-mono text-[8.5px] font-bold" fill="#4ADE80">
              OHMMETER &amp; ADC
            </text>
            <rect x="208" y="52" width="119" height="52" rx="3" fill="#09090B" stroke="#334155" strokeWidth="1" />
            <text x="267" y="75" textAnchor="middle" className="font-mono text-[15px] font-black" fill="#FACC15">
              R: {ldrKohm} kΩ
            </text>
            <text x="267" y="95" textAnchor="middle" className="font-mono text-[10px]" fill="#4ADE80">
              {ldrVolt}V (ADC:{ldrAdc})
            </text>
            <text x="267" y="125" textAnchor="middle" className="font-mono text-[8px] font-bold" fill="#CBD5E1">
              CAHAYA: {light < 35 ? 'GELAP' : light > 70 ? 'TERANG' : 'REDUP'}
            </text>
          </svg>
        </div>

        <div className="p-3.5 border-2 border-zinc-900 rounded-md bg-white space-y-2">
          <div className="flex justify-between items-center font-mono text-xs font-bold">
            <span>INTENSITAS CAHAYA RUANGAN:</span>
            <span className="px-2 py-0.5 bg-emerald-300 border border-zinc-900 rounded-sm">
              {light}% ({light < 35 ? 'GELAP' : light > 70 ? 'TERANG' : 'REDUP'})
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={light}
            onChange={(e) => setLight(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[11px] text-zinc-500">
            <span>0% (Gelap)</span>
            <span>50%</span>
            <span>100% (Terik)</span>
          </div>
        </div>
      </TactileCard>
      </div>

      {/* Pendalaman Materi Modul 05 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="amber">SENSOR ANALOG VS DIGITAL (SINGLE-WIRE)</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">NTC/LM35 vs DHT22</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            <strong>Termistor NTC</strong> mengubah resistansi secara non-linear terhadap suhu (makin panas makin kecil hambatannya), sehingga butuh kalibrasi kurva <em>Steinhart-Hart</em> di mikrokontroler. Sebaliknya, modul <strong>DHT22</strong> sudah memiliki chip ADC internal dan mengirimkan data suhu + kelembapan 40-bit secara digital melalui satu kabel data berpresisi mikrodetik.
          </p>
        </TactileCard>

        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="emerald">PEMBAGI TEGANGAN &amp; KOMPARATOR LM393</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Pin AO vs Pin DO pada Modul LDR</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Agar perubahan hambatan LDR bisa dibaca ESP32 sebagai tegangan, digunakan rangkaian pembagi tegangan dengan resistor tetap <strong>10kΩ</strong>:
          </p>
          <div className="bg-zinc-900 text-amber-400 font-mono text-xs p-2.5 rounded-sm">
            V_AO = 3.3V × (R_10kΩ / (R_LDR + R_10kΩ))
          </div>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Pin <strong>AO</strong> mengirim tegangan analog kontinu ke ADC, sedangkan pin <strong>DO</strong> memakai IC pembanding <strong>LM393</strong> &amp; trimpot biru untuk langsung menghasilkan sinyal HIGH/LOW saat melewati batas cahaya tertentu.
          </p>
        </TactileCard>
      </div>
    </div>
  );
};

// ============================================================================
// 11. MODUL 06 - AKTUATOR OUTPUT (LED + 220R, RELAY + KIPAS, BUZZER)
// ============================================================================
const Module6View = ({ muted }) => {
  const [ledBrightness, setLedBrightness] = useState(80);
  const [fanSpeed, setFanSpeed] = useState(2); // 0: OFF, 1: LOW, 2: HIGH
  const [buzzerFreq, setBuzzerFreq] = useState(1500);
  const [buzzerPlaying, setBuzzerPlaying] = useState(false);

  const triggerBuzzerTest = () => {
    audioEngine.playBuzzer(muted, buzzerFreq, 0.35);
    setBuzzerPlaying(true);
    setTimeout(() => setBuzzerPlaying(false), 380);
  };

  // PWM Wave Visualization Path
  const dutyRatio = ledBrightness / 100;
  const buildPwmWave = () => {
    let d = 'M 0 32';
    for (let c = 0; c < 4; c++) {
      const x0 = c * 50;
      const highW = Math.max(2, dutyRatio * 46);
      if (ledBrightness === 0) {
        d += ` L ${x0 + 50} 32`;
      } else if (ledBrightness === 100) {
        d += ` L ${x0} 8 L ${x0 + 50} 8`;
      } else {
        d += ` L ${x0} 8 L ${x0 + highW} 8 L ${x0 + highW} 32 L ${x0 + 50} 32`;
      }
    }
    return d;
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Aktuator 1: LED 5mm + Resistor 220R + PWM Scope */}
      <TactileCard className="p-5 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <SpecBadge color="red">01 // LED + RESISTOR 220Ω</SpecBadge>
            <Lightbulb className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Kecerahan LED diatur dengan sinyal <strong>PWM (Pulse Width Modulation)</strong> untuk
            mengubah lebar pulsa nyala per siklus.
          </p>

          <div className="border-2 border-zinc-900 rounded-md bg-[#F4F3EE] p-3">
            <svg viewBox="0 0 220 134" className="w-full h-auto">
              {/* PWM Input Pad -> 220R -> LED -> GND Pad */}
              <rect x="6" y="74" width="24" height="14" rx="2" fill="#18181B" />
              <text x="18" y="84" textAnchor="middle" className="font-mono text-[7px] font-bold" fill="#4ADE80">PWM</text>
              <DupontWire d="M 30 81 H 46" color="#EF4444" active={ledBrightness > 0} endPt={[46, 81]} />
              <AxialResistorSvg x={68} y={81} horizontal={true} label="220Ω" />
              <DupontWire d="M 90 81 H 133 V 72" color="#EF4444" active={ledBrightness > 0} startPt={[90, 81]} endPt={[133, 72]} />
              <Led5mmSvg
                x={140}
                y={50}
                active={ledBrightness > 0}
                intensity={ledBrightness / 100}
                color="#EF4444"
                label="5MM RED LED"
                labelOffsetY={-22}
              />
              <DupontWire d="M 147 72 V 81 H 184" color="#18181B" startPt={[147, 72]} endPt={[184, 81]} />
              <rect x="184" y="74" width="26" height="14" rx="2" fill="#18181B" />
              <text x="197" y="84" textAnchor="middle" className="font-mono text-[7px] font-bold" fill="#E4E4E7">GND</text>
              {/* Mini PWM Oscilloscope */}
              <rect x="10" y="99" width="200" height="30" rx="3" fill="#09090B" stroke="#18181B" />
              <g transform="translate(10, 94)">
                <path d={buildPwmWave()} fill="none" stroke="#4ADE80" strokeWidth="2" />
              </g>
            </svg>
            <div className="font-mono text-xs font-bold text-center text-zinc-800 mt-1">
              PWM DUTY: {ledBrightness}% | ARUS: {((ledBrightness / 100) * 15).toFixed(1)} mA
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <input
            type="range"
            min="0"
            max="100"
            value={ledBrightness}
            onChange={(e) => setLedBrightness(Number(e.target.value))}
            className="w-full accent-red-500 cursor-pointer"
          />
          <div className="flex gap-2">
            <TactileButton
              variant="default"
              onClick={() => {
                audioEngine.playClick(muted);
                setLedBrightness(0);
              }}
              className="flex-1 text-xs py-1.5"
            >
              OFF (0%)
            </TactileButton>
            <TactileButton
              variant="primary"
              onClick={() => {
                audioEngine.playClick(muted);
                setLedBrightness(100);
              }}
              className="flex-1 text-xs py-1.5"
            >
              MAX (100%)
            </TactileButton>
          </div>
        </div>
      </TactileCard>

      {/* Aktuator 2: Modul Relay 5V + Kipas DC Brushless */}
      <TactileCard className="p-5 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <SpecBadge color="emerald">02 // RELAY &amp; KIPAS DC</SpecBadge>
            <Fan className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Pin GPIO ESP32 (3.3V) mengaktifkan <strong>Modul Relay 5V</strong> untuk memutus/menyambung
            arus besar menuju kipas pendingin DC.
          </p>

          <div className="border-2 border-zinc-900 rounded-md bg-[#F4F3EE] p-3">
            <svg viewBox="0 0 225 130" className="w-full h-auto">
              <RelayFanAssemblySvg x={12} y={12} active={fanSpeed > 0} speed={fanSpeed} />
            </svg>
            <div className="font-mono text-xs font-bold text-center text-zinc-900 mt-1">
              {fanSpeed === 0 ? 'BERHENTI (0 RPM)' : fanSpeed === 1 ? 'PELAN (1200 RPM)' : 'PENUH (3200 RPM)'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { val: 0, label: 'MATI' },
            { val: 1, label: 'PELAN' },
            { val: 2, label: 'PENUH' },
          ].map((opt) => (
            <TactileButton
              key={opt.val}
              variant={fanSpeed === opt.val ? 'primary' : 'default'}
              onClick={() => {
                audioEngine.playClick(muted);
                setFanSpeed(opt.val);
              }}
              className="text-xs py-2"
            >
              {opt.label}
            </TactileButton>
          ))}
        </div>
      </TactileCard>

      {/* Aktuator 3: Piezo Buzzer Frekuensi */}
      <TactileCard className="p-5 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <SpecBadge color="amber">03 // PIEZO BUZZER</SpecBadge>
            <Bell className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Membran piezoelektrik bergetar menghasilkan gelombang bunyi sesuai frekuensi (Hz) dari
            fungsi <code className="font-mono bg-zinc-100 px-1">tone()</code>.
          </p>

          <div className="border-2 border-zinc-900 rounded-md bg-[#F4F3EE] p-3">
            <svg viewBox="0 0 220 120" className="w-full h-auto">
              <PiezoBuzzerSvg x={110} y={54} active={buzzerPlaying} label={`FREQ: ${buzzerFreq} Hz`} />
            </svg>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="grid grid-cols-4 gap-1.5">
            {[440, 880, 1500, 2400].map((hz) => (
              <button
                key={hz}
                type="button"
                onClick={() => {
                  audioEngine.playClick(muted);
                  setBuzzerFreq(hz);
                }}
                className={`py-1.5 font-mono text-[11px] font-bold border-2 border-zinc-900 rounded-sm cursor-pointer ${
                  buzzerFreq === hz ? 'bg-amber-400 text-zinc-900' : 'bg-white text-zinc-700'
                }`}
              >
                {hz}Hz
              </button>
            ))}
          </div>

          <TactileButton variant="amber" onClick={triggerBuzzerTest} className="w-full text-sm">
            <Volume2 className="w-4 h-4" />
            Bunyikan Buzzer ({buzzerFreq} Hz)
          </TactileButton>
        </div>
      </TactileCard>
      </div>

      {/* Pendalaman Materi Modul 06 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="dark">DRIVER DAYA &amp; BATAS ARUS GPIO</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Transistor, MOSFET, &amp; Relay</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Pin GPIO ESP32 hanya sanggup menyuplai arus kecil (<strong>~12 mA</strong> aman, maks 40 mA). Untuk menggerakkan kipas DC, solenoid, atau pompa (150–1000 mA), pin GPIO hanya memicu saklar elektronik seperti <strong>Transistor NPN</strong>, <strong>MOSFET Logic-Level</strong>, atau <strong>Modul Relay 5V</strong> berisolasi optocoupler.
          </p>
        </TactileCard>

        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="red">PROTEKSI BACK-EMF (DIODA FLYBACK)</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Bahaya Beban Induktif Motor</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Kumparan motor DC atau relay menyimpan energi magnetik. Saat arus dimatikan mendadak, timbul lonjakan tegangan balik tinggi (<em>Back-EMF</em>) yang dapat merusak transistor atau mereset ESP32. Solusinya adalah memasang <strong>Dioda Flyback (1N4007)</strong> secara paralel terbalik di terminal beban.
          </p>
        </TactileCard>

        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="amber">BUZZER AKTIF VS BUZZER PASIF</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Osilator Internal vs Sinyal PWM</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            <strong>Buzzer Aktif</strong> sudah punya sirkuit osilator di dalamnya sehingga langsung berbunyi pada nada tetap saat diberi logika HIGH. <strong>Buzzer Pasif</strong> membutuhkan gelombang pulsa kotak variabel (via <code className="font-mono">tone(pin, freq)</code> / PWM) agar dapat menghasilkan melodi dan alarm multi-nada.
          </p>
        </TactileCard>
      </div>
    </div>
  );
};

// ============================================================================
// 12. MODUL 07 - LOGIKA PEMROGRAMAN EMBEDDED (STEP-BY-STEP DEBUGGER)
// ============================================================================
const Module7View = ({ muted }) => {
  const [simTemp, setSimTemp] = useState(35);
  const [debugStep, setDebugStep] = useState(4); // 1: setup, 2: loop_read, 3: if_check, 4: branch_exec

  const isHot = simTemp >= 32;

  const stepInfo = {
    1: {
      title: 'Langkah 1: void setup() — Inisialisasi Awal',
      desc: 'Dijalankan hanya 1 kali saat ESP32 menyala. Mengatur kecepatan Serial Monitor (115200 baud) dan pin mode OUTPUT untuk aktuator kipas.',
    },
    2: {
      title: 'Langkah 2: void loop() — Membaca Nilai Sensor',
      desc: `Program membaca tegangan analog dari GPIO 34 dan mengonversinya menjadi variabel suhu = ${simTemp}°C.`,
    },
    3: {
      title: 'Langkah 3: Evaluasi Kondisi if (suhu >= 32)',
      desc: `CPU membandingkan ${simTemp} >= 32. Hasil perbandingan boolean adalah ${
        isHot ? 'TRUE (Benar)' : 'FALSE (Salah)'
      }.`,
    },
    4: {
      title: isHot ? 'Langkah 4: Eksekusi Blok IF -> KIPAS ON' : 'Langkah 4: Eksekusi Blok ELSE -> KIPAS OFF',
      desc: isHot
        ? 'Karena kondisi TRUE, pin GPIO 18 diset HIGH (3.3V) untuk menyalakan kipas pendingin.'
        : 'Karena kondisi FALSE, program melompat ke blok else dan menyetel GPIO 18 ke LOW (0V).',
    },
  };

  const codeLines = [
    { ln: '01', text: '#define PIN_SUHU   34', step: 0, color: 'text-zinc-400' },
    { ln: '02', text: '#define PIN_KIPAS  18', step: 0, color: 'text-zinc-400' },
    { ln: '03', text: 'void setup() {', step: 1, color: 'text-amber-400 font-bold' },
    { ln: '04', text: '  Serial.begin(115200);', step: 1, color: 'text-zinc-200' },
    { ln: '05', text: '  pinMode(PIN_KIPAS, OUTPUT);', step: 1, color: 'text-zinc-200' },
    { ln: '06', text: '}', step: 1, color: 'text-amber-400 font-bold' },
    { ln: '07', text: 'void loop() {', step: 2, color: 'text-amber-400 font-bold' },
    { ln: '08', text: `  int suhu = bacaSuhu(PIN_SUHU); // ${simTemp}°C`, step: 2, color: 'text-sky-300' },
    { ln: '09', text: '  if (suhu >= 32) {', step: 3, color: 'text-emerald-300 font-bold' },
    { ln: '10', text: '    digitalWrite(PIN_KIPAS, HIGH);', step: isHot ? 4 : -1, color: 'text-emerald-400' },
    { ln: '11', text: '    Serial.println("STATUS: KIPAS ON");', step: isHot ? 4 : -1, color: 'text-emerald-400' },
    { ln: '12', text: '  } else {', step: !isHot ? 4 : -1, color: 'text-amber-300 font-bold' },
    { ln: '13', text: '    digitalWrite(PIN_KIPAS, LOW);', step: !isHot ? 4 : -1, color: 'text-amber-300' },
    { ln: '14', text: '    Serial.println("STATUS: STANDBY");', step: !isHot ? 4 : -1, color: 'text-amber-300' },
    { ln: '15', text: '  }', step: 0, color: 'text-zinc-400' },
    { ln: '16', text: '}', step: 0, color: 'text-amber-400 font-bold' },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Code Debugger */}
      <TactileCard dark className="lg:col-span-7 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-700 pb-3">
          <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 font-bold">
            <Code2 className="w-4 h-4" />
            FIRMWARE DEBUGGER // OTOMASI_SUHU.INO
          </div>
          <TactileButton
            variant="amber"
            onClick={() => {
              audioEngine.playClick(muted);
              setDebugStep((s) => (s >= 4 ? 2 : s + 1));
            }}
            className="text-xs px-3 py-1.5"
          >
            <StepForward className="w-3.5 h-3.5" />
            Step Eksekusi ({debugStep}/4)
          </TactileButton>
        </div>

        <div className="bg-zinc-950 border border-zinc-800 rounded-md p-2 font-mono text-xs md:text-sm space-y-0.5 overflow-x-auto">
          {codeLines.map((line) => {
            const active = line.step === debugStep;
            return (
              <div
                key={line.ln}
                onClick={() => {
                  if (line.step > 0) {
                    audioEngine.playClick(muted);
                    setDebugStep(line.step);
                  }
                }}
                className={`flex items-center gap-3 px-2 py-1 rounded ${
                  line.step > 0 ? 'cursor-pointer' : ''
                } ${active ? 'bg-emerald-950/90 border border-emerald-400' : 'hover:bg-zinc-900'}`}
              >
                <span className="text-zinc-600 select-none w-5 text-right">{line.ln}</span>
                <span className="w-3 text-amber-400 font-black">{active ? '▶' : ''}</span>
                <span className={`${line.color} whitespace-pre`}>{line.text}</span>
              </div>
            );
          })}
        </div>
      </TactileCard>

      {/* Variable Watch & Step Explanation */}
      <div className="lg:col-span-5 space-y-5">
        <TactileCard className="p-5 space-y-4">
          <SpecBadge color="emerald">INSPEKSI VARIABEL &amp; LANGKAH</SpecBadge>
          <h3 className="text-lg font-extrabold">{stepInfo[debugStep].title}</h3>
          <p className="text-sm text-zinc-700 leading-relaxed">{stepInfo[debugStep].desc}</p>

          {/* Variable Watch Table */}
          <div className="border-2 border-zinc-900 rounded-md overflow-hidden">
            <div className="bg-zinc-900 text-amber-400 font-mono text-[11px] font-bold px-3 py-1.5">
              VARIABLE WATCH // RAM
            </div>
            <div className="divide-y divide-zinc-300 bg-[#F4F3EE] font-mono text-xs">
              <div className="flex justify-between px-3 py-2">
                <span>suhu (int)</span>
                <span className="font-black">{simTemp} °C</span>
              </div>
              <div className="flex justify-between px-3 py-2">
                <span>suhu &gt;= 32</span>
                <span className={`font-black ${isHot ? 'text-emerald-700' : 'text-red-700'}`}>
                  {isHot ? 'TRUE' : 'FALSE'}
                </span>
              </div>
              <div className="flex justify-between px-3 py-2">
                <span>PIN_KIPAS (G18)</span>
                <span className="font-black">{isHot ? 'HIGH (1)' : 'LOW (0)'}</span>
              </div>
            </div>
          </div>

          <div className="p-3.5 border-2 border-zinc-900 rounded-md bg-white space-y-2.5">
            <div className="flex justify-between items-center font-mono text-xs font-bold">
              <span>UBAH INPUT SUHU SENSOR:</span>
              <span className="bg-amber-300 px-2 py-0.5 border border-zinc-900 rounded-sm">
                {simTemp}°C
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="45"
              value={simTemp}
              onChange={(e) => {
                setSimTemp(Number(e.target.value));
                setDebugStep(4);
              }}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="grid grid-cols-2 gap-2">
              <TactileButton
                variant={!isHot ? 'amber' : 'default'}
                onClick={() => {
                  audioEngine.playClick(muted);
                  setSimTemp(26);
                  setDebugStep(4);
                }}
                className="text-xs py-2"
              >
                26°C (Sejuk)
              </TactileButton>
              <TactileButton
                variant={isHot ? 'primary' : 'default'}
                onClick={() => {
                  audioEngine.playClick(muted);
                  setSimTemp(36);
                  setDebugStep(4);
                }}
                className="text-xs py-2"
              >
                36°C (Panas)
              </TactileButton>
            </div>
          </div>
        </TactileCard>
      </div>
      </div>

      {/* Pendalaman Materi Modul 07 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="dark">LOGIKA HISTERESIS (ANTI-CHATTERING)</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Mencegah Relay Cetak-Cetek</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Jika kipas menyala di <code>&gt;= 32°C</code> dan mati di <code>&lt; 32°C</code>, suhu yang bergetar antara 31.9°C–32.0°C akan membuat relay ON/OFF sangat cepat dan cepat aus. Gunakan <strong>Deadband Histeresis</strong>:
          </p>
          <pre className="bg-zinc-900 text-emerald-400 font-mono text-[11px] p-2.5 rounded-sm overflow-x-auto">
{`if (suhu >= 32) kipas = ON;
else if (suhu <= 30) kipas = OFF;`}
          </pre>
        </TactileCard>

        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="amber">BLOCKING VS NON-BLOCKING</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">delay() vs millis()</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Fungsi <code className="font-mono">delay(5000)</code> menghentikan total prosesor selama 5 detik sehingga tombol darurat tidak terbaca. Sistem profesional memakai fungsi non-blocking <code className="font-mono">millis()</code>:
          </p>
          <pre className="bg-zinc-900 text-amber-300 font-mono text-[11px] p-2.5 rounded-sm overflow-x-auto">
{`if (millis() - prev >= 1000) {
  prev = millis(); bacaSensor();
}`}
          </pre>
        </TactileCard>

        <TactileCard className="p-5 space-y-2.5">
          <SpecBadge color="emerald">KONSTANTA &amp; TIPE DATA MCU</SpecBadge>
          <h4 className="font-extrabold text-base text-zinc-900">Efisiensi Memori &amp; #define</h4>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Direktif <code className="font-mono">#define PIN_FAN 18</code> mengganti teks sebelum kompilasi sehingga hemat RAM, sedangkan <code className="font-mono">const uint8_t</code> memberikan pemeriksaan tipe data yang aman. Untuk penghitung waktu <code className="font-mono">millis()</code>, wajib memakai <code className="font-mono">unsigned long</code> agar tidak cepat overflow.
          </p>
        </TactileCard>
      </div>
    </div>
  );
};

// ============================================================================
// 13. MODUL 08 - SANDBOX UTAMA "VIRTUAL EMBEDDED LAB" (SIMULATOR WORKBENCH)
// ============================================================================
const Module8SandboxView = ({ muted, sandboxState, setSandboxState }) => {
  const {
    temp,
    light,
    draftTempThreshold,
    draftLightThreshold,
    activeTempThreshold,
    activeLightThreshold,
    logs,
    uploadTick,
    missions,
    inspectedParts,
    openedNetlist,
  } = sandboxState;

  const [simRunning, setSimRunning] = useState(true);
  const [simSeconds, setSimSeconds] = useState(0);
  const [editorTab, setEditorTab] = useState('sketch'); // 'sketch' | 'diagram'
  const [consoleTab, setConsoleTab] = useState('monitor'); // 'monitor' | 'plotter'
  const [selectedPart, setSelectedPart] = useState('esp32');
  const [showSignalFlow, setShowSignalFlow] = useState(true);
  const [uploadStatus, setUploadStatus] = useState('IDLE');
  const [txPulse, setTxPulse] = useState(false);
  const [plotterData, setPlotterData] = useState(() =>
    Array.from({ length: 24 }, () => ({
      t: temp,
      l: light,
      tLim: activeTempThreshold,
      lLim: activeLightThreshold,
    }))
  );

  const prevAlarmRef = useRef(false);

  const fanAndAlarmActive = simRunning && temp >= activeTempThreshold;
  const ledActive = simRunning && light < activeLightThreshold;

  const tempVolt = (((temp - 15) / 35) * 2.8 + 0.3).toFixed(2);
  const tempAdc = Math.min(4095, Math.max(0, Math.round((parseFloat(tempVolt) / 3.3) * 4095)));
  const lightVolt = ((light / 100) * 3.3).toFixed(2);
  const lightAdc = Math.min(4095, Math.max(0, Math.round((light / 100) * 4095)));

  const appendLog = useCallback(
    (msg, type = 'info') => {
      const ts = new Date().toTimeString().slice(0, 8);
      setSandboxState((prev) => ({
        ...prev,
        logs: [...prev.logs.slice(-28), { id: Date.now() + Math.random(), ts, msg, type }],
      }));
      setTxPulse(true);
      setTimeout(() => setTxPulse(false), 180);
    },
    [setSandboxState]
  );

  const selectPartAndTrack = (partId) => {
    audioEngine.playClick(muted);
    setSelectedPart(partId);
    setSandboxState((prev) => ({
      ...prev,
      inspectedParts: prev.inspectedParts.includes(partId)
        ? prev.inspectedParts
        : [...prev.inspectedParts, partId],
    }));
  };

  // Live simulation elapsed clock & periodic Serial Plotter sampling
  useEffect(() => {
    if (!simRunning) return;
    const clockTimer = setInterval(() => {
      setSimSeconds((s) => +(s + 0.2).toFixed(1));
    }, 200);
    const plotTimer = setInterval(() => {
      setPlotterData((prev) => [
        ...prev.slice(-29),
        { t: temp, l: light, tLim: activeTempThreshold, lLim: activeLightThreshold },
      ]);
    }, 600);
    return () => {
      clearInterval(clockTimer);
      clearInterval(plotTimer);
    };
  }, [simRunning, temp, light, activeTempThreshold, activeLightThreshold]);

  // Auto-validated Mission Checker
  useEffect(() => {
    const passM1 = !missions.m1 && simRunning && activeTempThreshold === 35 && temp >= 35;
    const passM2 = !missions.m2 && simRunning && activeLightThreshold === 30 && light < 30;
    const passM3 = !missions.m3 && openedNetlist && inspectedParts.length >= 3;

    if (passM1 || passM2 || passM3) {
      audioEngine.playQuizFeedback(muted, true);
      setSandboxState((prev) => ({
        ...prev,
        missions: {
          m1: prev.missions.m1 || passM1,
          m2: prev.missions.m2 || passM2,
          m3: prev.missions.m3 || passM3,
        },
        logs: [
          ...prev.logs.slice(-27),
          {
            id: Date.now() + Math.random(),
            ts: new Date().toTimeString().slice(0, 8),
            msg: `MISI PRAKTIKUM TERCAPAI: ${[
              passM1 ? 'Misi 01 (Kalibrasi 35°C)' : '',
              passM2 ? 'Misi 02 (Lampu Malam <30%)' : '',
              passM3 ? 'Misi 03 (Inspeksi Netlist & Komponen)' : '',
            ]
              .filter(Boolean)
              .join(', ')} ✓`,
            type: 'ok',
          },
        ],
      }));
    }
  }, [
    missions,
    simRunning,
    activeTempThreshold,
    activeLightThreshold,
    temp,
    light,
    openedNetlist,
    inspectedParts,
    muted,
    setSandboxState,
  ]);

  // Trigger audio alarm & log on transition into overheat state
  useEffect(() => {
    if (fanAndAlarmActive && !prevAlarmRef.current) {
      audioEngine.playAlarmPattern(muted);
      appendLog(
        `[ALARM] TEMP ${temp}°C >= ${activeTempThreshold}°C -> RELAY_FAN: ON | BUZZER: BEEP`,
        'alarm'
      );
    } else if (!fanAndAlarmActive && prevAlarmRef.current && simRunning) {
      appendLog(
        `[NORMAL] TEMP ${temp}°C < ${activeTempThreshold}°C -> RELAY_FAN: OFF | BUZZER: MUTE`,
        'ok'
      );
    }
    prevAlarmRef.current = fanAndAlarmActive;
  }, [fanAndAlarmActive, temp, activeTempThreshold, muted, simRunning, appendLog]);

  const handleUploadCode = () => {
    audioEngine.playClick(muted);
    setUploadStatus('UPLOADING');
    appendLog(
      `esptool.py: Compiling sketch.ino (BATAS_SUHU=${draftTempThreshold}°C, BATAS_CAHAYA=${draftLightThreshold}%)...`,
      'sys'
    );
    setTimeout(() => {
      setSandboxState((prev) => ({
        ...prev,
        activeTempThreshold: prev.draftTempThreshold,
        activeLightThreshold: prev.draftLightThreshold,
        uploadTick: prev.uploadTick + 1,
      }));
      setSimRunning(true);
      setUploadStatus('DONE');
      audioEngine.playClick(muted);
      appendLog(
        `Writing at 0x00010000... (100%) Hard resetting via RTS pin. Firmware #${uploadTick + 1} AKTIF!`,
        'ok'
      );
      setTimeout(() => setUploadStatus('IDLE'), 1800);
    }, 450);
  };

  const handleTempChange = (val) => {
    setSandboxState((prev) => ({
      ...prev,
      temp: val,
      logs: simRunning
        ? [
            ...prev.logs.slice(-28),
            {
              id: Date.now() + Math.random(),
              ts: new Date().toTimeString().slice(0, 8),
              msg: `TEMP:${val}°C (ADC:${Math.round((((val - 15) / 35) * 2.8 + 0.3) / 3.3 * 4095)}) | KIPAS:${
                val >= prev.activeTempThreshold ? 'ON' : 'OFF'
              }`,
              type: val >= prev.activeTempThreshold ? 'warn' : 'info',
            },
          ]
        : prev.logs,
    }));
  };

  const handleLightChange = (val) => {
    setSandboxState((prev) => ({
      ...prev,
      light: val,
      logs: simRunning
        ? [
            ...prev.logs.slice(-28),
            {
              id: Date.now() + Math.random(),
              ts: new Date().toTimeString().slice(0, 8),
              msg: `LDR:${val}% (ADC:${Math.round((val / 100) * 4095)}) | LED_G2:${
                val < prev.activeLightThreshold ? 'ON' : 'OFF'
              }`,
              type: val < prev.activeLightThreshold ? 'warn' : 'info',
            },
          ]
        : prev.logs,
    }));
  };

  const handleTestBuzzer = () => {
    audioEngine.playAlarmPattern(muted);
    appendLog('TEST_BUZZER: Pulsa nada 2000Hz dikirim ke pin GPIO 5.', 'alarm');
  };

  const applyPreset = (newTemp, newLight, label) => {
    audioEngine.playClick(muted);
    setSandboxState((prev) => ({ ...prev, temp: newTemp, light: newLight }));
    appendLog(`PRESET ENV "${label}": TEMP=${newTemp}°C, LDR=${newLight}%`, 'sys');
  };

  const partDetails = {
    esp32: {
      name: 'ESP32 DevKit V1 (30-Pin)',
      pin: 'CPU 240MHz // 3.3V Logic',
      stat: simRunning ? 'RUNNING (loop() aktif)' : 'PAUSED',
    },
    temp: {
      name: 'Sensor Suhu DHT22 / NTC',
      pin: 'Pin AO -> GPIO 34 (ADC1)',
      stat: `${temp}°C | ${tempVolt}V | ADC ${tempAdc}`,
    },
    ldr: {
      name: 'Sensor Cahaya LDR LM393',
      pin: 'Pin AO -> GPIO 35 (ADC1)',
      stat: `${light}% | ${lightVolt}V | ADC ${lightAdc}`,
    },
    led: {
      name: 'LED Merah 5mm + Resistor 220Ω',
      pin: 'Anoda -> GPIO 2 (Breadboard)',
      stat: ledActive ? 'HIGH (3.3V — MENYALA)' : 'LOW (0V — PADAM)',
    },
    fan: {
      name: 'Modul Relay 5V + Kipas DC',
      pin: 'Relay IN -> GPIO 18',
      stat: fanAndAlarmActive ? 'HIGH (RELAY ON — SPIN)' : 'LOW (RELAY OFF)',
    },
    buzzer: {
      name: 'Piezo Buzzer Aktif',
      pin: 'Pin (+) -> GPIO 5',
      stat: fanAndAlarmActive ? 'HIGH (2000Hz ALARM)' : 'LOW (MUTE)',
    },
    lcd: {
      name: 'Layar LCD 16x2 I2C',
      pin: 'SCL -> G22 | SDA -> G21',
      stat: simRunning ? `T:${temp}C L:${light}% (${fanAndAlarmActive ? 'ALR' : 'OK'})` : 'BACKLIGHT OFF',
    },
  };

  const netlist = [
    { from: 'esp32:3V3', to: 'breadboard:RAIL_PLUS (+)', color: 'Merah (#DC2626)' },
    { from: 'esp32:GND', to: 'breadboard:RAIL_MINUS (-)', color: 'Hitam (#18181B)' },
    { from: 'temp:AO', to: 'esp32:GPIO34 (ADC1_CH6)', color: 'Oranye (#F59E0B)' },
    { from: 'ldr:AO', to: 'esp32:GPIO35 (ADC1_CH7)', color: 'Hijau (#10B981)' },
    { from: 'esp32:GPIO2', to: 'r220 -> led_merah:ANODA', color: 'Merah Muda (#EF4444)' },
    { from: 'esp32:GPIO18', to: 'relay_5v:IN -> dc_fan', color: 'Cyan (#06B6D4)' },
    { from: 'esp32:GPIO5', to: 'piezo_buzzer:POS (+)', color: 'Biru (#3B82F6)' },
    { from: 'esp32:G22/G21', to: 'lcd_16x2:SCL / SDA (I2C)', color: 'Ungu & Pink' },
  ];

  const lcdLine1 = `T:${String(temp).padStart(2, ' ')}C L:${String(light).padStart(3, ' ')}% ${
    fanAndAlarmActive ? 'ALR' : 'OK '
  }`;
  const lcdLine2 = `FAN:${fanAndAlarmActive ? 'ON ' : 'OFF'} LED:${ledActive ? 'ON ' : 'OFF'}`;
  const completedMissionsCount = [missions.m1, missions.m2, missions.m3].filter(Boolean).length;

  // Build SVG polylines for Serial Plotter
  const plotW = 640;
  const plotH = 128;
  const toPlotPoints = (getter, maxVal) =>
    plotterData
      .map((pt, idx) => {
        const x = (idx / Math.max(1, plotterData.length - 1)) * plotW;
        const y = plotH - (Math.min(maxVal, Math.max(0, getter(pt))) / maxVal) * (plotH - 16) - 8;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const activeInfo = partDetails[selectedPart];

  return (
    <div className="space-y-4">
      {/* TOP SIMULATOR TOOLBAR */}
      <div className="bg-zinc-900 text-white p-3.5 rounded-md border-2 border-zinc-900 shadow-[4px_4px_0px_#18181B] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <TactileButton
            variant={simRunning ? 'danger' : 'primary'}
            onClick={() => {
              audioEngine.playClick(muted);
              setSimRunning((r) => !r);
              appendLog(simRunning ? 'SIMULASI DIJEDA (PAUSED).' : 'SIMULASI DILANJUTKAN (RUNNING).', 'sys');
            }}
            className="px-3.5 py-2 text-xs"
          >
            {simRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {simRunning ? 'Pause Simulasi' : 'Start Simulasi'}
          </TactileButton>

          <div className="font-mono text-xs bg-zinc-950 border border-zinc-700 px-3 py-2 rounded-sm flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${simRunning ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            <span className="text-zinc-400">SIM TIME:</span>
            <span className="text-emerald-400 font-bold">{simSeconds.toFixed(1)}s</span>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick(muted);
              setShowSignalFlow((s) => !s);
            }}
            className={`font-mono text-xs px-3 py-2 rounded-sm border cursor-pointer ${
              showSignalFlow
                ? 'border-emerald-500 text-emerald-400 bg-emerald-950/40'
                : 'border-zinc-700 text-zinc-400 bg-zinc-950'
            }`}
          >
            Pulsa Kabel: {showSignalFlow ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SpecBadge color={fanAndAlarmActive ? 'red' : 'emerald'}>
            SUHU: {temp}°C ({fanAndAlarmActive ? 'ALARM' : 'AMAN'})
          </SpecBadge>
          <SpecBadge color={ledActive ? 'amber' : 'zinc'}>
            LDR: {light}% ({ledActive ? 'LED ON' : 'LED OFF'})
          </SpecBadge>
        </div>
      </div>

      {/* SPLIT WORKBENCH: KIRI = CODE EDITOR, KANAN = HARDWARE CANVAS */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* LEFT PANE: CODE EDITOR + THRESHOLD CONTROLS */}
        <div className="xl:col-span-5 flex flex-col gap-4">
          <TactileCard dark className="p-0 overflow-hidden flex-1 flex flex-col">
            {/* Editor Tabs */}
            <div className="flex items-center justify-between bg-zinc-950 border-b border-zinc-800 px-3 pt-2">
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick(muted);
                    setEditorTab('sketch');
                  }}
                  className={`flex items-center gap-1.5 font-mono text-xs px-3 py-2 rounded-t border-t-2 border-x border-zinc-800 cursor-pointer ${
                    editorTab === 'sketch'
                      ? 'bg-zinc-900 text-emerald-400 border-t-emerald-400 font-bold'
                      : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  sketch.ino
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick(muted);
                    setEditorTab('diagram');
                    setSandboxState((prev) => ({ ...prev, openedNetlist: true }));
                  }}
                  className={`flex items-center gap-1.5 font-mono text-xs px-3 py-2 rounded-t border-t-2 border-x border-zinc-800 cursor-pointer ${
                    editorTab === 'diagram'
                      ? 'bg-zinc-900 text-amber-400 border-t-amber-400 font-bold'
                      : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <FileJson className="w-3.5 h-3.5" />
                  diagram.json
                </button>
              </div>
              <span className="font-mono text-[10px] text-zinc-500 pb-1">REV #{uploadTick}</span>
            </div>

            {/* Editor Body */}
            {editorTab === 'sketch' ? (
              <div className="p-3 font-mono text-[11.5px] leading-relaxed overflow-x-auto bg-zinc-900 flex-1 space-y-0.5">
                {[
                  { ln: '01', txt: `#define BATAS_SUHU   ${draftTempThreshold}  // Aktif: ${activeTempThreshold}°C`, c: 'text-amber-300 font-bold' },
                  { ln: '02', txt: `#define BATAS_CAHAYA ${draftLightThreshold}  // Aktif: ${activeLightThreshold}%`, c: 'text-amber-300 font-bold' },
                  { ln: '03', txt: '#define PIN_TEMP 34  // ADC1', c: 'text-zinc-400' },
                  { ln: '04', txt: '#define PIN_LDR  35  // ADC1', c: 'text-zinc-400' },
                  { ln: '05', txt: '#define PIN_LED  2   // Lampu', c: 'text-zinc-400' },
                  { ln: '06', txt: '#define PIN_FAN  18  // Relay Kipas', c: 'text-zinc-400' },
                  { ln: '07', txt: '#define PIN_BUZ  5   // Buzzer', c: 'text-zinc-400' },
                  { ln: '08', txt: '', c: '' },
                  { ln: '09', txt: 'void setup() {', c: 'text-sky-400 font-bold' },
                  { ln: '10', txt: '  Serial.begin(115200);', c: 'text-zinc-200' },
                  { ln: '11', txt: '  pinMode(PIN_LED, OUTPUT);', c: 'text-zinc-200' },
                  { ln: '12', txt: '  pinMode(PIN_FAN, OUTPUT);', c: 'text-zinc-200' },
                  { ln: '13', txt: '  pinMode(PIN_BUZ, OUTPUT);', c: 'text-zinc-200' },
                  { ln: '14', txt: '}', c: 'text-sky-400 font-bold' },
                  { ln: '15', txt: 'void loop() {', c: 'text-sky-400 font-bold' },
                  { ln: '16', txt: `  int suhu = bacaSuhu(PIN_TEMP); // ${temp}°C`, c: 'text-zinc-200' },
                  { ln: '17', txt: `  int ldr  = bacaLDR(PIN_LDR);   // ${light}%`, c: 'text-zinc-200' },
                  {
                    ln: '18',
                    txt: `  if (suhu >= BATAS_SUHU) {`,
                    c: fanAndAlarmActive ? 'bg-red-950/90 text-red-300 font-bold block px-1 rounded' : 'text-emerald-300',
                  },
                  {
                    ln: '19',
                    txt: '    digitalWrite(PIN_FAN, HIGH); tone(PIN_BUZ, 2000);',
                    c: fanAndAlarmActive ? 'bg-red-950/70 text-amber-300 block px-1 rounded' : 'text-zinc-400',
                  },
                  { ln: '20', txt: '  } else { digitalWrite(PIN_FAN, LOW); noTone(PIN_BUZ); }', c: 'text-zinc-400' },
                  {
                    ln: '21',
                    txt: `  if (ldr < BATAS_CAHAYA) {`,
                    c: ledActive ? 'bg-emerald-950/90 text-emerald-300 font-bold block px-1 rounded' : 'text-emerald-300',
                  },
                  {
                    ln: '22',
                    txt: '    digitalWrite(PIN_LED, HIGH);',
                    c: ledActive ? 'bg-emerald-950/70 text-emerald-300 block px-1 rounded' : 'text-zinc-400',
                  },
                  { ln: '23', txt: '  } else { digitalWrite(PIN_LED, LOW); }', c: 'text-zinc-400' },
                  { ln: '24', txt: '}', c: 'text-sky-400 font-bold' },
                ].map((row) => (
                  <div key={row.ln} className="flex gap-2.5">
                    <span className="text-zinc-600 select-none w-5 text-right shrink-0">{row.ln}</span>
                    <span className={`whitespace-pre ${row.c}`}>{row.txt}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-3 bg-zinc-900 flex-1 space-y-2 overflow-y-auto max-h-96">
                <div className="font-mono text-xs text-amber-400 font-bold">
                  // WIRING NETLIST (KONEKSI BREADBOARD &amp; PIN)
                </div>
                <div className="divide-y divide-zinc-800 border border-zinc-800 rounded font-mono text-[11px]">
                  {netlist.map((n, idx) => (
                    <div key={idx} className="p-2 flex flex-col gap-0.5 bg-zinc-950">
                      <div className="text-emerald-400 font-bold">
                        {n.from} → {n.to}
                      </div>
                      <div className="text-zinc-500">Kabel: {n.color}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Docked Threshold & Upload Controls */}
            <div className="p-3.5 bg-zinc-950 border-t border-zinc-800 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] font-bold text-zinc-400 uppercase mb-1">
                    BATAS_SUHU (°C)
                  </label>
                  <input
                    type="number"
                    min="20"
                    max="48"
                    value={draftTempThreshold}
                    onChange={(e) =>
                      setSandboxState((prev) => ({
                        ...prev,
                        draftTempThreshold: Math.min(48, Math.max(20, Number(e.target.value) || 20)),
                      }))
                    }
                    className="w-full font-mono text-sm font-black bg-zinc-900 text-amber-400 border border-zinc-700 rounded px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] font-bold text-zinc-400 uppercase mb-1">
                    BATAS_CAHAYA (%)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="90"
                    value={draftLightThreshold}
                    onChange={(e) =>
                      setSandboxState((prev) => ({
                        ...prev,
                        draftLightThreshold: Math.min(90, Math.max(10, Number(e.target.value) || 10)),
                      }))
                    }
                    className="w-full font-mono text-sm font-black bg-zinc-900 text-emerald-400 border border-zinc-700 rounded px-2.5 py-1.5"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <TactileButton
                  variant="primary"
                  onClick={handleUploadCode}
                  className="flex-1 text-xs py-2.5"
                >
                  <Upload className="w-4 h-4" />
                  {uploadStatus === 'UPLOADING'
                    ? 'Compiling & Flashing...'
                    : uploadStatus === 'DONE'
                    ? 'Flash 100% OK!'
                    : 'Upload & Jalankan Kode'}
                </TactileButton>

                <TactileButton variant="amber" onClick={handleTestBuzzer} className="text-xs py-2.5">
                  <Bell className="w-4 h-4" />
                  Uji Alarm Buzzer
                </TactileButton>
              </div>
            </div>
          </TactileCard>
        </div>

        {/* RIGHT PANE: INTERACTIVE HARDWARE CANVAS + ENVIRONMENT CONTROLS */}
        <div className="xl:col-span-7 space-y-4">
          <TactileCard className="p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SpecBadge color="dark">WORKBENCH HARDWARE // KLIK KOMPONEN UNTUK INSPEKSI</SpecBadge>
              <span className="font-mono text-[11px] font-bold text-emerald-700">
                {activeInfo.name}: {activeInfo.stat}
              </span>
            </div>

            {/* REALISTIC HARDWARE CANVAS */}
            <div
              className="border-2 border-zinc-900 rounded-md p-2 sm:p-3 overflow-x-auto"
              style={{
                backgroundColor: '#F8FAFC',
                backgroundImage:
                  'linear-gradient(to right, #E2E8F0 1px, transparent 1px), linear-gradient(to bottom, #E2E8F0 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            >
              <svg viewBox="0 0 760 482" className="w-full min-w-[540px] h-auto select-none">
                {/* 1. POWER & SIGNAL JUMPERS (Routed cleanly without overlap) */}
                {/* ESP32 3V3 (285,40) -> Breadboard + Rail (222,292) */}
                <DupontWire
                  d="M 285 40 H 236 V 262 H 222 V 292"
                  color="#DC2626"
                  active={simRunning && showSignalFlow}
                  pulseColor="#FCA5A5"
                  startPt={[285, 40]}
                  endPt={[222, 292]}
                />
                {/* ESP32 GND (399,56) -> Breadboard - Rail (422,298) */}
                <DupontWire
                  d="M 399 56 H 466 V 264 H 422 V 298"
                  color="#18181B"
                  startPt={[399, 56]}
                  endPt={[422, 298]}
                />

                {/* Temp Sensor AO (64,136) -> ESP32 GPIO34 (285,104) */}
                <DupontWire
                  d="M 64 136 V 162 H 174 V 104 H 285"
                  color="#F59E0B"
                  active={simRunning && showSignalFlow}
                  highlight={selectedPart === 'temp'}
                  startPt={[64, 136]}
                  endPt={[285, 104]}
                />
                {/* Temp Sensor VCC (45,136) & GND (83,136) -> Breadboard Rails */}
                <DupontWire d="M 45 136 V 176 H 160 V 292 H 230" color="#DC2626" startPt={[45, 136]} endPt={[230, 292]} />
                <DupontWire d="M 83 136 V 148 H 188 V 298 H 244" color="#18181B" startPt={[83, 136]} endPt={[244, 298]} />

                {/* LDR Sensor AO (64,358) -> ESP32 GPIO35 (285,120) */}
                <DupontWire
                  d="M 64 358 V 390 H 148 V 120 H 285"
                  color="#10B981"
                  active={simRunning && showSignalFlow}
                  highlight={selectedPart === 'ldr'}
                  startPt={[64, 358]}
                  endPt={[285, 120]}
                />
                {/* LDR VCC (45,358) & GND (83,358) -> Breadboard Rails */}
                <DupontWire d="M 45 358 V 404 H 134 V 292 H 214" color="#DC2626" startPt={[45, 358]} endPt={[214, 292]} />
                <DupontWire d="M 83 358 V 376 H 162 V 298 H 258" color="#18181B" startPt={[83, 358]} endPt={[258, 298]} />

                {/* ESP32 GPIO2 (399,216) -> Breadboard Resistor + Red LED (col 5: x=272, row h=420) */}
                <DupontWire
                  d="M 399 216 H 434 V 256 H 272 V 420"
                  color="#EF4444"
                  active={ledActive && showSignalFlow}
                  highlight={selectedPart === 'led'}
                  startPt={[399, 216]}
                  endPt={[272, 420]}
                />
                {/* LED Cathode (col 6: 286,344) -> Breadboard - Rail (286,298) */}
                <DupontWire d="M 286 344 V 298" color="#18181B" startPt={[286, 344]} endPt={[286, 298]} />

                {/* ESP32 GPIO5 (399,184) -> Breadboard Piezo Buzzer + (col 14: x=398, row f=394) */}
                <DupontWire
                  d="M 399 184 H 450 V 262 H 398 V 394"
                  color="#3B82F6"
                  active={fanAndAlarmActive && showSignalFlow}
                  highlight={selectedPart === 'buzzer'}
                  startPt={[399, 184]}
                  endPt={[398, 394]}
                />
                {/* Buzzer - (col 15: 412,344) -> Breadboard - Rail (412,298) */}
                <DupontWire d="M 412 344 V 298" color="#18181B" startPt={[412, 344]} endPt={[412, 298]} />

                {/* ESP32 GPIO18 (399,168) -> Relay IN (550,116) */}
                <DupontWire
                  d="M 399 168 H 470 V 116 H 550"
                  color="#06B6D4"
                  active={fanAndAlarmActive && showSignalFlow}
                  highlight={selectedPart === 'fan'}
                  startPt={[399, 168]}
                  endPt={[550, 116]}
                />

                {/* ESP32 GPIO22 (399,88) -> LCD I2C SCL (532,184) */}
                <DupontWire
                  d="M 399 88 H 494 V 184 H 532"
                  color="#8B5CF6"
                  active={simRunning && showSignalFlow}
                  highlight={selectedPart === 'lcd'}
                  startPt={[399, 88]}
                  endPt={[532, 184]}
                />

                {/* ESP32 GPIO21 (399,136) -> LCD I2C SDA (532,198) */}
                <DupontWire
                  d="M 399 136 H 482 V 198 H 532"
                  color="#EC4899"
                  active={simRunning && showSignalFlow}
                  highlight={selectedPart === 'lcd'}
                  startPt={[399, 136]}
                  endPt={[532, 198]}
                />

                {/* 2. HARDWARE COMPONENTS ON WORKBENCH */}
                {/* Top Center: ESP32 DevKit V1 (y=14..250) */}
                <Esp32CompactSvg
                  x={278}
                  y={14}
                  pwrOn={simRunning}
                  ledG2On={ledActive}
                  txBlink={txPulse}
                  selected={selectedPart === 'esp32'}
                  onClick={() => selectPartAndTrack('esp32')}
                />

                {/* Bottom Center: Realistic 20-Col Breadboard (y=274..460, completely clear of ESP32!) */}
                <BreadboardSvg x={198} y={274} cols={20} pitch={14} />

                {/* Breadboard Component: 220R Resistor (col 5: x=272, y=382) + 5mm Red LED (col 5..6: x=279, y=322) */}
                <g
                  onClick={() => selectPartAndTrack('led')}
                  className="cursor-pointer"
                >
                  <AxialResistorSvg x={272} y={382} horizontal={false} label="220Ω" />
                  <Led5mmSvg
                    x={279}
                    y={322}
                    active={ledActive}
                    intensity={1}
                    color="#EF4444"
                    label="LED (G2)"
                    labelOffsetY={-22}
                  />
                </g>

                {/* Breadboard Component: Piezo Buzzer (col 14..15: x=405, y=342) */}
                <PiezoBuzzerSvg
                  x={405}
                  y={346}
                  active={fanAndAlarmActive}
                  onClick={() => {
                    selectPartAndTrack('buzzer');
                    handleTestBuzzer();
                  }}
                  label="BUZZER (G5)"
                  labelOffsetY={34}
                />

                {/* Left Top: Sensor Suhu DHT22 Module */}
                <Dht22ModuleSvg
                  x={26}
                  y={24}
                  temp={temp}
                  isHot={fanAndAlarmActive}
                  selected={selectedPart === 'temp'}
                  onClick={() => selectPartAndTrack('temp')}
                />

                {/* Left Bottom: Sensor Cahaya LDR Module */}
                <LdrModuleSvg
                  x={26}
                  y={246}
                  light={light}
                  selected={selectedPart === 'ldr'}
                  onClick={() => selectPartAndTrack('ldr')}
                />

                {/* Right Top: Relay 5V + Brushless DC Fan */}
                <RelayFanAssemblySvg
                  x={532}
                  y={18}
                  active={fanAndAlarmActive}
                  speed={2}
                  selected={selectedPart === 'fan'}
                  onClick={() => selectPartAndTrack('fan')}
                />

                {/* Right Middle: Virtual LCD 16x2 I2C Display */}
                <Lcd16x2Svg
                  x={532}
                  y={148}
                  line1={lcdLine1}
                  line2={lcdLine2}
                  backlightOn={simRunning}
                  selected={selectedPart === 'lcd'}
                  onClick={() => selectPartAndTrack('lcd')}
                />

                {/* Right Bottom: On-Canvas Selected Inspector Card */}
                <rect x="532" y="274" width="212" height="122" rx="6" fill="#181C20" stroke="#18181B" strokeWidth="2" />
                <text x="546" y="294" className="font-mono text-[9px] font-bold" fill="#FACC15">
                  SELECTED // {selectedPart.toUpperCase()}
                </text>
                <text x="546" y="313" className="font-mono text-[9.5px] font-bold" fill="#FFFFFF">
                  {activeInfo.name}
                </text>
                <text x="546" y="330" className="font-mono text-[8.5px]" fill="#94A3B8">
                  {activeInfo.pin}
                </text>
                <rect x="544" y="344" width="188" height="36" rx="3" fill="#09090B" stroke="#334155" />
                <text x="553" y="366" className="font-mono text-[9.5px] font-bold" fill="#4ADE80">
                  {activeInfo.stat}
                </text>
              </svg>
            </div>

            {/* Slider Kondisi Lingkungan + Digital Twin Ruangan */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1 items-stretch">
              <div className="lg:col-span-7 space-y-2.5">
                <div className="p-3 border-2 border-zinc-900 rounded-md bg-[#F4F3EE] space-y-1.5">
                  <div className="flex justify-between font-mono text-xs font-bold">
                    <span className="flex items-center gap-1.5">
                      <Thermometer className="w-4 h-4 text-red-500" />
                      Suhu Lingkungan:
                    </span>
                    <span className="text-red-600 font-black">{temp}°C</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="50"
                    value={temp}
                    onChange={(e) => handleTempChange(Number(e.target.value))}
                    className="w-full accent-red-500 cursor-pointer"
                  />
                  <div className="flex justify-between font-mono text-[10px] text-zinc-500">
                    <span>15°C</span>
                    <span>Pemicu: &gt;={activeTempThreshold}°C</span>
                    <span>50°C</span>
                  </div>
                </div>

                <div className="p-3 border-2 border-zinc-900 rounded-md bg-[#F4F3EE] space-y-1.5">
                  <div className="flex justify-between font-mono text-xs font-bold">
                    <span className="flex items-center gap-1.5">
                      <Sun className="w-4 h-4 text-amber-500" />
                      Intensitas Cahaya (LDR):
                    </span>
                    <span className="text-amber-700 font-black">{light}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={light}
                    onChange={(e) => handleLightChange(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between font-mono text-[10px] text-zinc-500">
                    <span>0% (Gelap)</span>
                    <span>Pemicu: &lt;{activeLightThreshold}%</span>
                    <span>100% (Terang)</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between gap-1.5">
                <div className="font-mono text-[10px] font-bold uppercase text-zinc-600 flex items-center justify-between">
                  <span>DIGITAL TWIN // RUANGAN NYATA</span>
                  <span>{ledActive ? 'LAMPU ON' : 'LAMPU OFF'}</span>
                </div>
                <DigitalTwinRoomSvg
                  temp={temp}
                  light={light}
                  fanOn={fanAndAlarmActive}
                  ledOn={ledActive}
                />
              </div>
            </div>

            {/* Scenario Presets */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="font-mono text-[11px] font-bold text-zinc-600 uppercase">
                Skenario Cepat:
              </span>
              <button
                type="button"
                onClick={() => applyPreset(24, 80, 'Siang Sejuk')}
                className="px-2.5 py-1 text-xs font-mono font-bold border-2 border-zinc-900 rounded-sm bg-emerald-100 hover:bg-emerald-200 cursor-pointer"
              >
                Siang Sejuk (24°C, 80%)
              </button>
              <button
                type="button"
                onClick={() => applyPreset(25, 18, 'Malam Hari')}
                className="px-2.5 py-1 text-xs font-mono font-bold border-2 border-zinc-900 rounded-sm bg-amber-100 hover:bg-amber-200 cursor-pointer"
              >
                Malam Hari (25°C, 18%)
              </button>
              <button
                type="button"
                onClick={() => applyPreset(39, 15, 'Overheat + Gelap')}
                className="px-2.5 py-1 text-xs font-mono font-bold border-2 border-zinc-900 rounded-sm bg-red-100 hover:bg-red-200 cursor-pointer"
              >
                Darurat Overheat (39°C, 15%)
              </button>
            </div>
          </TactileCard>
        </div>
      </div>

      {/* SERIAL MONITOR & SERIAL PLOTTER + LIVE PIN TELEMETRY STRIP */}
      <TactileCard dark className="p-4 space-y-3">
        {/* Live GPIO Pin Logic Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            { pin: 'G34 (TEMP)', val: `${tempAdc} ADC`, on: true, color: 'text-amber-400' },
            { pin: 'G35 (LDR)', val: `${lightAdc} ADC`, on: true, color: 'text-emerald-400' },
            { pin: 'G2 (LED)', val: ledActive ? 'HIGH' : 'LOW', on: ledActive, color: 'text-red-400' },
            { pin: 'G18 (KIPAS)', val: fanAndAlarmActive ? 'HIGH' : 'LOW', on: fanAndAlarmActive, color: 'text-emerald-400' },
            { pin: 'G5 (BUZZER)', val: fanAndAlarmActive ? '2000Hz' : 'LOW', on: fanAndAlarmActive, color: 'text-amber-400' },
          ].map((item) => (
            <div key={item.pin} className="bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1.5 font-mono text-[11px] flex items-center justify-between">
              <span className="text-zinc-400">{item.pin}</span>
              <span className={`font-black ${item.on ? item.color : 'text-zinc-600'}`}>{item.val}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-zinc-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick(muted);
                setConsoleTab('monitor');
              }}
              className={`flex items-center gap-2 font-mono text-xs font-bold px-3 py-1.5 rounded border cursor-pointer ${
                consoleTab === 'monitor'
                  ? 'border-emerald-400 bg-emerald-950/60 text-emerald-400'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
              SERIAL MONITOR (115200)
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick(muted);
                setConsoleTab('plotter');
              }}
              className={`flex items-center gap-2 font-mono text-xs font-bold px-3 py-1.5 rounded border cursor-pointer ${
                consoleTab === 'plotter'
                  ? 'border-amber-400 bg-amber-950/50 text-amber-300'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              SERIAL PLOTTER (GRAFIK)
            </button>
          </div>

          {consoleTab === 'monitor' ? (
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick(muted);
                setSandboxState((prev) => ({
                  ...prev,
                  logs: [{ id: Date.now(), ts: new Date().toTimeString().slice(0, 8), msg: 'Serial Monitor dibersihkan.', type: 'sys' }],
                }));
              }}
              className="font-mono text-[11px] px-2.5 py-1 border border-zinc-700 rounded text-zinc-300 hover:bg-zinc-800 cursor-pointer"
            >
              Bersihkan Log
            </button>
          ) : (
            <div className="flex items-center gap-3 font-mono text-[11px]">
              <span className="text-red-400 font-bold">— Suhu ({temp}°C / Batas {activeTempThreshold}°C)</span>
              <span className="text-emerald-400 font-bold">— Cahaya ({light}% / Batas {activeLightThreshold}%)</span>
            </div>
          )}
        </div>

        {consoleTab === 'monitor' ? (
          <div className="bg-zinc-950 border border-zinc-800 rounded p-3 h-36 overflow-y-auto font-mono text-xs space-y-1">
            {logs.map((entry) => (
              <div
                key={entry.id}
                className={
                  entry.type === 'alarm'
                    ? 'text-amber-400 font-bold'
                    : entry.type === 'warn'
                    ? 'text-yellow-300'
                    : entry.type === 'ok'
                    ? 'text-emerald-400 font-bold'
                    : entry.type === 'sys'
                    ? 'text-zinc-400'
                    : 'text-emerald-300'
                }
              >
                <span className="text-zinc-600">[{entry.ts}]</span> {entry.msg}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-zinc-950 border border-zinc-800 rounded p-3">
            <svg viewBox={`0 0 ${plotW} ${plotH}`} className="w-full h-32">
              {[0.25, 0.5, 0.75].map((r) => (
                <line
                  key={r}
                  x1="0"
                  y1={r * plotH}
                  x2={plotW}
                  y2={r * plotH}
                  stroke="#27272A"
                  strokeDasharray="4 4"
                />
              ))}
              {/* Threshold lines */}
              <polyline
                points={toPlotPoints((p) => p.tLim, 60)}
                fill="none"
                stroke="#F87171"
                strokeWidth="1.2"
                strokeDasharray="5 4"
                opacity="0.65"
              />
              <polyline
                points={toPlotPoints((p) => p.lLim, 100)}
                fill="none"
                stroke="#34D399"
                strokeWidth="1.2"
                strokeDasharray="5 4"
                opacity="0.65"
              />
              {/* Live curves */}
              <polyline
                points={toPlotPoints((p) => p.t, 60)}
                fill="none"
                stroke="#EF4444"
                strokeWidth="2.5"
              />
              <polyline
                points={toPlotPoints((p) => p.l, 100)}
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
              />
            </svg>
          </div>
        )}
      </TactileCard>

      {/* Misi Praktikum Mandiri dengan Validasi Otomatis */}
      <TactileCard className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SpecBadge color={completedMissionsCount === 3 ? 'emerald' : 'amber'}>
            MISI PRAKTIKUM INTERAKTIF // {completedMissionsCount} DARI 3 SELESAI
          </SpecBadge>
          <span className="font-mono text-xs font-bold text-zinc-600">
            Status diverifikasi otomatis dari aksi Anda
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-zinc-800">
          {[
            {
              key: 'm1',
              code: 'MISI 01 // KALIBRASI SUHU',
              done: missions.m1,
              text: (
                <>
                  Ubah <strong>BATAS_SUHU</strong> menjadi <strong>35°C</strong>, klik{' '}
                  <strong>Upload &amp; Jalankan Kode</strong>, lalu naikkan suhu ruangan hingga{' '}
                  <strong>≥ 35°C</strong> untuk memicu kipas &amp; alarm.
                </>
              ),
            },
            {
              key: 'm2',
              code: 'MISI 02 // LAMPU MALAM',
              done: missions.m2,
              text: (
                <>
                  Atur <strong>BATAS_CAHAYA</strong> ke <strong>30%</strong>, klik{' '}
                  <strong>Upload &amp; Jalankan Kode</strong>, lalu turunkan slider LDR hingga{' '}
                  <strong>&lt; 30%</strong> untuk menyalakan lampu otomatis.
                </>
              ),
            },
            {
              key: 'm3',
              code: 'MISI 03 // INSPEKSI NETLIST',
              done: missions.m3,
              text: (
                <>
                  Buka tab <strong>diagram.json</strong> di editor kode, lalu klik minimal{' '}
                  <strong>3 komponen berbeda</strong> di kanvas hardware (saat ini:{' '}
                  {inspectedParts.length}/3).
                </>
              ),
            },
          ].map((m) => (
            <div
              key={m.key}
              className={`p-3.5 border-2 border-zinc-900 rounded-md space-y-1.5 transition-colors ${
                m.done ? 'bg-emerald-50' : 'bg-[#F4F3EE]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`font-mono font-bold ${m.done ? 'text-emerald-800' : 'text-zinc-900'}`}>
                  {m.code}
                </span>
                <SpecBadge color={m.done ? 'emerald' : 'zinc'}>
                  {m.done ? 'SELESAI ✓' : 'PENDING'}
                </SpecBadge>
              </div>
              <p className="leading-relaxed">{m.text}</p>
            </div>
          ))}
        </div>
      </TactileCard>
    </div>
  );
};

// ============================================================================
// 14. MODUL 09 - VIDEO DEMONSTRASI IMPLEMENTASI HARDWARE
// ============================================================================
const Module9VideoView = () => {
  const comparisons = [
    {
      aspek: 'Sumber Daya & Tegangan',
      sandbox: 'Nilai 3.3V dan logika HIGH/LOW disimulasikan secara matematis ideal tanpa fluktuasi.',
      breadboard: 'Memerlukan kabel USB 5V/adaptor stabil serta regulator AMS1117 3.3V; lonjakan tegangan dapat merusak pin GPIO.',
    },
    {
      aspek: 'Proteksi Komponen (Resistor)',
      sandbox: 'Kabel dan LED aman diuji terus-menerus tanpa risiko terbakar.',
      breadboard: 'Wajib memasang resistor pembatas arus (220Ω pada LED) dan resistor pull-down 10kΩ pada tombol.',
    },
    {
      aspek: 'Kualitas Koneksi & Debouncing',
      sandbox: 'Saklar virtual langsung menghasilkan transisi 0 ke 1 yang bersih.',
      breadboard: 'Push button fisik mengalami pantulan mekanis (bouncing) dan kabel jumper rentan longgar.',
    },
    {
      aspek: 'Pengujian & Serial Monitor',
      sandbox: 'Pembacaan ADC dan Serial Monitor muncul instan di browser.',
      breadboard: 'Perlu instalasi driver USB-UART (CP2102/CH340), pemilihan COM Port, dan upload firmware lewat Arduino IDE.',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <TactileCard className="lg:col-span-7 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SpecBadge color="dark">
            <Video className="w-3.5 h-3.5" />
            DEMONSTRASI HARDWARE NYATA
          </SpecBadge>
          <span className="font-mono text-xs text-zinc-600">ESP32 Digital Input &amp; Output</span>
        </div>

        <div className="aspect-video w-full border-2 border-zinc-900 rounded-md overflow-hidden shadow-[4px_4px_0px_#18181B] bg-zinc-900">
          <iframe
            className="w-full h-full"
            src="https://www.youtube.com/embed/5QW6oFKabLE"
            title="ESP32 Digital Input & Output Hardware Demonstration"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        <p className="text-sm text-zinc-700 leading-relaxed">
          Video di atas mendemonstrasikan perakitan fisik <strong>ESP32 Digital Input &amp; Output</strong>{' '}
          menggunakan breadboard, kabel jumper, resistor, LED, dan push button di dunia nyata.
          Bandingkan langkah pemasangan kabel pada video dengan skematik di Modul 03 dan Lab
          Sandbox di Modul 08.
        </p>
      </TactileCard>

      <TactileCard className="lg:col-span-5 p-5 space-y-4">
        <SpecBadge color="amber">PERBANDINGAN SANDBOX VS BREADBOARD FISIK</SpecBadge>
        <div className="space-y-3">
          {comparisons.map((item, idx) => (
            <div key={idx} className="border-2 border-zinc-900 rounded-md p-3 bg-[#F4F3EE] space-y-1.5">
              <div className="font-mono text-xs font-extrabold uppercase text-zinc-900">
                {idx + 1}. {item.aspek}
              </div>
              <div className="text-xs text-emerald-900 bg-emerald-100 border border-zinc-900 rounded-sm p-2">
                <strong>Sandbox Virtual:</strong> {item.sandbox}
              </div>
              <div className="text-xs text-amber-950 bg-amber-100 border border-zinc-900 rounded-sm p-2">
                <strong>Breadboard Fisik:</strong> {item.breadboard}
              </div>
            </div>
          ))}
        </div>
      </TactileCard>
      </div>

      {/* Checklist Keselamatan Sebelum Menyalakan Hardware Fisik */}
      <TactileCard className="p-5 space-y-3 bg-amber-50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SpecBadge color="red">CHECKLIST KESELAMATAN HARDWARE (PRE-POWER CHECK)</SpecBadge>
          <span className="font-mono text-xs font-bold text-zinc-700">WAJIB SEBELUM COLOK USB</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-zinc-800">
          <div className="p-3 bg-white border-2 border-zinc-900 rounded-md">
            <strong className="font-mono block mb-1">1. Cek Short 3V3 &amp; GND</strong>
            Pastikan kabel merah (3V3/VIN) dan kabel hitam (GND) tidak terhubung langsung pada jalur vertikal breadboard yang sama.
          </div>
          <div className="p-3 bg-white border-2 border-zinc-900 rounded-md">
            <strong className="font-mono block mb-1">2. Batas Tegangan 3.3V</strong>
            Pastikan tidak ada sinyal 5V dari modul sensor masuk langsung ke pin GPIO ESP32 tanpa pembagi tegangan atau logic level shifter.
          </div>
          <div className="p-3 bg-white border-2 border-zinc-900 rounded-md">
            <strong className="font-mono block mb-1">3. Resistor Seri LED</strong>
            Selalu pasang resistor 220Ω–330Ω secara seri dengan kaki anoda (kaki panjang) LED agar pin GPIO tidak kelebihan arus.
          </div>
          <div className="p-3 bg-white border-2 border-zinc-900 rounded-md">
            <strong className="font-mono block mb-1">4. Kabel USB Data</strong>
            Gunakan kabel Micro-USB/Type-C yang memiliki jalur data (bukan kabel charger saja) agar port COM/UART terdeteksi oleh PC.
          </div>
        </div>
      </TactileCard>
    </div>
  );
};

// ============================================================================
// 15. MODUL 10 - RANGKUMAN SISTEM OTOMASI & CTA KUIS
// ============================================================================
const Module10SummaryView = ({ onStartQuiz, muted }) => {
  const summaries = [
    {
      num: '01',
      title: 'Arsitektur Input–Process–Output & Closed-Loop',
      body: 'Sensor membaca kondisi fisik, ESP32 mengeksekusi keputusan secara real-time, dan Aktuator mengubah lingkungan kembali sehingga terbentuk umpan balik.',
    },
    {
      num: '02',
      title: 'Anatomi ESP32, Level 3.3V, & Aturan Pin',
      body: 'Pin GPIO bekerja di logika 3.3V. Gunakan ADC1 (GPIO 32–39) saat Wi-Fi aktif dan hindari menarik strapping pin GPIO 12 ke HIGH saat proses booting.',
    },
    {
      num: '03',
      title: 'Sinyal Digital, Pull-Down, & Debouncing',
      body: 'Logika CMOS 3.3V membedakan HIGH (≥2.48V) dan LOW (≤0.83V). Resistor 10kΩ mencegah kondisi floating, sementara debouncing meredam pantulan tombol.',
    },
    {
      num: '04',
      title: 'Sinyal Analog, ADC 12-Bit, & Sensor',
      body: 'ADC ESP32 mengubah 0–3.3V menjadi nilai 0–4095 (0.806 mV/step). LDR dan termistor memanfaatkan rangkaian pembagi tegangan untuk menghasilkan tegangan analog.',
    },
    {
      num: '05',
      title: 'Driver Aktuator, PWM, & Dioda Flyback',
      body: 'Beban arus besar seperti kipas DC wajib dikendalikan melalui MOSFET/Relay + dioda flyback 1N4007 untuk mencegah kerusakan akibat lonjakan Back-EMF.',
    },
    {
      num: '06',
      title: 'Logika Firmware, Histeresis, & millis()',
      body: 'setup() berjalan sekali dan loop() berulang terus. Gunakan batas histeresis untuk mencegah relay cetak-cetek dan millis() agar program tidak terblokir.',
    },
  ];

  return (
    <div className="space-y-5">
      <TactileCard className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-zinc-900">
          <SpecBadge color="emerald">RANGKUMAN AKHIR // MODUL 01-10</SpecBadge>
          <span className="font-mono text-xs font-bold text-zinc-600">SIAP EVALUASI</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {summaries.map((s) => (
            <div
              key={s.num}
              className="border-2 border-zinc-900 rounded-md p-4 bg-[#F4F3EE] space-y-1.5"
            >
              <div className="font-mono text-xs font-bold text-emerald-700">
                POIN // {s.num}
              </div>
              <h3 className="text-base font-extrabold text-zinc-900">{s.title}</h3>
              <p className="text-sm text-zinc-700 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>

        <div className="bg-zinc-900 text-white p-6 rounded-md border-2 border-zinc-900 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <div className="font-mono text-xs font-bold text-amber-400 uppercase">
              TAHAP AKHIR PEMBELAJARAN
            </div>
            <h3 className="text-xl font-extrabold">
              Uji Pemahaman Anda Melalui Kuis Evaluasi
            </h3>
            <p className="text-sm text-zinc-300">
              10 soal pilihan ganda interaktif lengkap dengan koreksi instan dan pembahasan.
            </p>
          </div>
          <TactileButton
            variant="primary"
            onClick={() => {
              audioEngine.playClick(muted);
              onStartQuiz();
            }}
            className="text-base px-6 py-4 shrink-0"
          >
            <Award className="w-5 h-5" />
            Mulai Kuis Evaluasi (10 Soal)
          </TactileButton>
        </div>
      </TactileCard>
    </div>
  );
};

// ============================================================================
// 16. HALAMAN KUIS AKHIR (10 SOAL + HASIL AKHIR)
// ============================================================================
const buildShuffledQuestions = () => {
  const mapped = QUIZ_QUESTIONS.map((item) => {
    const tagged = item.options.map((text, idx) => ({
      text,
      isCorrect: idx === item.correctIndex,
    }));
    for (let i = tagged.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
    }
    return {
      ...item,
      options: tagged.map((t) => t.text),
      correctIndex: tagged.findIndex((t) => t.isCorrect),
    };
  });
  for (let i = mapped.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mapped[i], mapped[j]] = [mapped[j], mapped[i]];
  }
  return mapped;
};

const QuizView = ({ quizAnswers, setQuizAnswers, muted, onResetAll }) => {
  const [questions, setQuestions] = useState(QUIZ_QUESTIONS);
  const [isShuffled, setIsShuffled] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const q = questions[currentIdx];
  const selectedChoice = quizAnswers[q.id];
  const isAnswered = selectedChoice !== undefined;
  const isCorrect = isAnswered && selectedChoice === q.correctIndex;

  const totalAnswered = Object.keys(quizAnswers).length;
  const correctCount = questions.reduce(
    (acc, item) => (quizAnswers[item.id] === item.correctIndex ? acc + 1 : acc),
    0
  );
  const wrongCount = totalAnswered - correctCount;
  const score = correctCount * 10;

  const handleToggleShuffle = () => {
    audioEngine.playClick(muted);
    if (isShuffled) {
      setQuestions(QUIZ_QUESTIONS);
      setIsShuffled(false);
    } else {
      setQuestions(buildShuffledQuestions());
      setIsShuffled(true);
    }
    setQuizAnswers({});
    setCurrentIdx(0);
    setShowResult(false);
  };

  const handleSelectOption = (optIdx) => {
    if (isAnswered) return;
    const correct = optIdx === q.correctIndex;
    setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
    audioEngine.playQuizFeedback(muted, correct);
  };

  const getPredicate = (val) => {
    if (val >= 80) return { label: 'SANGAT KOMPETEN (LULUS DENGAN PUJIAN)', color: 'emerald' };
    if (val >= 60) return { label: 'KOMPETEN (LULUS)', color: 'amber' };
    return { label: 'PERLU PENGUATAN MATERI', color: 'red' };
  };

  if (showResult) {
    const pred = getPredicate(score);
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <TactileCard className="p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b-2 border-zinc-900">
            <SpecBadge color="dark">HASIL EVALUASI AKHIR</SpecBadge>
            <SpecBadge color={pred.color}>{pred.label}</SpecBadge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 border-2 border-zinc-900 rounded-md bg-zinc-900 text-center">
              <div className="font-mono text-xs text-zinc-400 uppercase">SKOR TOTAL</div>
              <div className="font-mono text-5xl font-black text-emerald-400 mt-1">{score}</div>
              <div className="font-mono text-xs text-zinc-400 mt-1">dari 100 poin</div>
            </div>

            <div className="p-5 border-2 border-zinc-900 rounded-md bg-emerald-50 text-center">
              <div className="font-mono text-xs text-emerald-800 font-bold uppercase">
                JAWABAN BENAR
              </div>
              <div className="font-mono text-4xl font-black text-emerald-700 mt-1">
                {correctCount}
              </div>
              <div className="font-mono text-xs text-emerald-800 mt-1">Soal Benar</div>
            </div>

            <div className="p-5 border-2 border-zinc-900 rounded-md bg-red-50 text-center">
              <div className="font-mono text-xs text-red-800 font-bold uppercase">
                JAWABAN SALAH
              </div>
              <div className="font-mono text-4xl font-black text-red-700 mt-1">
                {wrongCount}
              </div>
              <div className="font-mono text-xs text-red-800 mt-1">Soal Salah</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-mono text-xs font-bold uppercase text-zinc-600">
              Rincian Status Jawaban (Soal 01 – 10):
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {questions.map((item, idx) => {
                const ok = quizAnswers[item.id] === item.correctIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick(muted);
                      setCurrentIdx(idx);
                      setShowResult(false);
                    }}
                    className={`py-2 font-mono text-xs font-bold border-2 border-zinc-900 rounded-sm cursor-pointer ${
                      ok ? 'bg-emerald-400 text-zinc-900' : 'bg-red-400 text-white'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t-2 border-zinc-900 flex flex-wrap justify-between gap-3">
            <TactileButton
              variant="default"
              onClick={() => {
                audioEngine.playClick(muted);
                setShowResult(false);
                setCurrentIdx(0);
              }}
            >
              Tinjau Pembahasan Soal
            </TactileButton>

            <TactileButton
              variant="amber"
              onClick={() => {
                audioEngine.playClick(muted);
                onResetAll();
              }}
            >
              <RotateCcw className="w-4 h-4" />
              Reset &amp; Ulangi dari Awal
            </TactileButton>
          </div>
        </TactileCard>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <TactileCard className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="font-mono text-xs font-bold uppercase">
            EVALUASI // SOAL {String(currentIdx + 1).padStart(2, '0')} DARI 10
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleShuffle}
              className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-bold px-2.5 py-1 border-2 border-zinc-900 rounded-sm cursor-pointer ${
                isShuffled ? 'bg-amber-300 text-zinc-900' : 'bg-[#F4F3EE] text-zinc-800 hover:bg-amber-50'
              }`}
              title="Acak ulang urutan soal dan opsi jawaban"
            >
              <Shuffle className="w-3 h-3" />
              {isShuffled ? 'Mode Acak: AKTIF' : 'Acak Soal'}
            </button>
            <span className="font-mono text-xs font-bold text-emerald-700">
              Terjawab: {totalAnswered}/10
            </span>
          </div>
        </div>
        <div className="grid grid-cols-10 gap-1.5">
          {questions.map((item, idx) => {
            const ans = quizAnswers[item.id];
            const answered = ans !== undefined;
            const correct = ans === item.correctIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  audioEngine.playClick(muted);
                  setCurrentIdx(idx);
                }}
                className={`h-3 rounded-xs border border-zinc-900 cursor-pointer ${
                  idx === currentIdx
                    ? 'ring-2 ring-zinc-900 ring-offset-1 ' +
                      (answered ? (correct ? 'bg-emerald-500' : 'bg-red-500') : 'bg-amber-400')
                    : answered
                    ? correct
                      ? 'bg-emerald-400'
                      : 'bg-red-400'
                    : 'bg-zinc-200'
                }`}
                title={`Soal ${idx + 1}`}
              />
            );
          })}
        </div>
      </TactileCard>

      <TactileCard className="p-6 space-y-5">
        <div className="flex items-center justify-between">
          <SpecBadge color="dark">PERTANYAAN #{String(currentIdx + 1).padStart(2, '0')}</SpecBadge>
          {isAnswered && (
            <SpecBadge color={isCorrect ? 'emerald' : 'red'}>
              {isCorrect ? 'BENAR (+10 POIN)' : 'SALAH (0 POIN)'}
            </SpecBadge>
          )}
        </div>

        <h2 className="text-lg md:text-xl font-extrabold text-zinc-900 leading-snug">
          {q.question}
        </h2>

        <div className="space-y-2.5">
          {q.options.map((opt, idx) => {
            const letter = ['A', 'B', 'C', 'D'][idx];
            const isChosen = selectedChoice === idx;
            const isRightOption = q.correctIndex === idx;

            let optionClass = 'bg-[#F4F3EE] hover:bg-amber-50 text-zinc-900';
            if (isAnswered) {
              if (isRightOption) {
                optionClass = 'bg-emerald-100 border-emerald-700 text-emerald-950';
              } else if (isChosen && !isRightOption) {
                optionClass = 'bg-red-100 border-red-700 text-red-950';
              } else {
                optionClass = 'bg-zinc-100 text-zinc-500 opacity-65';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left p-3.5 border-2 border-zinc-900 rounded-md flex items-start gap-3 transition-all ${
                  !isAnswered
                    ? 'shadow-[3px_3px_0px_#18181B] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#18181B] cursor-pointer'
                    : 'cursor-default'
                } ${optionClass}`}
              >
                <span className="font-mono text-xs font-black px-2 py-1 border-2 border-zinc-900 bg-white text-zinc-900 rounded-sm shrink-0">
                  {letter}
                </span>
                <span className="text-sm font-semibold flex-1 leading-snug pt-0.5">{opt}</span>
                {isAnswered && isRightOption && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                )}
                {isAnswered && isChosen && !isRightOption && (
                  <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            className={`p-4 border-2 border-zinc-900 rounded-md space-y-1 ${
              isCorrect ? 'bg-emerald-50' : 'bg-red-50'
            }`}
          >
            <div className="font-mono text-xs font-extrabold uppercase flex items-center gap-1.5">
              {isCorrect ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700" />
                  <span className="text-emerald-800">JAWABAN ANDA BENAR!</span>
                </>
              ) : (
                <>
                  <X className="w-4 h-4 text-red-700" />
                  <span className="text-red-800">
                    KURANG TEPAT — JAWABAN BENAR: {['A', 'B', 'C', 'D'][q.correctIndex]}
                  </span>
                </>
              )}
            </div>
            <p className="text-sm text-zinc-800 leading-relaxed">{q.explanation}</p>
          </div>
        )}

        <div className="pt-3 border-t-2 border-zinc-900 flex flex-wrap items-center justify-between gap-3">
          <TactileButton
            variant="default"
            disabled={currentIdx === 0}
            onClick={() => {
              audioEngine.playClick(muted);
              setCurrentIdx((i) => Math.max(0, i - 1));
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            Soal Sebelumnya
          </TactileButton>

          {currentIdx < questions.length - 1 ? (
            <TactileButton
              variant="primary"
              onClick={() => {
                audioEngine.playClick(muted);
                setCurrentIdx((i) => i + 1);
              }}
            >
              Soal Berikutnya
              <ArrowRight className="w-4 h-4" />
            </TactileButton>
          ) : (
            <TactileButton
              variant="amber"
              disabled={totalAnswered < questions.length}
              onClick={() => {
                audioEngine.playClick(muted);
                setShowResult(true);
              }}
            >
              <Award className="w-4 h-4" />
              {totalAnswered < questions.length
                ? `Jawab Semua Soal (${totalAnswered}/10)`
                : 'Lihat Hasil Evaluasi Akhir'}
            </TactileButton>
          )}
        </div>
      </TactileCard>
    </div>
  );
};

// ============================================================================
// 17. KOMPONEN UTAMA APLIKASI (SINGLE-FILE ROOT)
// ============================================================================
const INITIAL_SANDBOX_STATE = {
  temp: 27,
  light: 60,
  draftTempThreshold: 32,
  draftLightThreshold: 40,
  activeTempThreshold: 32,
  activeLightThreshold: 40,
  uploadTick: 1,
  missions: { m1: false, m2: false, m3: false },
  inspectedParts: ['esp32'],
  openedNetlist: false,
  logs: [
    {
      id: 1,
      ts: '00:00:00',
      msg: 'ESP32 Boot OK. Menunggu pembacaan sensor & perintah kode...',
      type: 'sys',
    },
  ],
};

export default function App() {
  // Seluruh state murni di React useState (tanpa localStorage/sessionStorage/DB)
  const [view, setView] = useState('landing'); // 'landing' | 'module' | 'quiz'
  const [moduleIndex, setModuleIndex] = useState(1); // 1 - 10
  const [muted, setMuted] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [sandboxState, setSandboxState] = useState(INITIAL_SANDBOX_STATE);
  const [quizAnswers, setQuizAnswers] = useState({});

  const goToModule = (num) => {
    setModuleIndex(num);
    setView('module');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetAll = () => {
    setView('landing');
    setModuleIndex(1);
    setSandboxState(INITIAL_SANDBOX_STATE);
    setQuizAnswers({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentMod = MODULES[moduleIndex - 1];
  const progressPercent = view === 'module' ? (moduleIndex / 10) * 100 : view === 'quiz' ? 100 : 0;

  return (
    <div
      className="min-h-screen text-zinc-900 flex flex-col"
      style={{
        backgroundColor: '#F4F3EE',
        backgroundImage: 'radial-gradient(#CBD5E1 1.25px, transparent 1.25px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* Inline Keyframes untuk animasi kipas & aliran sinyal kabel */}
      <style>{`
        @keyframes spinFan {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes wireDash {
          to { stroke-dashoffset: -28; }
        }
        .wire-flow {
          stroke-dasharray: 8 6;
          animation: wireDash 0.8s linear infinite;
        }
      `}</style>

      {/* TOP HARDWARE HEADER */}
      <header className="sticky top-0 z-40 bg-[#F4F3EE]/95 border-b-2 border-zinc-900">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick(muted);
                setView('landing');
              }}
              className="w-10 h-10 bg-emerald-500 border-2 border-zinc-900 rounded-md shadow-[3px_3px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] flex items-center justify-center cursor-pointer"
              title="Kembali ke Halaman Depan"
            >
              <Cpu className="w-5 h-5 text-zinc-950" />
            </button>
            <div>
              <div className="font-mono text-[11px] font-bold tracking-wider uppercase text-zinc-600">
                SISTEM EMBEDDED // MANUAL OTOMASI
              </div>
              <div className="font-extrabold text-sm md:text-base text-zinc-900 leading-tight">
                {view === 'landing' && 'Beranda & Identitas Modul'}
                {view === 'module' && `MODUL // ${currentMod.code}-10 — ${currentMod.title}`}
                {view === 'quiz' && 'EVALUASI // KUIS AKHIR (10 SOAL)'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {view !== 'landing' && (
              <TactileButton
                variant="default"
                onClick={() => {
                  audioEngine.playClick(muted);
                  setView('landing');
                }}
                className="px-3 py-1.5 text-xs"
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Beranda</span>
              </TactileButton>
            )}

            <TactileButton
              variant="amber"
              onClick={() => {
                audioEngine.playClick(muted);
                setGuideOpen(true);
              }}
              className="px-3 py-1.5 text-xs"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Petunjuk</span>
            </TactileButton>

            <TactileButton
              variant={muted ? 'default' : 'dark'}
              onClick={() => {
                const nextMuted = !muted;
                setMuted(nextMuted);
                if (!nextMuted) audioEngine.playClick(false);
              }}
              className="px-3 py-1.5 text-xs"
              title={muted ? 'Nyalakan Audio' : 'Bisukan Audio'}
            >
              {muted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
              <span className="font-mono">{muted ? 'MUTE' : 'AUDIO ON'}</span>
            </TactileButton>
          </div>
        </div>

        {/* Progress Bar saat berada di Modul 1-10 */}
        {view === 'module' && (
          <div className="bg-white border-t-2 border-zinc-900 px-4 py-2">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="flex items-center justify-between sm:w-44 shrink-0">
                <span className="font-mono text-xs font-black text-zinc-900">
                  MODUL // {currentMod.code}-10
                </span>
                <span className="font-mono text-xs font-bold text-emerald-700">
                  {Math.round(progressPercent)}%
                </span>
              </div>

              <div className="flex-1 grid grid-cols-10 gap-1">
                {MODULES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick(muted);
                      goToModule(m.id);
                    }}
                    title={`Modul ${m.code}: ${m.title}`}
                    className={`h-3 rounded-xs border border-zinc-900 transition-colors cursor-pointer ${
                      m.id === moduleIndex
                        ? 'bg-amber-400 ring-2 ring-zinc-900'
                        : m.id < moduleIndex
                        ? 'bg-emerald-500'
                        : 'bg-zinc-200 hover:bg-zinc-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {view === 'landing' && (
          <LandingPage
            muted={muted}
            onStart={(targetMod = 1) => goToModule(targetMod)}
            onGoSandbox={() => goToModule(8)}
            onOpenGuide={() => setGuideOpen(true)}
          />
        )}

        {view === 'module' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-xs font-bold text-emerald-700 uppercase">
                  MODUL // {currentMod.code}-10
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900">
                  {currentMod.title}
                </h1>
              </div>

              {moduleIndex !== 8 && (
                <TactileButton
                  variant="amber"
                  onClick={() => {
                    audioEngine.playClick(muted);
                    goToModule(8);
                  }}
                  className="text-xs px-3 py-2"
                >
                  <Terminal className="w-4 h-4" />
                  Buka Lab Sandbox
                </TactileButton>
              )}
            </div>

            {moduleIndex === 1 && <Module1View muted={muted} />}
            {moduleIndex === 2 && <Module2View muted={muted} />}
            {moduleIndex === 3 && <Module3View muted={muted} />}
            {moduleIndex === 4 && <Module4View muted={muted} />}
            {moduleIndex === 5 && <Module5View />}
            {moduleIndex === 6 && <Module6View muted={muted} />}
            {moduleIndex === 7 && <Module7View muted={muted} />}
            {moduleIndex === 8 && (
              <Module8SandboxView
                muted={muted}
                sandboxState={sandboxState}
                setSandboxState={setSandboxState}
              />
            )}
            {moduleIndex === 9 && <Module9VideoView />}
            {moduleIndex === 10 && (
              <Module10SummaryView
                muted={muted}
                onStartQuiz={() => {
                  setView('quiz');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            <TactileCard className="p-4 flex flex-wrap items-center justify-between gap-3">
              <TactileButton
                variant="default"
                disabled={moduleIndex === 1}
                onClick={() => {
                  audioEngine.playClick(muted);
                  goToModule(moduleIndex - 1);
                }}
              >
                <ArrowLeft className="w-4 h-4" />
                Sebelumnya
              </TactileButton>

              <div className="font-mono text-xs font-bold text-zinc-600 hidden sm:block">
                HALAMAN {currentMod.code} / 10 — {currentMod.short.toUpperCase()}
              </div>

              {moduleIndex < 10 ? (
                <TactileButton
                  variant="primary"
                  onClick={() => {
                    audioEngine.playClick(muted);
                    goToModule(moduleIndex + 1);
                  }}
                >
                  Selanjutnya
                  <ArrowRight className="w-4 h-4" />
                </TactileButton>
              ) : (
                <TactileButton
                  variant="amber"
                  onClick={() => {
                    audioEngine.playClick(muted);
                    setView('quiz');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <Award className="w-4 h-4" />
                  Lanjut ke Kuis Evaluasi
                </TactileButton>
              )}
            </TactileCard>
          </div>
        )}

        {view === 'quiz' && (
          <QuizView
            quizAnswers={quizAnswers}
            setQuizAnswers={setQuizAnswers}
            muted={muted}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      <footer className="border-t-2 border-zinc-900 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-zinc-600">
          <span>SISTEM EMBEDDED // JONATHAN IMMANUEL MAZAR LANGELO (2401020141)</span>
          <span>INSTITUT BISNIS DAN TEKNOLOGI INDONESIA</span>
        </div>
      </footer>

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} muted={muted} />
    </div>
  );
}
