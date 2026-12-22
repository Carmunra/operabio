export type Locale = 'en' | 'ko' | 'es';

export interface TranslationSchema {
  nav: {
    overview: string;
    oem: string;
    catalog: string;
    regulatory: string;
    contact: string;
    quoteCta: string;
  };
  hero: {
    badge: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    ctaCatalog: string;
    ctaOem: string;
    trustItems: string[];
    sceneCaption: string;
    debugHint: string;
  };
  tracks: {
    heading: string;
    subheading: string;
    oemTag: string;
    oemTitle: string;
    oemDesc: string;
    oemBullets: string[];
    oemCta: string;
    wholesaleTag: string;
    wholesaleTitle: string;
    wholesaleDesc: string;
    wholesaleBullets: string[];
    wholesaleCta: string;
  };
  modalities: {
    heading: string;
    subheading: string;
    items: {
      id: 'botulinum' | 'fillers' | 'boosters' | 'lipolysis';
      code: string;
      title: string;
      actives: string;
      description: string;
      action: string;
    }[];
  };
  oemPipeline: {
    heading: string;
    subheading: string;
    steps: {
      num: string;
      title: string;
      subtitle: string;
      detail: string;
      deliverable: string;
    }[];
  };
  regulatory: {
    heading: string;
    subheading: string;
    regions: {
      name: string;
      focus: string;
      status: string;
    }[];
    pillars: {
      title: string;
      desc: string;
    }[];
  };
  catalog: {
    heading: string;
    subheading: string;
    searchPlaceholder: string;
    allCategories: string;
    categories: {
      botulinum: string;
      fillers: string;
      boosters: string;
      lipolysis: string;
    };
    addToQuote: string;
    addedToQuote: string;
    variantsLabel: string;
    photoPending: string;
    emptyState: string;
  };
  drawer: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    remove: string;
    clearAll: string;
    proceedForm: string;
    sendWhatsApp: string;
    itemsSelected: string;
  };
  contact: {
    heading: string;
    subheading: string;
    directTitle: string;
    responseSla: string;
    whatsappCta: string;
    form: {
      name: string;
      company: string;
      email: string;
      country: string;
      inquiryType: string;
      types: {
        oem: string;
        wholesale: string;
        both: string;
      };
      selectedProducts: string;
      message: string;
      messagePlaceholder: string;
      submit: string;
      submitting: string;
      successTitle: string;
      successDesc: string;
      sendAnother: string;
      openWhatsAppWithSummary: string;
    };
  };
  footer: {
    tagline: string;
    addressLabel: string;
    addressValue: string;
    emailLabel: string;
    phoneLabel: string;
    terms: string;
    privacy: string;
    copyright: string;
    legalNoticeTitle: string;
    close: string;
  };
}

