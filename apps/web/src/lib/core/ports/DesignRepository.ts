import { Effect, Context } from "effect";
import type { Design } from "../domain/models";
import type { RepositoryError } from "../domain/errors";

export class DesignRepository extends Context.Tag("DesignRepository")<
  DesignRepository,
  {
    readonly save: (design: typeof Design.Type) => Effect.Effect<string, RepositoryError>;
    readonly listPublished: () => Effect.Effect<ReadonlyArray<typeof Design.Type>, RepositoryError>;
  }
>() {}
