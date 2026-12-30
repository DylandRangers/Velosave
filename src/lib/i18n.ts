import type { DownloaderMode, Language } from '../types/downloader';

export const COPY: Record<
  Language,
  {
    brand: string;
    nav: {
      features: string;
      howTo: string;
      history: string;
      faq: string;
    };
    topCta: string;
    hero: {
      title: string;
      subtitle: string;
    };
    modes: Record<
      DownloaderMode,
      {
        label: string;
        shortDesc: string;
        placeholder: string;
        hint: string;
      }
    >;
    input: {
      label: string;
      paste: string;
      clear: string;
      submit: string;
      submitting: string;
      detectedPrefix: string;
      samplesTitle: string;
      samples: {
        tiktokVideo: string;
        tiktokMp3: string;
        igStory: string;
        igMedia: string;
        capcut: string;
        xTwitter: string;
      };
    };
    errors: {
      empty: string;
      unsupported_domain: string;
      invalid_format: string;
      mode_mismatch: string;
      network: string;
      clipboard_denied: string;
    };
    result: {
      sampleNotice: string;
      noWatermarkTag: string;
      audioTrackHeading: string;
      bitrateLabel: string;
      slidesHeading: string;
      storyStripHeading: string;
      highlightsHeading: string;
      downloadAllSlides: string;
      downloadAllStories: string;
      openNewSearch: string;
      previewAudio: string;
      pauseAudio: string;
      savedNotice: string;
      capcutPresetHeading: string;
      capcutOpenPreset: string;
      capcutOpenApp: string;
      capcutCopyPreset: string;
      capcutCopied: string;
      capcutSaveJson: string;
      capcutTemplateId: string;
      capcutSegments: string;
      capcutRatio: string;
      capcutUsage: string;
      customFilenameLabel: string;
      customFilenamePlaceholder: string;
      customFilenamePreview: string;
      customFilenameClear: string;
    };
    history: {
      title: string;
      subtitle: string;
      empty: string;
      filterAll: string;
      filterTikTok: string;
      filterInstagram: string;
      filterCapCut: string;
      filterX: string;
      clearAll: string;
      reopen: string;
      remove: string;
    };
    capabilities: {
      sectionTitle: string;
      sectionSubtitle: string;
      items: Array<{
        index: string;
        name: string;
        sourceRef: string;
        summary: string;
        formats: string;
      }>;
    };
    howTo: {
      title: string;
      subtitle: string;
      steps: Array<{
        num: string;
        title: string;
        body: string;
      }>;
    };
    faq: {
      title: string;
      items: Array<{
        q: string;
        a: string;
      }>;
    };
    footer: {
      disclaimer: string;
      themeLight: string;
      themeDark: string;
      langLabel: string;
    };
  }