export const translations: Record<Locale, TranslationSchema> = {
  en: {
    nav: {
      overview: 'Overview',
      oem: 'OEM Pipeline',
      catalog: 'Catalog',
      regulatory: 'Regulatory',
      contact: 'Contact',
      quoteCta: 'Request Quote',
    },
    hero: {
      badge: 'GANGNAM, SEOUL · B2B MEDICAL AESTHETICS',
      titleLine1: 'Korean Medical Aesthetics.',
      titleLine2: 'Engineered for Global Markets.',
      subtitle:
        'Customized OEM / private-label formulations and direct export of Korean botulinum toxins, dermal fillers, skin boosters, exosomes, and lipolysis solutions — backed by target-country regulatory documentation.',
      ctaCatalog: 'Explore Finished Portfolio',
      ctaOem: 'Start an OEM Project',
      trustItems: [
        'KGMP Manufacturing Network',
        'ISO 13485 Standards',
        'Target-Country Regulatory Dossiers',
        'Global Cold-Chain Export',
      ],
      sceneCaption: 'Interactive 3D · HA & Exosome Molecular Suspension',
      debugHint: 'Add ?debug=1 for live Tweakpane controls',
    },
    tracks: {
      heading: 'Two Dedicated B2B Supply Tracks',
      subheading:
        'Whether you are launching your own aesthetic brand or scaling regional distribution, OperaBio aligns Korean pharmaceutical engineering with your commercial model.',
      oemTag: 'TRACK 01 · CUSTOM MANUFACTURING',
      oemTitle: 'OEM & Private Label',
      oemDesc:
        'Co-develop tailored injectable and cosmeceutical formulations with full branding, sterile packaging, and dossier preparation for your target market.',
      oemBullets: [
        'HA, Collagen, PLA, PCL, PN & Exosome formulations',
        'Custom vial, pre-filled syringe & clinical box design',
        'Technical value validation & batch documentation',
      ],
      oemCta: 'Discuss OEM Specifications',
      wholesaleTag: 'TRACK 02 · GLOBAL EXPORT',
      wholesaleTitle: 'Finished Aesthetic Portfolio',
      wholesaleDesc:
        'Direct B2B wholesale supply of leading Korean and international medical aesthetic brands with verified sourcing and temperature-controlled logistics.',
      wholesaleBullets: [
        'Botulinum Type A, Dermal Fillers, Skin Boosters & Lipolysis',
        'Consolidated multi-brand international shipments',
        'Dedicated export compliance & distributor support',
      ],
      wholesaleCta: 'Browse Product Catalog',
    },
    modalities: {
      heading: 'Core Therapeutic & Aesthetic Modalities',
      subheading:
        'Built around technical value, clinical safety, and consistent Korean manufacturing quality across four specialized categories.',
      items: [
        {
          id: 'botulinum',
          code: 'MOD-01',
          title: 'Botulinum Type A Toxins',
          actives: 'Clostridium Botulinum Toxin Type A · 100U / 200U',
          description:
            'High-purity neuromodulators sourced from Korea’s leading biopharmaceutical manufacturers for predictable clinical outcomes.',
          action: 'View Toxins',
        },
        {
          id: 'fillers',
          code: 'MOD-02',
          title: 'Dermal Fillers',
          actives: 'Cross-linked HA · PLA · PCL · Collagen',
          description:
            'Monophasic and biphasic hyaluronic acid fillers and collagen biostimulators engineered for balanced viscoelasticity and longevity.',
          action: 'View Fillers',
        },
        {
          id: 'boosters',
          code: 'MOD-03',
          title: 'Skin Boosters & Exosomes',
          actives: 'PN / PDRN · Human & Plant Exosomes · Peptides',
          description:
            'Regenerative mesotherapy, polynucleotide complexes, and next-generation exosome formulations for cellular skin revitalization.',
          action: 'View Boosters',
        },
        {
          id: 'lipolysis',
          code: 'MOD-04',
          title: 'Lipolysis & Clinical Support',
          actives: 'PPC · Deoxycholate · Hyaluronidase',
          description:
            'Targeted body and facial contouring solutions alongside essential enzymatic dissolving agents for aesthetic practices.',
          action: 'View Lipolysis',
        },
      ],
    },
    oemPipeline: {
      heading: 'From Formulation to Market Entry',
      subheading:
        'A structured six-stage OEM and export roadmap engineered to reduce regulatory friction and accelerate international launches.',
      steps: [
        {
          num: '01',
          title: 'Formulation & Technical Brief',
          subtitle: 'Active Matrix & Viscosity Alignment',
          detail:
            'Define active ingredients (HA, PN, Collagen, PLA, PCL, Exosomes), target rheology, concentration, and clinical positioning with our R&D specialists.',
          deliverable: 'Technical Spec Sheet & Sample Batch',
        },
        {
          num: '02',
          title: 'Pharmaceutical Production',
          subtitle: 'Korean KGMP & Sterile Filling',
          detail:
            'Manufactured across certified South Korean partner facilities under strict quality assurance, endotoxin screening, and lot traceability.',
          deliverable: 'Certificate of Analysis (CoA) & QC Release',
        },
        {
          num: '03',
          title: 'Packaging & Private Branding',
          subtitle: 'Vials, Syringes & Multilingual Cartons',
          detail:
            'Medical-grade primary containers, tamper-evident clinical boxes, IFU inserts, and serialization tailored to regional labeling rules.',
          deliverable: 'Print-Ready Clinical Packaging Suite',
        },
        {
          num: '04',
          title: 'Regulatory Dossier & Export',
          subtitle: 'Target-Country Registration Support',
          detail:
            'Preparation of CFS, FSC, ISO/GMP certificates, stability data, and temperature-monitored international freight from Seoul.',
          deliverable: 'Export Dossier & Cold-Chain Dispatch',
        },
      ],
    },
    regulatory: {
      heading: 'Regulatory Support for Target Countries',
      subheading:
        'We trade with vision: every shipment and OEM program is supported by export documentation structured around your local health authority requirements.',
      regions: [
        { name: 'Latin America', focus: 'ANVISA / INVIMA / COFEPRIS dossier readiness', status: 'Active Export' },
        { name: 'Europe & UK', focus: 'Technical file & CPNP / MDR documentation support', status: 'Active Export' },
        { name: 'MENA & CIS', focus: 'MOH registration packages & legalized certificates', status: 'Active Export' },
        { name: 'Asia-Pacific', focus: 'ASEAN cosmetic & medical device pathway support', status: 'Active Export' },
      ],
      pillars: [
        {
          title: 'Documentation Readiness',
          desc: 'CoA, MSDS, Free Sale Certificates, and manufacturing quality records organized per product line.',
        },
        {
          title: 'Cold-Chain Integrity',
          desc: 'Validated insulated packaging for temperature-sensitive toxins, exosomes, and regenerative injectables.',
        },
        {
          title: 'Seoul Direct Coordination',
          desc: 'Dedicated Gangnam-gu export desk coordinating directly with Korean labs and international distributors.',
        },
      ],
    },
    catalog: {
      heading: 'Finished Product Portfolio',
      subheading:
        'Filter by therapeutic category or brand, inspect key variants, and add items directly to your B2B Inquiry List for a consolidated quotation.',
      searchPlaceholder: 'Search brand, active ingredient, or variant (e.g. REVOLAX, PCL, Botulax)...',
      allCategories: 'All Products',
      categories: {
        botulinum: 'Botulinum Toxins',
        fillers: 'Dermal Fillers',
        boosters: 'Skin Boosters & Exosomes',
        lipolysis: 'Lipolysis & Accessories',
      },
      addToQuote: 'Add to Quote',
      addedToQuote: 'In Quote List',
      variantsLabel: 'Variants / Specs',
      photoPending: 'Clinical Packshot Ready for Upload',
      emptyState: 'No products matched your current filter. Try clearing the search query.',
    },
    drawer: {
      title: 'B2B Inquiry List',
      emptyTitle: 'Your inquiry list is empty',
      emptyDesc: 'Select products from the catalog to request wholesale pricing, MOQs, or regulatory documentation.',
      remove: 'Remove',
      clearAll: 'Clear all',
      proceedForm: 'Complete Inquiry Form',
      sendWhatsApp: 'Send List via WhatsApp',
      itemsSelected: 'items selected',
    },
    contact: {
      heading: 'Start a B2B Conversation',
      subheading:
        'Share your target country, business model (OEM or wholesale distribution), and product interests. Our Seoul export team responds within 24 business hours.',
      directTitle: 'Seoul Headquarters & Direct Desk',
      responseSla: 'Response within 24 business hours · English, Korean & Spanish support',
      whatsappCta: 'Chat on WhatsApp',
      form: {
        name: 'Full Name',
        company: 'Company / Clinic / Distributor',
        email: 'Work Email',
        country: 'Target Country / Region',
        inquiryType: 'Business Track',
        types: {
          oem: 'Custom OEM / Private Label',
          wholesale: 'Finished Product Wholesale',
          both: 'Both OEM & Wholesale',
        },
        selectedProducts: 'Selected Catalog Items',
        message: 'Project Scope, Volume / MOQ or Regulatory Needs',
        messagePlaceholder:
          'Tell us about your target market, expected order volume, or OEM formulation requirements...',
        submit: 'Submit B2B Inquiry',
        submitting: 'Preparing Inquiry...',
        successTitle: 'Inquiry Ready & Logged',
        successDesc:
          'Thank you. Your inquiry summary has been prepared for our Seoul export desk. You can also forward it immediately via WhatsApp for faster handling.',
        sendAnother: 'New Inquiry',
        openWhatsAppWithSummary: 'Forward Summary on WhatsApp',
      },
    },
    footer: {
      tagline:
        'South Korea-based medical aesthetics OEM partner and global wholesale exporter delivering technical value and regulatory clarity.',
      addressLabel: 'Seoul HQ',
      addressValue: '7F, 578, Sunleung-ro, Gangnam-gu, Seoul, Republic of Korea',
      emailLabel: 'Email',
      phoneLabel: 'Phone',
      terms: 'Terms of Use',
      privacy: 'Privacy Policy',
      copyright: '© 2026 OPERABIO. All Rights Reserved.',
      legalNoticeTitle: 'Corporate & Compliance Notice',
      close: 'Close',
    },
  },

  ko: {
    nav: {
      overview: '회사 개요',
      oem: 'OEM 프로세스',
      catalog: '제품 카탈로그',
      regulatory: '인허가 지원',
      contact: '문의하기',
      quoteCta: '견적 요청',
    },
    hero: {
      badge: '서울 강남 · B2B 메디컬 에스테틱',
      titleLine1: '한국 메디컬 에스테틱의 정밀함,',
      titleLine2: '글로벌 시장을 위해 설계하다.',
      subtitle:
        '맞춤형 OEM/PB 제형 개발부터 보툴리눔 톡신, 필러, 스킨부스터, 엑소좀, 지방분해 솔루션의 글로벌 수출 및 타깃 국가 인허가 서류 지원까지 원스톱 B2B 파트너십을 제공합니다.',
      ctaCatalog: '완제품 포트폴리오 보기',
      ctaOem: 'OEM 프로젝트 상담',
      trustItems: [
        'KGMP 제조 파트너 네트워크',
        'ISO 13485 품질 기준',
        '타깃 국가별 인허가 서류 지원',
        '글로벌 콜드체인 수출 물류',
      ],
      sceneCaption: '인터랙티브 3D · 히알루론산 및 엑소좀 분자 구조',
      debugHint: '실시간 3D 튜닝을 위해 ?debug=1 추가 가능',
    },
    tracks: {
      heading: '두 가지 B2B 맞춤형 공급 트랙',
      subheading:
        '자체 에스테틱 브랜드 런칭부터 해외 유통망 확장까지, 오페라바이오는 한국의 제약·바이오 제조 역량을 귀사의 비즈니스 모델에 맞춰 연결합니다.',
      oemTag: 'TRACK 01 · 맞춤형 위탁 생산',
      oemTitle: 'OEM & 프라이빗 라벨',
      oemDesc:
        '타깃 시장에 맞춘 제형 기획, 멸균 패키징, 브랜드 디자인 및 국가별 인허가 서류 준비까지 전 과정을 함께 구축합니다.',
      oemBullets: [
        'HA, 콜라겐, PLA, PCL, PN, 엑소좀 맞춤형 제형',
        '바이알·프리필드 시린지 및 메디컬 패키지 디자인',
        '기술적 가치 검증 및 배치별 품질 문서 제공',
      ],
      oemCta: 'OEM 사양 상담하기',
      wholesaleTag: 'TRACK 02 · 글로벌 수출 공급',
      wholesaleTitle: '완제품 에스테틱 포트폴리오',
      wholesaleDesc:
        '검증된 한국 및 글로벌 대표 메디컬 에스테틱 브랜드를 안정적인 콜드체인 물류와 함께 B2B 도매 수출합니다.',
      wholesaleBullets: [
        '보툴리눔 톡신, 더말 필러, 스킨부스터, 리폴리시스',
        '다품목 통합 해외 선적 및 유통 파트너 지원',
        '수출 통관 및 국가별 규제 대응 컨설팅',
      ],
      wholesaleCta: '제품 카탈로그 탐색',
    },
    modalities: {
      heading: '핵심 에스테틱 제품군',
      subheading:
        '기술적 가치와 임상적 안전성을 최우선으로 하는 4대 전문 카테고리입니다.',
      items: [
        {
          id: 'botulinum',
          code: 'MOD-01',
          title: '보툴리눔 톡신 (Type A)',
          actives: '보툴리눔 톡신 A형 · 100U / 200U',
          description:
            '대한민국 대표 바이오 제약사의 고순도 신경조절제를 안정적인 품질 관리하에 글로벌 시장에 공급합니다.',
          action: '톡신 보기',
        },
        {
          id: 'fillers',
          code: 'MOD-02',
          title: '더말 필러',
          actives: '가교 히알루론산(HA) · PLA · PCL · 콜라겐',
          description:
            '균형 잡힌 점탄성과 지속력을 갖춘 프리미엄 HA 필러 및 콜라겐 바이오스티뮬레이터 라인업입니다.',
          action: '필러 보기',
        },
        {
          id: 'boosters',
          code: 'MOD-03',
          title: '스킨부스터 & 엑소좀',
          actives: 'PN / PDRN · 인체/식물 유래 엑소좀 · 펩타이드',
          description:
            '피부 재생과 세포 활성화를 위한 차세대 폴리뉴클레오타이드 및 엑소좀 스킨부스터 솔루션입니다.',
          action: '스킨부스터 보기',
        },
        {
          id: 'lipolysis',
          code: 'MOD-04',
          title: '리폴리시스 & 클리니컬',
          actives: 'PPC · 데옥시콜레이트 · 히알루로니다제',
          description:
            '바디 및 안면 컨투어링 솔루션과 클리닉 현장에 필수적인 효소 분해제를 공급합니다.',
          action: '리폴리시스 보기',
        },
      ],
    },
    oemPipeline: {
      heading: '제형 기획부터 해외 시장 진입까지',
      subheading:
        '규제 리스크를 줄이고 글로벌 출시 속도를 높이는 6단계 체계적 OEM·수출 로드맵입니다.',
      steps: [
        {
          num: '01',
          title: '제형 및 기술 스펙 설계',
          subtitle: '원료 매트릭스 및 물성 최적화',
          detail:
            'HA, PN, 콜라겐, PLA, PCL, 엑소좀 등 핵심 원료와 농도, 점탄성, 임상 포지셔닝을 R&D 전문가와 함께 설계합니다.',
          deliverable: '기술 사양서 및 샘플 배치',
        },
        {
          num: '02',
          title: '의약품 수준 제조 생산',
          subtitle: '한국 KGMP 및 무균 충전',
          detail:
            '인증된 국내 제조 파트너 시설에서 엄격한 품질 보증, 엔도톡신 검사 및 로트 추적 관리하에 생산됩니다.',
          deliverable: '시험성적서(CoA) 및 QC 출하 승인',
        },
        {
          num: '03',
          title: '패키징 및 프라이빗 브랜딩',
          subtitle: '바이알·시린지 및 다국어 단상자',
          detail:
            '의료등급 1차 용기, 변조 방지 패키지, 다국어 첨부문서(IFU)를 타깃 국가 라벨링 규정에 맞춰 제작합니다.',
          deliverable: '인쇄용 임상 패키지 디자인 세트',
        },
        {
          num: '04',
          title: '인허가 서류 및 글로벌 수출',
          subtitle: '타깃 국가 등록 지원 및 콜드체인',
          detail:
            '자유판매증명서(CFS/FSC), ISO/GMP 인증서, 안정성 자료 준비 및 서울발 온도 제어 국제 운송을 지원합니다.',
          deliverable: '수출 인허가 도시에 및 콜드체인 선적',
        },
      ],
    },
    regulatory: {
      heading: '타깃 국가 맞춤형 인허가 지원',
      subheading:
        '비전을 담은 글로벌 무역: 모든 수출 선적과 OEM 프로젝트는 현지 보건 당국의 등록 요건에 맞춘 문서 체계로 뒷받침됩니다.',
      regions: [
        { name: '중남미 (LATAM)', focus: 'ANVISA / INVIMA / COFEPRIS 등록 서류 대응', status: '수출 진행 중' },
        { name: '유럽 & 영국', focus: '기술문서 및 CPNP / MDR 대응 지원', status: '수출 진행 중' },
        { name: '중동 & CIS', focus: '보건부(MOH) 등록 패키지 및 영사 확인', status: '수출 진행 중' },
        { name: '아시아·태평양', focus: 'ASEAN 화장품·의료기기 인허가 지원', status: '수출 진행 중' },
      ],
      pillars: [
        {
          title: '체계적인 인허가 서류',
          desc: 'CoA, MSDS, 자유판매증명서 및 제조 품질 문서를 품목별로 정교하게 제공합니다.',
        },
        {
          title: '콜드체인 무결성',
          desc: '온도에 민감한 톡신, 엑소좀, 재생 주사제를 위한 검증된 보냉 국제 물류를 운영합니다.',
        },
        {
          title: '서울 본사 직접 커뮤니케이션',
          desc: '강남구 본사 수출 전담팀이 국내 제조사와 해외 바이어를 직접 연결합니다.',
        },
      ],
    },
    catalog: {
      heading: '완제품 포트폴리오',
      subheading:
        '카테고리나 브랜드로 제품을 필터링하고, B2B 견적 리스트에 담아 한 번에 도매 견적과 서류를 요청하세요.',
      searchPlaceholder: '브랜드, 성분, 라인업 검색 (예: REVOLAX, PCL, Botulax)...',
      allCategories: '전체 제품',
      categories: {
        botulinum: '보툴리눔 톡신',
        fillers: '더말 필러',
        boosters: '스킨부스터 & 엑소좀',
        lipolysis: '리폴리시스 & 기타',
      },
      addToQuote: '견적 리스트 담기',
      addedToQuote: '견적 리스트에 담김',
      variantsLabel: '라인업 / 사양',
      photoPending: '공식 제품 이미지 업로드 예정',
      emptyState: '조건에 맞는 제품이 없습니다. 검색어를 초기화해 보세요.',
    },
    drawer: {
      title: 'B2B 견적 요청 리스트',
      emptyTitle: '선택된 제품이 없습니다',
      emptyDesc: '카탈로그에서 관심 제품을 담으면 도매 단가, MOQ 및 인허가 서류를 일괄 문의할 수 있습니다.',
      remove: '삭제',
      clearAll: '전체 비우기',
      proceedForm: '문의 폼으로 이동',
      sendWhatsApp: 'WhatsApp으로 바로 전송',
      itemsSelected: '개 품목 선택됨',
    },
    contact: {
      heading: 'B2B 파트너십 문의',
      subheading:
        '타깃 국가, 비즈니스 유형(OEM 또는 완제품 유통) 및 관심 품목을 알려주시면 서울 수출 전담팀이 24영업시간 이내에 회신드립니다.',
      directTitle: '서울 본사 및 직통 안내',
      responseSla: '24영업시간 이내 회신 · 영어, 한국어, 스페인어 지원',
      whatsappCta: 'WhatsApp 실시간 상담',
      form: {
        name: '담당자 성함',
        company: '회사명 / 클리닉 / 유통사',
        email: '업무용 이메일',
        country: '타깃 국가 / 지역',
        inquiryType: '문의 트랙',
        types: {
          oem: '맞춤형 OEM / 프라이빗 라벨',
          wholesale: '완제품 글로벌 도매 수출',
          both: 'OEM 및 완제품 동시 문의',
        },
        selectedProducts: '선택한 카탈로그 품목',
        message: '프로젝트 범위, 예상 수량(MOQ) 또는 인허가 요구사항',
        messagePlaceholder: '타깃 시장, 예상 발주 수량 또는 OEM 제형 요구사항을 입력해 주세요...',
        submit: 'B2B 문의 접수하기',
        submitting: '문의 내용 정리 중...',
        successTitle: '문의 내용이 준비되었습니다',
        successDesc:
          '감사합니다. 서울 수출 전담팀 전달용 문의 요약이 생성되었습니다. 더욱 빠른 상담을 원하시면 WhatsApp으로 즉시 전송하실 수 있습니다.',
        sendAnother: '새 문의 작성',
        openWhatsAppWithSummary: '요약 내용을 WhatsApp으로 전송',
      },
    },
    footer: {
      tagline:
        '기술적 가치와 명확한 인허가 지원으로 글로벌 시장을 연결하는 대한민국 메디컬 에스테틱 OEM 및 수출 파트너.',
      addressLabel: '서울 본사',
      addressValue: '서울특별시 강남구 선릉로 578, 7층 (Operabio)',
      emailLabel: '이메일',
      phoneLabel: '전화번호',
      terms: '이용약관',
      privacy: '개인정보처리방침',
      copyright: '© 2026 OPERABIO. All Rights Reserved.',
      legalNoticeTitle: '기업 정보 및 법적 고지',
      close: '닫기',
    },
  },

  es: {
    nav: {
      overview: 'Visión General',
      oem: 'Proceso OEM',
      catalog: 'Catálogo',
      regulatory: 'Regulatorio',
      contact: 'Contacto',
      quoteCta: 'Solicitar Cotización',
    },
    hero: {
      badge: 'GANGNAM, SEÚL · ESTÉTICA MÉDICA B2B',
      titleLine1: 'Estética Médica Coreana.',
      titleLine2: 'Diseñada para Mercados Globales.',
      subtitle:
        'Fabricación OEM / marca propia a medida y exportación directa de toxinas botulínicas, rellenos dérmicos, skin boosters, exosomas y soluciones lipolíticas — respaldados por documentación regulatoria para tu país destino.',
      ctaCatalog: 'Explorar Portafolio',
      ctaOem: 'Iniciar Proyecto OEM',
      trustItems: [
        'Red de Manufactura KGMP',
        'Estándares ISO 13485',
        'Dossieres Regulatorios por País',
        'Exportación Global Cold-Chain',
      ],
      sceneCaption: '3D Interactivo · Suspensión Molecular HA y Exosomas',
      debugHint: 'Agrega ?debug=1 para controles Tweakpane en vivo',
    },
    tracks: {
      heading: 'Dos Rutas B2B Especializadas',
      subheading:
        'Ya sea lanzando tu propia marca estética o escalando distribución regional, OperaBio conecta la ingeniería farmacéutica coreana con tu modelo comercial.',
      oemTag: 'RUTA 01 · MANUFACTURA A MEDIDA',
      oemTitle: 'OEM y Marca Propia',
      oemDesc:
        'Co-desarrolla fórmulas inyectables y cosmecéuticas con branding completo, empaque estéril y preparación de dossier para tu mercado objetivo.',
      oemBullets: [
        'Fórmulas de HA, Colágeno, PLA, PCL, PN y Exosomas',
        'Diseño clínico de viales, jeringas prellenadas y estuches',
        'Validación técnica y trazabilidad documental por lote',
      ],
      oemCta: 'Consultar Especificaciones OEM',
      wholesaleTag: 'RUTA 02 · EXPORTACIÓN GLOBAL',
      wholesaleTitle: 'Portafolio de Producto Terminado',
      wholesaleDesc:
        'Suministro mayorista B2B directo de las principales marcas coreanas e internacionales de estética médica con logística controlada.',
      wholesaleBullets: [
        'Toxina Botulínica Tipo A, Rellenos, Skin Boosters y Lipólisis',
        'Envíos internacionales consolidados multimarca',
        'Cumplimiento de exportación y soporte a distribuidores',
      ],
      wholesaleCta: 'Explorar Catálogo',
    },
    modalities: {
      heading: 'Modalidades Terapéuticas y Estéticas',
      subheading:
        'Construido sobre valor técnico, seguridad clínica y consistencia de manufactura coreana en cuatro líneas especializadas.',
      items: [
        {
          id: 'botulinum',
          code: 'MOD-01',
          title: 'Toxinas Botulínicas Tipo A',
          actives: 'Toxina Botulínica Tipo A · 100U / 200U',
          description:
            'Neuromoduladores de alta pureza provenientes de los principales laboratorios biofarmacéuticos de Corea.',
          action: 'Ver Toxinas',
        },
        {
          id: 'fillers',
          code: 'MOD-02',
          title: 'Rellenos Dérmicos',
          actives: 'Ácido Hialurónico Reticulado · PLA · PCL · Colágeno',
          description:
            'Rellenos de ácido hialurónico y bioestimuladores de colágeno diseñados para viscoelasticidad equilibrada y durabilidad clínica.',
          action: 'Ver Rellenos',
        },
        {
          id: 'boosters',
          code: 'MOD-03',
          title: 'Skin Boosters y Exosomas',
          actives: 'PN / PDRN · Exosomas Humanos y Vegetales · Péptidos',
          description:
            'Mesoterapia regenerativa, complejos de polinucleótidos y exosomas de nueva generación para revitalización celular.',
          action: 'Ver Boosters',
        },
        {
          id: 'lipolysis',
          code: 'MOD-04',
          title: 'Lipólisis y Soporte Clínico',
          actives: 'PPC · Desoxicolato · Hialuronidasa',
          description:
            'Soluciones focalizadas para contorno facial y corporal junto con agentes enzimáticos esenciales para clínicas.',
          action: 'Ver Lipólisis',
        },
      ],
    },
    oemPipeline: {
      heading: 'De la Formulación al Registro Sanitario',
      subheading:
        'Una hoja de ruta OEM y de exportación en seis etapas diseñada para reducir fricción regulatoria y acelerar tu lanzamiento internacional.',
      steps: [
        {
          num: '01',
          title: 'Formulación y Brief Técnico',
          subtitle: 'Matriz de Activos y Reología',
          detail:
            'Definimos ingredientes activos (HA, PN, Colágeno, PLA, PCL, Exosomas), concentración, viscosidad y posicionamiento clínico con nuestro equipo I+D.',
          deliverable: 'Ficha Técnica y Lote Muestra',
        },
        {
          num: '02',
          title: 'Producción Farmacéutica',
          subtitle: 'Manufactura KGMP Coreana',
          detail:
            'Fabricación en plantas certificadas de Corea del Sur bajo estricto control de calidad, pruebas de endotoxinas y trazabilidad.',
          deliverable: 'Certificado de Análisis (CoA) y Liberación QC',
        },
        {
          num: '03',
          title: 'Empaque y Marca Propia',
          subtitle: 'Viales, Jeringas y Estuches Multilingües',
          detail:
            'Envases primarios grado médico, sellos de seguridad, prospectos IFU y etiquetado adaptado a la normativa local.',
          deliverable: 'Suite de Empaque Clínico Listo para Imprenta',
        },
        {
          num: '04',
          title: 'Dossier Regulatorio y Exportación',
          subtitle: 'Soporte de Registro en País Destino',
          detail:
            'Preparación de CFS, FSC, certificados ISO/GMP, estudios de estabilidad y despacho internacional con cadena de frío desde Seúl.',
          deliverable: 'Dossier de Exportación y Envío Cold-Chain',
        },
      ],
    },
    regulatory: {
      heading: 'Soporte Regulatorio para Países Destino',
      subheading:
        'Comerciamos con visión: cada envío y proyecto OEM cuenta con documentación estructurada para los requisitos de tu autoridad sanitaria local.',
      regions: [
        { name: 'Latinoamérica', focus: 'Documentación para ANVISA / INVIMA / COFEPRIS', status: 'Exportación Activa' },
        { name: 'Europa y Reino Unido', focus: 'Expediente técnico y soporte CPNP / MDR', status: 'Exportación Activa' },
        { name: 'MENA y CIS', focus: 'Paquetes de registro MOH y legalizaciones', status: 'Exportación Activa' },
        { name: 'Asia-Pacífico', focus: 'Soporte regulatorio ASEAN para estética médica', status: 'Exportación Activa' },
      ],
      pillars: [
        {
          title: 'Documentación Lista',
          desc: 'CoA, MSDS, Certificados de Libre Venta y registros de calidad organizados por línea de producto.',
        },
        {
          title: 'Integridad Cold-Chain',
          desc: 'Empaque térmico validado para toxinas, exosomas e inyectables regenerativos sensibles a la temperatura.',
        },
        {
          title: 'Coordinación Directa en Seúl',
          desc: 'Equipo exportador en Gangnam-gu conectado directamente con laboratorios coreanos y distribuidores.',
        },
      ],
    },
    catalog: {
      heading: 'Portafolio de Productos',
      subheading:
        'Filtra por categoría o marca, revisa presentaciones disponibles y agrega productos a tu Lista de Cotización B2B.',
      searchPlaceholder: 'Buscar marca, activo o variante (ej. REVOLAX, PCL, Botulax)...',
      allCategories: 'Todos',
      categories: {
        botulinum: 'Toxinas Botulínicas',
        fillers: 'Rellenos Dérmicos',
        boosters: 'Skin Boosters y Exosomas',
        lipolysis: 'Lipólisis y Accesorios',
      },
      addToQuote: 'Agregar a Cotización',
      addedToQuote: 'En tu Lista',
      variantsLabel: 'Variantes / Especificaciones',
      photoPending: 'Foto Clínica Lista para Subir',
      emptyState: 'No se encontraron productos con ese filtro. Prueba limpiando la búsqueda.',
    },
    drawer: {
      title: 'Lista de Cotización B2B',
      emptyTitle: 'Tu lista está vacía',
      emptyDesc: 'Selecciona productos del catálogo para solicitar precios mayoristas, MOQ o documentación regulatoria.',
      remove: 'Quitar',
      clearAll: 'Vaciar todo',
      proceedForm: 'Completar Formulario B2B',
      sendWhatsApp: 'Enviar Lista por WhatsApp',
      itemsSelected: 'productos seleccionados',
    },
    contact: {
      heading: 'Inicia una Conversación B2B',
      subheading:
        'Comparte tu país destino, modelo de negocio (OEM o distribución mayorista) y productos de interés. Nuestro equipo en Seúl responde en menos de 24 horas hábiles.',
      directTitle: 'Sede Seúl y Atención Directa',
      responseSla: 'Respuesta en 24 horas hábiles · Atención en Inglés, Coreano y Español',
      whatsappCta: 'Hablar por WhatsApp',
      form: {
        name: 'Nombre Completo',
        company: 'Empresa / Clínica / Distribuidor',
        email: 'Correo Corporativo',
        country: 'País / Región Destino',
        inquiryType: 'Tipo de Operación',
        types: {
          oem: 'OEM / Marca Propia',
          wholesale: 'Distribución Mayorista',
          both: 'Ambos (OEM y Mayorista)',
        },
        selectedProducts: 'Productos Seleccionados del Catálogo',
        message: 'Alcance del Proyecto, Volumen / MOQ o Requisitos Regulatorios',
        messagePlaceholder:
          'Cuéntanos sobre tu mercado objetivo, volumen estimado o necesidades de formulación OEM...',
        submit: 'Enviar Consulta B2B',
        submitting: 'Preparando consulta...',
        successTitle: 'Consulta Lista y Registrada',
        successDesc:
          'Gracias. El resumen de tu solicitud está listo para nuestro equipo en Seúl. También puedes enviarlo ahora mismo por WhatsApp para atención prioritaria.',
        sendAnother: 'Nueva Consulta',
        openWhatsAppWithSummary: 'Enviar Resumen por WhatsApp',
      },
    },
    footer: {
      tagline:
        'Fabricante OEM de estética médica y exportador mayorista global con sede en Corea del Sur, enfocado en valor técnico y soporte regulatorio.',
      addressLabel: 'Sede Seúl',
      addressValue: '7F, 578, Sunleung-ro, Gangnam-gu, Seúl, República de Corea',
      emailLabel: 'Correo',
      phoneLabel: 'Teléfono',
      terms: 'Términos de Uso',
      privacy: 'Política de Privacidad',
      copyright: '© 2026 OPERABIO. Todos los derechos reservados.',
      legalNoticeTitle: 'Aviso Corporativo y Cumplimiento',
      close: 'Cerrar',
    },
  },
};
