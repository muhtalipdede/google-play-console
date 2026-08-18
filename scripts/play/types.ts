export type DataTypeAnswer = {
  group: string;
  type: string;
  collected: boolean;
  shared: boolean;
  ephemeral: boolean;
  optional: boolean;
  purposes: string[];
  otherDescription?: string;
};

export type PlayConsoleAnswers = {
  developerId: string;
  listingTitle: string;
  packageName: string;
  appId?: string;
  privacyUrl: string;
  contactEmail: string;
  ads: boolean;
  iarcCategory: 'other';
  designedForChildren: boolean;
  ageGroups: Array<'13-15' | '16-17' | '18+'>;
  appealsToChildren: boolean;
  newsApp: boolean;
  covidApp: boolean;
  governmentApp: boolean;
  financialFeatures: boolean;
  medicalDevice: boolean;
  medicalAdvice: boolean;
  dataSafety: {
    collectsOrShares: boolean;
    encryptedInTransit: boolean;
    usersCanRequestDeletion: boolean;
    independentSecurityReview: boolean;
    types: DataTypeAnswer[];
  };
};
