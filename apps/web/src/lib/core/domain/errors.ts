import { Data } from "effect";

export class RepositoryError extends Data.TaggedError("RepositoryError")<{
  readonly cause: unknown;
  readonly message: string;
}> {}

export class ValidationError extends Data.TaggedError("ValidationError")<{
  readonly cause: unknown;
  readonly message: string;
}> {}
