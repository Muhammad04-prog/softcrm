export type LanguageType = 'en' | 'ru' | 'tg';

export interface TranslationSchema {
  common: {
    brandName: string;
    noRecords: string;
    actions: string;
    amount: string;
    status: string;
    cancel: string;
    save: string;
    add: string;
    edit: string;
    delete: string;
    loading: string;
    all: string;
  };
  sidebar: {
    dashboard: string;
    folders: string;
    contacts: string;
    debts: string;
    addNewDebt: string;
    settings: string;
    logout: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    exportReport: string;
    totalOwed: string;
    totalOwedToYou: string;
    netBalance: string;
    vsLastMonth: string;
    activeDebtsCount: string;
    activeCreditsCount: string;
    debtTrends: string;
    last6Months: string;
    thisYear: string;
    allTime: string;
    credit: string;
    debt: string;
    searchPlaceholder: string;
    recentActivity: string;
    activityLog: string;
    noActivities: string;
    viewAllDebts: string;
    viewAllContacts: string;
    addedText: string;
    receivedText: string;
    settledText: string;
  };
  debts: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterCategory: string;
    filterStatus: string;
    addTransaction: string;
    allFolders: string;
    allStatuses: string;
    paid: string;
    pending: string;
    overdue: string;
    settled: string;
    contact: string;
    description: string;
    dueDate: string;
    dateAdded: string;
    theyOweYou: string;
    youOweThem: string;
    settledTitle: string;
    markAsPaid: string;
    markAsPending: string;
    deleteDebt: string;
    refreshData: string;
  };
  contacts: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    createContact: string;
    createFolder: string;
    contactName: string;
    emailAddress: string;
    categoryFolder: string;
    addContactSubmit: string;
    folderPlaceholder: string;
    addFolderSubmit: string;
    emptyContacts: string;
    personOwesYou: string;
    youOwePerson: string;
    settledBalance: string;
    quickLoan: string;
    outstandingBalance: string;
    howMuch: string;
    isCredit: string;
    isDebit: string;
    quickAdd: string;
    folders: string;
    allPartners: string;
    addContact: string;
    addFolder: string;
  };
  settings: {
    title: string;
    subtitle: string;
    profileInfo: string;
    fullName: string;
    accountTier: string;
    saveChanges: string;
    resetDatabase: string;
    resetDescription: string;
    wipeTrigger: string;
    languageTitle: string;
    themeTitle: string;
    lightMode: string;
    darkMode: string;
    emailAddress: string;
    avatarUrl: string;
    securityTitle: string;
    securitySubtitle: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
    passwordPlaceholder: string;
    updatePassword: string;
    profileSuccess: string;
    passwordSuccess: string;
    passwordsDoNotMatch: string;
    passwordLengthError: string;
    usersDesc: string;
    contactsDesc: string;
    language: string;
    viewProfile: string;
    viewProfileDesc: string;
    socialProfile: string;
    socialProfileDesc: string;
    telegram: string;
    github: string;
    phone: string;
    bio: string;
  };
  modal: {
    title: string;
    subtitle: string;
    contactSelect: string;
    typeSelect: string;
    iPaidText: string;
    theyPaidText: string;
    categorySelect: string;
    notes: string;
    submit: string;
  };
}

