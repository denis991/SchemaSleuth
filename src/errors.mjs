export class SchemaSleuthError extends Error {
  constructor(message, code, options = {}) {
    super(message, options);
    this.name = "SchemaSleuthError";
    this.code = code;
  }
}
