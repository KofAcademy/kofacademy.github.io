export interface Messages {
  appTitle: string;
  tagline: string;
  nav: {
    home: string;
    course: string;
    lab: string;
    progress: string;
    notebook: string;
    projects: string;
    credits: string;
    account: string;
    officialKof: string;
  };
  prefs: {
    language: string;
    theme: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    fontSize: string;
  };
  runtime: {
    webMode: string;
    localMode: string;
    guestStorage: string;
    cloudStorage: string;
  };
  home: {
    headline: string;
    subtitle: string;
    startCta: string;
    continueCta: string;
    reviewCta: string;
    openLabCta: string;
    lessonsLabel: string;
    challengesLabel: string;
    projectsLabel: string;
    fundamentalsTitle: string;
    viewAllModules: string;
    nextLessonLabel: string;
    firstStepLabel: string;
  };
  course: {
    title: string;
    subtitle: string;
    progressLabel: string;
    completedSummary: string;
    filterAll: string;
    filterInProgress: string;
    filterCompleted: string;
    searchPlaceholder: string;
    emptySearch: string;
    exerciseTag: string;
  };
  reader: {
    backToCourse: string;
    backToProjects: string;
    backToExercises: string;
    moduleLessons: string;
    focusMode: string;
    exitFocus: string;
    favorite: string;
    favorited: string;
    markComplete: string;
    completed: string;
    jumpToNotes: string;
    loading: string;
    unavailableTitle: string;
    unavailableBody: string;
    retry: string;
    copyCode: string;
    copied: string;
    openInLab: string;
    fullReading: string;
    solutionsHeading: string;
    myNotesTitle: string;
    notesPlaceholder: string;
    notesSaved: string;
    previous: string;
    next: string;
    backHome: string;
    machineTranslationShowPt: string;
    machineTranslationShowLoc: string;
    challengeLabel: string;
    challengeSolvedLabel: string;
    correctFeedback: string;
    wrongFeedback: string;
    completeAndAdvance: string;
    completeAndViewProgress: string;
  };
  projects: {
    title: string;
    subtitle: string;
    projectPrefix: string;
    completed: string;
    openGuide: string;
  };
  account: {
    title: string;
    guestHeadline: string;
    guestBody: string;
    supabasePending: string;
    localMigrationTitle: string;
    localMigrationBody: string;
    runtimeTitle: string;
    runtimeWebDesc: string;
  };
  credits: {
    title: string;
    intro: string;
    courseTitle: string;
    courseBody: string;
    languageTitle: string;
    languageBody: string;
    creatorLabel: string;
    visitKof: string;
  };
  footer: {
    attribution: string;
    license: string;
  };
}