export const translations: Record<LanguageType, TranslationSchema> = {
  en: {
    common: {
      brandName: "Softcrm",
      noRecords: "No records found",
      actions: "Actions",
      amount: "Amount",
      status: "Status",
      cancel: "Cancel",
      save: "Save",
      add: "Add",
      edit: "Edit",
      delete: "Delete",
      loading: "Loading...",
      all: "All"
    },
    sidebar: {
      dashboard: "Dashboard",
      folders: "Folders",
      contacts: "Contacts",
      debts: "Debts",
      addNewDebt: "Add New Debt",
      settings: "Settings",
      logout: "Logout"
    },
    dashboard: {
      title: "Dashboard Summary",
      subtitle: "Aggregated financial overview and recent activity ledger.",
      exportReport: "Export Report",
      totalOwed: "Total Owed (Debt)",
      totalOwedToYou: "Total Owed To You (Credit)",
      netBalance: "Net Balance",
      vsLastMonth: "vs last month",
      activeDebtsCount: "Active Debts",
      activeCreditsCount: "Active Credits",
      debtTrends: "Debt Trends",
      last6Months: "Last 6 Months",
      thisYear: "This Year",
      allTime: "All Time",
      credit: "Credit",
      debt: "Debt",
      searchPlaceholder: "Search debts, contacts...",
      recentActivity: "Recent Activity",
      activityLog: "Activity Log",
      noActivities: "No recent activities",
      viewAllDebts: "View All Debts",
      viewAllContacts: "View All Contacts",
      addedText: "added",
      receivedText: "received",
      settledText: "settled"
    },
    debts: {
      title: "Debt Ledger",
      subtitle: "Manage your active loans, borrow lines, and folder logs.",
      searchPlaceholder: "Search by contact name, description...",
      filterCategory: "Filter Category",
      filterStatus: "Filter Status",
      addTransaction: "Add Transaction",
      allFolders: "All Folders",
      allStatuses: "All Statuses",
      paid: "Paid",
      pending: "Pending",
      overdue: "Overdue",
      settled: "Settled",
      contact: "Contact",
      description: "Description",
      dueDate: "Due Date",
      dateAdded: "Date Added",
      theyOweYou: "They Owe You (Credit)",
      youOweThem: "You Owe Them (Debt)",
      settledTitle: "Settled",
      markAsPaid: "Mark as Paid",
      markAsPending: "Mark as Pending",
      deleteDebt: "Delete",
      refreshData: "Refresh Data"
    },
    contacts: {
      title: "Contact Relationships",
      subtitle: "Manage balance coordinates, custom folder categorization, and profile links.",
      searchPlaceholder: "Search contacts...",
      createContact: "Create Contact",
      createFolder: "Create Category Folder",
      contactName: "Contact Name",
      emailAddress: "Email Address",
      categoryFolder: "Category Folder",
      addContactSubmit: "Create Relationship Pointer",
      folderPlaceholder: "e.g., Roommates",
      addFolderSubmit: "Register Category",
      emptyContacts: "No contacts tracked in this category folder yet.",
      personOwesYou: "They Owe You",
      youOwePerson: "You Owe Them",
      settledBalance: "Settled Balance",
      quickLoan: "Quick IoU Transaction",
      outstandingBalance: "Outstanding Balance",
      howMuch: "Amount",
      isCredit: "They borrowed (They owe)",
      isDebit: "You borrowed (You owe)",
      quickAdd: "Post Entry",
      folders: "Folders",
      allPartners: "All Partners",
      addContact: "Add Contact",
      addFolder: "Add Folder"
    },
    settings: {
      title: "Workspace Preferences",
      subtitle: "Manage profile data sync and dynamic interfaces.",
      profileInfo: "Profile Info",
      fullName: "Full Name",
      accountTier: "Account Tier",
      saveChanges: "Save Changes",
      resetDatabase: "Reset Database",
      resetDescription: "Delete all transaction, contacts, and custom folder metrics.",
      wipeTrigger: "Reset Workspace",
      languageTitle: "Language Preferences",
      themeTitle: "Theme Preferences",
      lightMode: "Light Mode",
      darkMode: "Dark Mode",
      emailAddress: "Email Address",
      avatarUrl: "Avatar Image URL",
      securityTitle: "Security Settings",
      securitySubtitle: "Update password and secure access preferences.",
      currentPassword: "Current Password",
      newPassword: "New Password",
      confirmPassword: "Confirm New Password",
      passwordPlaceholder: "Enter password...",
      updatePassword: "Update Password",
      profileSuccess: "Profile summary details successfully changed",
      passwordSuccess: "Your password has been changed successfully",
      passwordsDoNotMatch: "Passwords do not match",
      passwordLengthError: "New password must be at least 6 characters long",
      usersDesc: "User and role management",
      contactsDesc: "View and manage contacts",
      language: "Language",
      viewProfile: "View Profile",
      viewProfileDesc: "View complete profile details",
      socialProfile: "Social Profile",
      socialProfileDesc: "Link telegram, github etc.",
      telegram: "Telegram",
      github: "GitHub",
      phone: "Phone Number",
      bio: "Biography"
    },
    modal: {
      title: "Log Transaction Ledger",
      subtitle: "Post a ledger line with a contact relationship.",
      contactSelect: "Select Contact Name",
      typeSelect: "Who paid / Direction of debt",
      iPaidText: "I paid (They owe me)",
      theyPaidText: "They paid (I owe them)",
      categorySelect: "Category Association",
      notes: "Optional Notes",
      submit: "Submit Transaction"
    }
  },
  ru: {
    common: {
      brandName: "Softcrm",
      noRecords: "Записи не найдены",
      actions: "Действия",
      amount: "Сумма",
      status: "Статус",
      cancel: "Отмена",
      save: "Сохранить",
      add: "Добавить",
      edit: "Редактировать",
      delete: "Удалить",
      loading: "Загрузка...",
      all: "Все"
    },
    sidebar: {
      dashboard: "Панель управления",
      folders: "Папки",
      contacts: "Контакты",
      debts: "Долги",
      addNewDebt: "Добавить долг",
      settings: "Настройки",
      logout: "Выйти"
    },
    dashboard: {
      title: "Сводка панели управления",
      subtitle: "Общий финансовый обзор и книга недавних действий.",
      exportReport: "Экспорт отчета",
      totalOwed: "Вы должны (Долг)",
      totalOwedToYou: "Вам должны (Кредит)",
      netBalance: "Чистый баланс",
      vsLastMonth: "по сравнению с прошлым месяцем",
      activeDebtsCount: "Активные долги",
      activeCreditsCount: "Активные кредиты",
      debtTrends: "Тренды долгов",
      last6Months: "Последние 6 месяцев",
      thisYear: "Этот год",
      allTime: "За все время",
      credit: "Кредит",
      debt: "Долг",
      searchPlaceholder: "Поиск долгов, контактов...",
      recentActivity: "Недавние действия",
      activityLog: "Журнал активности",
      noActivities: "Нет недавней активности",
      viewAllDebts: "Посмотреть все долги",
      viewAllContacts: "Посмотреть все контакты",
      addedText: "добавлено",
      receivedText: "получено",
      settledText: "согласовано"
    },
    debts: {
      title: "Книга долгов",
      subtitle: "Управляйте своими активными кредитами, займами и журналами папок.",
      searchPlaceholder: "Поиск по имени контакта, описанию...",
      filterCategory: "Фильтр категорий",
      filterStatus: "Фильтр статуса",
      addTransaction: "Добавить транзакцию",
      allFolders: "Все папки",
      allStatuses: "Все статусы",
      paid: "Оплачено",
      pending: "В ожидании",
      overdue: "Просрочено",
      settled: "Урегулировано",
      contact: "Контакт",
      description: "Описание",
      dueDate: "Срок оплаты",
      dateAdded: "Дата добавления",
      theyOweYou: "Они вам должны (Кредит)",
      youOweThem: "Вы им должны (Долг)",
      settledTitle: "Урегулировано",
      markAsPaid: "Пометить как оплаченный",
      markAsPending: "Пометить как ожидающий",
      deleteDebt: "Удалить",
      refreshData: "Обновить данные"
    },
    contacts: {
      title: "Отношения контактов",
      subtitle: "Управляйте координатами баланса, категориями папок и профилями.",
      searchPlaceholder: "Поиск контактов...",
      createContact: "Создать контакт",
      createFolder: "Создать папку категорий",
      contactName: "Имя контакта",
      emailAddress: "Электронная почта",
      categoryFolder: "Папка категорий",
      addContactSubmit: "Создать отношение",
      folderPlaceholder: "например, Сожители",
      addFolderSubmit: "Зарегистрировать категорию",
      emptyContacts: "В этой папке категорий пока нет контактов.",
      personOwesYou: "Они вам должны",
      youOwePerson: "Вы им должны",
      settledBalance: "Нулевой баланс",
      quickLoan: "Быстрая транзакция (IOU)",
      outstandingBalance: "Текущий баланс",
      howMuch: "Сумма",
      isCredit: "Они заняли (Они должны)",
      isDebit: "Вы заняли (Вы должны)",
      quickAdd: "Записать",
      folders: "Папки",
      allPartners: "Все партнеры",
      addContact: "Добавить контакт",
      addFolder: "Добавить папку"
    },
    settings: {
      title: "Настройки рабочего пространства",
      subtitle: "Управляйте синхронизацией профиля и интерфейсом.",
      profileInfo: "Информация профиля",
      fullName: "Полное имя",
      accountTier: "Тарифный план",
      saveChanges: "Сохранить изменения",
      resetDatabase: "Сбросить базу данных",
      resetDescription: "Удалить все транзакции, контакты и папки.",
      wipeTrigger: "Сбросить рабочее пространство",
      languageTitle: "Языковые настройки",
      themeTitle: "Тематические настройки",
      lightMode: "Светлая тема",
      darkMode: "Темная тема",
      emailAddress: "Адрес эл. почты",
      avatarUrl: "URL аватара",
      securityTitle: "Настройки безопасности",
      securitySubtitle: "Обновите пароль и параметры безопасного доступа.",
      currentPassword: "Текущий пароль",
      newPassword: "Новый пароль",
      confirmPassword: "Подтвердите новый пароль",
      passwordPlaceholder: "Введите пароль...",
      updatePassword: "Обновить пароль",
      profileSuccess: "Данные профиля успешно изменены",
      passwordSuccess: "Ваш пароль был успешно изменен",
      passwordsDoNotMatch: "Пароли не совпадают",
      passwordLengthError: "Новый пароль должен состоять минимум из 6 символов",
      usersDesc: "Управление пользователями и ролями",
      contactsDesc: "Просмотр и управление контактами",
      language: "Язык",
      viewProfile: "Просмотр профиля",
      viewProfileDesc: "Просмотр полной информации о профиле",
      socialProfile: "Социальный профиль",
      socialProfileDesc: "Привязка telegram, github и др.",
      telegram: "Telegram",
      github: "GitHub",
      phone: "Номер телефона",
      bio: "О себе"
    },
    modal: {
      title: "Записать транзакцию",
      subtitle: "Создать новую запись транзакции для выбранного контакта.",
      contactSelect: "Выбрать контакт",
      typeSelect: "Кто оплатил / Направление долга",
      iPaidText: "Я оплатил (Они должны мне)",
      theyPaidText: "Они оплатили (Я должен им)",
      categorySelect: "Ассоциация категории",
      notes: "Дополнительные примечания",
      submit: "Отправить транзакцию"
    }
  },
  tg: {
    common: {
      brandName: "Softcrm",
      noRecords: "Сабтҳо ёфт нашуданд",
      actions: "Амалҳо",
      amount: "Маблағ",
      status: "Статус",
      cancel: "Инкор",
      save: "Захира кардан",
      add: "Илова кардан",
      edit: "Таҳрир кардан",
      delete: "Нест кардан",
      loading: "Боргирӣ...",
      all: "Ҳама"
    },
    sidebar: {
      dashboard: "Панели идоракунӣ",
      folders: "Папкаҳо",
      contacts: "Тамосҳо",
      debts: "Қарзҳо",
      addNewDebt: "Иловаи қарз",
      settings: "Танзимот",
      logout: "Баромадан"
    },
    dashboard: {
      title: "Хулосаи панели идоракунӣ",
      subtitle: "Баррасии умумии молиявӣ ва дафтари амалҳои охирин.",
      exportReport: "Ихроҷи гузориш",
      totalOwed: "Шумо қарздоред (Қарз)",
      totalOwedToYou: "Ба шумо қарздоранд (Кредит)",
      netBalance: "Тавозуни соф",
      vsLastMonth: "нисбат ба моҳи гузашта",
      activeDebtsCount: "Қарзҳои фаъол",
      activeCreditsCount: "Кредитҳои фаъол",
      debtTrends: "Тамоюлҳои қарз",
      last6Months: "6 моҳи охир",
      thisYear: "Имсол",
      allTime: "Ҳамаи вақт",
      credit: "Кредит",
      debt: "Қарз",
      searchPlaceholder: "Ҷустуҷӯи қарзҳо ва тамосҳо...",
      recentActivity: "Амалҳои охир",
      activityLog: "Рӯзномаи амалҳо",
      noActivities: "Ягон амали охирин нест",
      viewAllDebts: "Дидани ҳамаи қарзҳо",
      viewAllContacts: "Дидани ҳамаи тамосҳо",
      addedText: "илова шуд",
      receivedText: "қабул шуд",
      settledText: "ҳал гардид"
    },
    debts: {
      title: "Дафтари қарз",
      subtitle: "Қарзҳои фаъол, маблағҳои гирифташуда ва папкаҳои сабтҳоро идора кунед.",
      searchPlaceholder: "Ҷустуҷӯ бо номи тамос, тавсиф...",
      filterCategory: "Филтри категория",
      filterStatus: "Филтри статус",
      addTransaction: "Иловаи транзаксия",
      allFolders: "Ҳамаи папкаҳо",
      allStatuses: "Ҳамаи статусҳо",
      paid: "Пардохтшуда",
      pending: "Дар интизорӣ",
      overdue: "Муҳлаташ гузашта",
      settled: "Ҳалшуда",
      contact: "Тамос",
      description: "Тавсиф",
      dueDate: "Муҳлати пардохт",
      dateAdded: "Рӯзи илова",
      theyOweYou: "Онҳо ба шумо қарздоранд (Кредит)",
      youOweThem: "Шумо ба онҳо қарздоред (Қарз)",
      settledTitle: "Ҳалшуда",
      markAsPaid: "Ҳамчун пардохтшуда қайд кунед",
      markAsPending: "Ҳамчун дар интизорӣ қайд кунед",
      deleteDebt: "Нест кардан",
      refreshData: "Навсозии маълумот"
    },
    contacts: {
      title: "Муносибати тамосҳо",
      subtitle: "Тавозуни тамосҳо, категорияҳои папкаҳо ва истинодҳои профилро идора кунед.",
      searchPlaceholder: "Ҷустуҷӯи тамосҳо...",
      createContact: "Сохтани тамос",
      createFolder: "Сохтани папкаи категория",
      contactName: "Номи тамос",
      emailAddress: "Почтаи электронӣ",
      categoryFolder: "Папкаи категория",
      addContactSubmit: "Сохтани робита",
      folderPlaceholder: "масалан, Ҳамхонаҳо",
      addFolderSubmit: "Бақайдгирии категория",
      emptyContacts: "Дар ин категорияи папка ҳоло ягон тамос сабт нашудааст.",
      personOwesYou: "Ба шумо қарздоранд",
      youOwePerson: "Шумо қарздоред",
      settledBalance: "Тавозуни баробар",
      quickLoan: "Транзаксияи зуд (IOU)",
      outstandingBalance: "Тавозуни ҷорӣ",
      howMuch: "Маблағ",
      isCredit: "Онҳо қарз гирифтанд (Бояд диҳанд)",
      isDebit: "Шумо қарз гирифтед (Бояд диҳед)",
      quickAdd: "Сабт кардан",
      folders: "Папкаҳо",
      allPartners: "Ҳамаи шарикон",
      addContact: "Иловаи тамос",
      addFolder: "Иловаи папка"
    },
    settings: {
      title: "Танзимоти мизи корӣ",
      subtitle: "Ҳамоҳангсозии маълумоти профил ва интерфейсҳоро идору кунед.",
      profileInfo: "Маълумоти профил",
      fullName: "Номи пурра",
      accountTier: "Навъи ҳисоб",
      saveChanges: "Захира кардани тағйирот",
      resetDatabase: "Тозакунии базаи маълумот",
      resetDescription: "Ҳамаи транзаксияҳо, тамосҳо ва папкаҳоро нест кунед.",
      wipeTrigger: "Тоза кардани мизи корӣ",
      languageTitle: "Танзимоти забон",
      themeTitle: "Танзимоти мавзӯъ",
      lightMode: "Реҷаи равшан",
      darkMode: "Реҷаи торик",
      emailAddress: "Суроғаи почтаи электронӣ",
      avatarUrl: "URL-и Аватар",
      securityTitle: "Танзимоти амният",
      securitySubtitle: "Калидвожа ва танзимоти амниятиро навсозӣ кунед.",
      currentPassword: "Калидвожаи ҷорӣ",
      newPassword: "Калидвожаи нав",
      confirmPassword: "Калидвожаи навро тасдиқ кунед",
      passwordPlaceholder: "Калидвожаро ворид кунед...",
      updatePassword: "Навсозии калидвожа",
      profileSuccess: "Маълумоти профил бо муваффақият нав карда шуд",
      passwordSuccess: "Калидвожаи шумо бо муваффақият нав карда шуд",
      passwordsDoNotMatch: "Калидвожаҳо мувофиқат намекунанд",
      passwordLengthError: "Калидвожаи нав бояд ҳадди аққал аз 6 аломат иборат бошад",
      usersDesc: "Идоракунии корбарон ва нақшҳо",
      contactsDesc: "Дидан ва идоракунии тамосҳо",
      language: "Забон",
      viewProfile: "Дидани профил",
      viewProfileDesc: "Дидани маълумоти пурраи профил",
      socialProfile: "Шабакаҳои иҷтимоӣ",
      socialProfileDesc: "Пайваст кардани telegram, github ва ғайра",
      telegram: "Telegram",
      github: "GitHub",
      phone: "Рақами телефон",
      bio: "Дар бораи худ"
    },
    modal: {
      title: "Сабти транзаксия",
      subtitle: "Илова кардани сабти нави транзаксия барои робитаи тамос.",
      contactSelect: "Интихоби тамос",
      typeSelect: "Кӣ пардохт кард / Самти қарз",
      iPaidText: "Ман пардохт кардам (Онҳо аз ман қарздор)",
      theyPaidText: "Онҳо пардохт карданд (Ман аз онҳо қарздор)",
      categorySelect: "Категорияи робита",
      notes: "Қайдҳои иловагӣ (ихтиёрӣ)",
      submit: "Сабти транзаксия"
    }
  }
};
