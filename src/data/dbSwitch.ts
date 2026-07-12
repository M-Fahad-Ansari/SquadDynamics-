export const DB_CONFIG = {
  useFakeDb: true,
};

export const isFakeDb = () => DB_CONFIG.useFakeDb;
export const isRealApi = () => !DB_CONFIG.useFakeDb;
