import type { Logger } from "../types/index.js";

export const defaultLogger: Logger = {
  info(message: string) {
    console.log(message);
  },
  warn(message: string) {
    console.warn(message);
  },
  error(message: string) {
    console.error(message);
  }
};

export const createLogger = (sink?: Partial<Logger>): Logger => {
  return {
    info: sink?.info ?? defaultLogger.info,
    warn: sink?.warn ?? defaultLogger.warn,
    error: sink?.error ?? defaultLogger.error
  };
};