> = {
  id: {
    brand: 'VeloSave',
    nav: {
      features: 'Fitur',
      howTo: 'Cara Pakai',
      history: 'Riwayat',
      faq: 'FAQ',
    },
    topCta: 'Tempel Tautan',
    hero: {
      title: 'Unduh Video, Foto, Audio, Story, Reels & CapCut / X',
      subtitle:
        'Gabungan pengunduh TikTok Video HD & MP3, Instagram Story & Reels, Preset & Video CapCut, serta Video, Foto & Audio X (Twitter) tanpa iklan.',
    },
    modes: {
      all: {
        label: 'Semua (Auto)',
        shortDesc: 'Deteksi otomatis tautan TikTok, Instagram, CapCut, X (Twitter), atau @username IG.',
        placeholder: 'Tempel tautan TikTok, Instagram, CapCut, X (x.com/...), atau @username...',
        hint: 'Mendukung tiktok.com, instagram.com, capcut.com/tv2/..., x.com / twitter.com, dan @username IG.',
      },
      'tiktok-video': {
        label: 'TikTok Video',
        shortDesc: 'Video MP4 Full HD tanpa tanda air & slide foto TikTok.',
        placeholder: 'Tempel tautan video TikTok (contoh: https://www.tiktok.com/@user/video/...)',
        hint: 'Menyediakan server HD tanpa watermark, opsi watermark, dan foto slide.',
      },
      'tiktok-mp3': {
        label: 'TikTok MP3',
        shortDesc: 'Ekstrak musik dan audio asli TikTok ke MP3 / WAV jernih.',
        placeholder: 'Tempel tautan TikTok untuk ekstrak audio MP3...',
        hint: 'Putar pratinjau audio langsung dan pilih kualitas 320 kbps atau 128 kbps.',
      },
      'ig-story': {
        label: 'IG Story',
        shortDesc: 'Simpan Instagram Story & Highlights secara anonim via @username.',
        placeholder: 'Masukkan @username Instagram atau tautan /stories/...',
        hint: 'Tanpa login. Ketik @username publik atau tempel link Story langsung.',
      },
      'ig-media': {
        label: 'IG Reels & Post',
        shortDesc: 'Unduh Reels, Video Post, Foto HD, dan multi-slide Carousel.',
        placeholder: 'Tempel tautan Instagram Reels, Post (/p/), atau IGTV...',
        hint: 'Menampilkan seluruh slide carousel agar bisa diunduh satu per satu atau sekaligus.',
      },
      capcut: {
        label: 'CapCut',
        shortDesc: 'Ambil link Preset Template CapCut, unduh Video MP4 HD & ekstrak Audio MP3.',
        placeholder: 'Tempel tautan atau teks bagikan CapCut (contoh: https://www.capcut.com/tv2/...)',
        hint: 'Mendukung link pendek /tv2/..., /template-detail/..., salin teks bagikan langsung dari aplikasi CapCut.',
      },
      'x-twitter': {
        label: 'X (Twitter)',
        shortDesc: 'Unduh Video HD, Foto, GIF, Postingan, Reels & ekstrak Audio MP3 dari X (Twitter).',
        placeholder: 'Tempel tautan X / Twitter (contoh: https://x.com/user/status/...)',
        hint: 'Mendukung x.com, twitter.com, tautan pendek t.co, video multi-resolusi MP4, multi-foto HD, dan ekstrak audio MP3.',
      },
    },
    input: {
      label: 'Tautan media, CapCut, X (Twitter), atau username Instagram',
      paste: 'Tempel',
      clear: 'Hapus',
      submit: 'Download',
      submitting: 'Memproses...',
      detectedPrefix: 'Terdeteksi:',
      samplesTitle: 'Coba contoh langsung:',
      samples: {
        tiktokVideo: 'TikTok Video HD',
        tiktokMp3: 'TikTok MP3',
        igStory: 'IG Story (@bali.journal)',
        igMedia: 'IG Carousel & Reels',
        capcut: 'CapCut Template',
        xTwitter: 'X Video & MP3',
      },
    },
    errors: {
      empty: 'Masukkan tautan TikTok, Instagram, CapCut, X (Twitter), atau @username terlebih dahulu.',
      unsupported_domain:
        'Domain belum didukung. Gunakan tautan tiktok.com, instagram.com, capcut.com, x.com / twitter.com, atau @username IG.',
      invalid_format:
        'Format tautan tidak valid. Pastikan dimulai dengan https:// atau gunakan @username untuk IG Story.',
      mode_mismatch:
        'Tautan tidak sesuai dengan tab yang dipilih. Beralihlah ke tab Semua (Auto) atau tab platform yang sesuai.',
      network: 'Gagal mengambil media. Periksa tautan publik Anda lalu coba kembali.',
      clipboard_denied:
        'Akses papan klip diblokir browser. Tekan Ctrl+V / tahan lalu Tempel di kotak input.',
    },
    result: {
      sampleNotice:
        'Pratinjau Contoh Interaktif — file unduhan sampel dilayani langsung dari server lokal untuk menguji seluruh alur unduhan.',
      noWatermarkTag: 'Tanpa Watermark',
      audioTrackHeading: 'Audio & Musik Terdeteksi',
      bitrateLabel: 'Kualitas Audio',
      slidesHeading: 'Daftar Slide & Media',
      storyStripHeading: 'Story Aktif',
      highlightsHeading: 'Sorotan (Highlights)',
      downloadAllSlides: 'Unduh Semua Slide',
      downloadAllStories: 'Simpan Semua Story',
      openNewSearch: 'Unduh Tautan Lain',
      previewAudio: 'Putar Pratinjau',
      pauseAudio: 'Jeda Pratinjau',
      savedNotice: 'Ditambahkan ke Riwayat Unduhan',
      capcutPresetHeading: 'Preset & Detail Template CapCut',
      capcutOpenPreset: 'Gunakan Preset di CapCut',
      capcutOpenApp: 'Buka di Aplikasi',
      capcutCopyPreset: 'Salin Link Preset',
      capcutCopied: 'Link Preset Tersalin',
      capcutSaveJson: 'Unduh Preset (.JSON)',
      capcutTemplateId: 'Durasi',
      capcutSegments: 'Klip / Segmen',
      capcutRatio: 'Rasio',
      capcutUsage: 'Penggunaan',
      customFilenameLabel: 'Nama File (Opsional)',
      customFilenamePlaceholder: 'Contoh: video-liburan',
      customFilenamePreview: 'Disimpan sebagai',
      customFilenameClear: 'Reset nama file',
    },
    history: {
      title: 'Riwayat Unduhan',
      subtitle: 'Tersimpan secara lokal di browser Anda untuk akses cepat kapan saja.',
      empty: 'Belum ada riwayat unduhan. Coba ekstrak tautan atau klik salah satu contoh di atas.',
      filterAll: 'Semua',
      filterTikTok: 'TikTok',
      filterInstagram: 'Instagram',
      filterCapCut: 'CapCut',
      filterX: 'X (Twitter)',
      clearAll: 'Bersihkan Riwayat',
      reopen: 'Buka Hasil',
      remove: 'Hapus item',
    },
    capabilities: {
      sectionTitle: 'Enam Mesin Pengunduh dalam Satu Antarmuka',
      sectionSubtitle:
        'Setiap alur kerja dari pengunduh populer disatukan tanpa iklan pop-up, tanpa aplikasi tambahan, dan siap digunakan di desktop maupun ponsel.',
      items: [
        {
          index: '01',
          name: 'TikTok Video Tanpa Watermark',
          sourceRef: 'Terinspirasi SnapTik',
          summary:
            'Unduh video TikTok beresolusi Full HD MP4 bersih tanpa logo atau username mengambang, lengkap dengan dukungan multi-server dan TikTok Photo Slide.',
          formats: 'MP4 Full HD · MP4 Standar · Foto Slide JPG',
        },
        {
          index: '02',
          name: 'Ekstraktor Audio TikTok MP3',
          sourceRef: 'Terinspirasi SSSTik MP3',
          summary:
            'Pisahkan trek suara asli atau musik latar TikTok menjadi berkas audio jernih dengan pemutar pratinjau langsung dan pilihan bitrate.',
          formats: 'MP3 320 kbps · 192 kbps · 128 kbps · Cover Art',
        },
        {
          index: '03',
          name: 'Instagram Story & Highlights Anonim',
          sourceRef: 'Terinspirasi SnapGram',
          summary:
            'Lihat dan simpan Story aktif 24 jam maupun album Highlights hanya dengan mengetikkan @username publik, tanpa akun dan tanpa jejak.',
          formats: 'Story Video MP4 · Story Foto JPG · Highlights',
        },
        {
          index: '04',
          name: 'Instagram Reels, Video & Carousel',
          sourceRef: 'Terinspirasi FastDL',
          summary:
            'Ambil video Reels vertikal, IGTV, foto tunggal, hingga kiriman Carousel multi-slide sekaligus dalam kualitas asli tanpa kompresi ulang.',
          formats: 'Reels MP4 · Foto 1080p · Multi-Slide Carousel',
        },
        {
          index: '05',
          name: 'Preset Template, Video & Audio CapCut',
          sourceRef: 'CapCut Studio Ready',
          summary:
            'Tempel link bagikan CapCut (/tv2/...) untuk mengambil tautan preset template siap pakai, mengunduh video contoh MP4, serta mengekstrak musik latar MP3 320 kbps.',
          formats: 'Preset CapCut · Video MP4 HD · Audio MP3 · Cover JPG',
        },
        {
          index: '06',
          name: 'Video, Foto, Audio & Reels X (Twitter)',
          sourceRef: 'X / Twitter Media Engine',
          summary:
            'Simpan video postingan X beresolusi tertinggi hingga 1080p/1440p, multi-foto HD, GIF MP4, hingga ekstrak trek audio MP3 320 kbps langsung dari tautan x.com atau twitter.com.',
          formats: 'Video MP4 HD · Foto Orig JPG · Audio MP3 · Multi-Slide',
        },
      ],
    },
    howTo: {
      title: 'Cara Mengunduh dalam Tiga Langkah',
      subtitle: 'Berjalan langsung di browser tanpa ekstensi atau login akun sosial media.',
      steps: [
        {
          num: '01',
          title: 'Salin Tautan atau Username',
          body: 'Salin tautan video TikTok, Instagram, CapCut, postingan X (Twitter), atau siapkan @username untuk mengunduh Story.',
        },
        {
          num: '02',
          title: 'Tempel & Pilih Mode',
          body: 'Tempel ke kolom di atas. Sistem otomatis mengenali tautan TikTok, Instagram, CapCut, maupun X (Twitter) secara langsung.',
        },
        {
          num: '03',
          title: 'Pratinjau & Simpan Berkas',
          body: 'Ambil preset CapCut, pilih resolusi video MP4 HD, simpan foto asli, atau ekstrak audio MP3 langsung ke perangkat Anda.',
        },
      ],
    },
    faq: {
      title: 'Pertanyaan yang Sering Diajukan',
      items: [
        {
          q: 'Apakah video TikTok yang diunduh benar-benar tanpa watermark?',
          a: 'Ya. Mesin ekstraksi mengambil aliran video sumber asli sebelum watermark ditambahkan, dan tetap menyediakan opsi ber-watermark bila Anda membutuhkannya.',
        },
        {
          q: 'Bisakah mengunduh video, foto, sekaligus ekstrak audio MP3 dari X (Twitter)?',
          a: 'Bisa. Tempel tautan x.com atau twitter.com (/status/...) untuk memilih kualitas video MP4 HD, mengunduh foto resolusi asli (JPG), atau mengekstrak audio MP3 320 kbps.',
        },
        {
          q: 'Bisakah mengambil preset, video, sekaligus audio MP3 dari link CapCut?',
          a: 'Bisa. Tempel langsung tautan atau teks bagikan dari CapCut (/tv2/... atau /template-detail/...). Anda dapat membuka preset di CapCut, mengunduh video MP4, dan mengekstrak audio MP3.',
        },
        {
          q: 'Bisakah mengunduh Instagram Story tanpa ketahuan pemilik akun?',
          a: 'Bisa. Anda cukup memasukkan @username akun Instagram publik di tab IG Story tanpa perlu masuk dengan akun Instagram Anda.',
        },
        {
          q: 'Bagaimana cara mengunduh hanya audio MP3 dari video TikTok, CapCut, atau X?',
          a: 'Tempel tautan TikTok, CapCut, atau X (Twitter) di kolom input, lalu pilih tombol Ekstrak Audio MP3 (320 kbps atau 128 kbps) pada kartu hasil.',
        },
      ],
    },
    footer: {
      disclaimer:
        'Alat pengunduh untuk konten publik dan arsip pribadi. Hormati hak cipta pembuat konten asli.',
      themeLight: 'Mode Terang',
      themeDark: 'Mode Gelap',
      langLabel: 'Bahasa',
    },
  },
  en: {
    brand: 'VeloSave',
    nav: {
      features: 'Features',
      howTo: 'How To',
      history: 'History',
      faq: 'FAQ',
    },
    topCta: 'Paste Link',
    hero: {
      title: 'Download Video, Photo, MP3, Stories, Reels, CapCut & X',
      subtitle:
        'Unifies TikTok HD Video & MP3, anonymous Instagram Stories & Reels, CapCut Template Presets & Video, plus X (Twitter) Video, Photo & Audio MP3 extraction.',
    },
    modes: {
      all: {
        label: 'All (Auto)',
        shortDesc: 'Automatically detects TikTok, Instagram, CapCut, X (Twitter) links, or @username Stories.',
        placeholder: 'Paste a TikTok, Instagram, CapCut, X (x.com/...) link, or @username...',
        hint: 'Supports tiktok.com, instagram.com, capcut.com/tv2/..., x.com / twitter.com, and public IG @usernames.',
      },
      'tiktok-video': {
        label: 'TikTok Video',
        shortDesc: 'Full HD MP4 videos without watermark and TikTok photo slides.',
        placeholder: 'Paste a TikTok video link (e.g. https://www.tiktok.com/@user/video/...)',
        hint: 'Provides HD no-watermark servers, watermark option, and photo slides.',
      },
      'tiktok-mp3': {
        label: 'TikTok MP3',
        shortDesc: 'Extract original TikTok sound and music into crisp MP3 / WAV.',
        placeholder: 'Paste a TikTok link to extract MP3 audio...',
        hint: 'Listen to an instant audio preview and choose 320 kbps or 128 kbps.',
      },
      'ig-story': {
        label: 'IG Story',
        shortDesc: 'Save Instagram Stories & Highlights anonymously via @username.',
        placeholder: 'Enter an Instagram @username or /stories/... link',
        hint: 'No login required. Type a public @username or paste a direct Story link.',
      },
      'ig-media': {
        label: 'IG Reels & Post',
        shortDesc: 'Download Reels, Video Posts, HD Photos, and multi-slide Carousels.',
        placeholder: 'Paste an Instagram Reels, Post (/p/), or IGTV link...',
        hint: 'Displays every carousel slide so you can save individually or all at once.',
      },
      capcut: {
        label: 'CapCut',
        shortDesc: 'Grab CapCut Template Presets, download HD MP4 videos & extract MP3 audio.',
        placeholder: 'Paste a CapCut link or share text (e.g. https://www.capcut.com/tv2/...)',
        hint: 'Supports /tv2/... short links, /template-detail/... URLs, and direct mobile CapCut share text.',
      },
      'x-twitter': {
        label: 'X (Twitter)',
        shortDesc: 'Download HD Video, Photos, GIFs, Posts, Reels & extract MP3 Audio from X (Twitter).',
        placeholder: 'Paste an X / Twitter link (e.g. https://x.com/user/status/...)',
        hint: 'Supports x.com, twitter.com, t.co short links, multi-resolution MP4 videos, HD photos, and MP3 extraction.',
      },
    },
    input: {
      label: 'Media link, CapCut, X (Twitter) URL, or Instagram username',
      paste: 'Paste',
      clear: 'Clear',
      submit: 'Download',
      submitting: 'Extracting...',
      detectedPrefix: 'Detected:',
      samplesTitle: 'Try an interactive sample:',
      samples: {
        tiktokVideo: 'TikTok Video HD',
        tiktokMp3: 'TikTok MP3',
        igStory: 'IG Story (@bali.journal)',
        igMedia: 'IG Carousel & Reels',
        capcut: 'CapCut Template',
        xTwitter: 'X Video & MP3',
      },
    },
    errors: {
      empty: 'Please enter a TikTok, Instagram, CapCut, X (Twitter) link, or @username first.',
      unsupported_domain:
        'Unsupported domain. Use tiktok.com, instagram.com, capcut.com, x.com / twitter.com, or an IG @username.',
      invalid_format:
        'Invalid link format. Make sure it starts with https:// or use @username for IG Stories.',
      mode_mismatch:
        'This link does not match the selected tab. Switch to All (Auto) or the matching platform tab.',
      network: 'Unable to fetch media. Verify the link is public and try again.',
      clipboard_denied:
        'Clipboard access was blocked by the browser. Press Ctrl+V inside the input box.',
    },
    result: {
      sampleNotice:
        'Interactive Sample Preview — sample download files are served directly from the local server so you can test the entire download flow.',
      noWatermarkTag: 'No Watermark',
      audioTrackHeading: 'Detected Audio & Music',
      bitrateLabel: 'Audio Bitrate',
      slidesHeading: 'Slides & Media Items',
      storyStripHeading: 'Active Stories',
      highlightsHeading: 'Story Highlights',
      downloadAllSlides: 'Download All Slides',
      downloadAllStories: 'Save All Stories',
      openNewSearch: 'Download Another Link',
      previewAudio: 'Play Preview',
      pauseAudio: 'Pause Preview',
      savedNotice: 'Saved to Download History',
      capcutPresetHeading: 'CapCut Template Preset & Details',
      capcutOpenPreset: 'Use Preset in CapCut',
      capcutOpenApp: 'Open in App',
      capcutCopyPreset: 'Copy Preset Link',
      capcutCopied: 'Preset Link Copied',
      capcutSaveJson: 'Preset (.JSON)',
      capcutTemplateId: 'Duration',
      capcutSegments: 'Clips / Segments',
      capcutRatio: 'Ratio',
      capcutUsage: 'Uses',
      customFilenameLabel: 'Custom Filename (Optional)',
      customFilenamePlaceholder: 'e.g. vacation-clip',
      customFilenamePreview: 'Saved as',
      customFilenameClear: 'Reset filename',
    },
    history: {
      title: 'Download History',
      subtitle: 'Stored locally in your browser for quick re-access anytime.',
      empty: 'No downloads yet. Extract a link or try one of the interactive samples above.',
      filterAll: 'All',
      filterTikTok: 'TikTok',
      filterInstagram: 'Instagram',
      filterCapCut: 'CapCut',
      filterX: 'X (Twitter)',
      clearAll: 'Clear History',
      reopen: 'Open Result',
      remove: 'Remove item',
    },
    capabilities: {
      sectionTitle: 'Six Downloader Engines in One Interface',
      sectionSubtitle:
        'Every workflow unified without pop-up ads, extra apps, or clutter—built for both desktop and mobile browsers.',
      items: [
        {
          index: '01',
          name: 'TikTok Video Without Watermark',
          sourceRef: 'SnapTik Workflow',
          summary:
            'Save clean Full HD MP4 TikTok videos without floating logos or handles, plus multi-server mirrors and TikTok Photo Slides.',
          formats: 'MP4 Full HD · Standard MP4 · Photo Slides JPG',
        },
        {
          index: '02',
          name: 'TikTok MP3 Audio Extractor',
          sourceRef: 'SSSTik MP3 Workflow',
          summary:
            'Isolate original TikTok sounds or background tracks into clean audio files with an inline player and bitrate selector.',
          formats: 'MP3 320 kbps · 192 kbps · 128 kbps · Cover Art',
        },
        {
          index: '03',
          name: 'Anonymous IG Story & Highlights',
          sourceRef: 'SnapGram Workflow',
          summary:
            'Browse and save 24-hour Stories and Highlight albums simply by entering a public @username—no Instagram sign-in needed.',
          formats: 'Story Video MP4 · Story Photo JPG · Highlights',
        },
        {
          index: '04',
          name: 'Instagram Reels, Video & Carousel',
          sourceRef: 'FastDL Workflow',
          summary:
            'Grab vertical Reels, IGTV clips, single HD photos, and multi-slide Carousel posts at original resolution without re-compression.',
          formats: 'Reels MP4 · 1080p Photo · Multi-Slide Carousel',
        },
        {
          index: '05',
          name: 'CapCut Template Presets, Video & Audio',
          sourceRef: 'CapCut Studio Ready',
          summary:
            'Paste any CapCut share text or link (/tv2/...) to open the ready-to-use CapCut template preset, download the MP4 sample video, and extract 320 kbps MP3 audio.',
          formats: 'CapCut Preset · HD MP4 Video · MP3 Audio · Cover JPG',
        },
        {
          index: '06',
          name: 'X (Twitter) Video, Photo, Audio & Reels',
          sourceRef: 'X / Twitter Media Engine',
          summary:
            'Download highest-resolution X post videos (up to 1080p/1440p MP4), multi-photo posts in original JPG quality, GIFs, and extract 320 kbps MP3 audio directly.',
          formats: 'HD MP4 Video · Orig JPG Photo · MP3 Audio · Multi-Slide',
        },
      ],
    },
    howTo: {
      title: 'Download in Three Simple Steps',
      subtitle: 'Runs directly in your browser with zero extensions or account sign-ins.',
      steps: [
        {
          num: '01',
          title: 'Copy Link or Username',
          body: 'Copy a TikTok, Instagram, CapCut, or X (Twitter) post link, or prepare a public @username for IG Story downloads.',
        },
        {
          num: '02',
          title: 'Paste & Auto-Detect',
          body: 'Paste into the box above. TikTok, Instagram, CapCut, and X (Twitter) targets are detected automatically.',
        },
        {
          num: '03',
          title: 'Preview & Save Files',
          body: 'Open CapCut presets, save HD MP4 videos or original photos, extract MP3 audio bitrates, or download multi-slide posts.',
        },
      ],
    },
    faq: {
      title: 'Frequently Asked Questions',
      items: [
        {
          q: 'Are downloaded TikTok videos completely free of watermarks?',
          a: 'Yes. The extractor fetches the clean original video stream before any watermark overlay is applied, while still keeping a watermarked option available.',
        },
        {
          q: 'Can I download videos, photos, and MP3 audio from X (Twitter)?',
          a: 'Yes. Paste any public x.com or twitter.com /status/... link to download HD MP4 videos across available bitrates, original-resolution JPG photos, or extract 320 kbps MP3 audio.',
        },
        {
          q: 'Can I get the preset, video, and MP3 audio from a CapCut link?',
          a: 'Yes. Paste any CapCut share message or URL (/tv2/... or /template-detail/...) to open the CapCut preset directly, download the MP4 video, and extract MP3 audio.',
        },
        {
          q: 'Can I download Instagram Stories anonymously?',
          a: 'Yes. Enter any public Instagram @username in the IG Story tab without logging into an Instagram account.',
        },
        {
          q: 'How do I download only the MP3 audio from a TikTok, CapCut, or X video?',
          a: 'Paste the TikTok, CapCut, or X link above, preview the track, and click Extract MP3 Audio (320 kbps or 128 kbps).',
        },
      ],
    },
    footer: {
      disclaimer:
        'Public media downloader for personal archiving. Always respect original creator copyrights.',
      themeLight: 'Light Mode',
      themeDark: 'Dark Mode',
      langLabel: 'Language',
    },
  },
};
