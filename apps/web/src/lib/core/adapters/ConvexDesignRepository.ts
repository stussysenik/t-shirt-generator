import { Effect, Layer } from "effect";
import { DesignRepository } from "../ports/DesignRepository";
import { RepositoryError } from "../domain/errors";
import type { Design } from "../domain/models";

// In a real SvelteKit app, ConvexHttpClient would be injected here. 
// For this headless layer, we assume we have an executor.
export interface ConvexExecutor {
  mutation: (path: string, args: any) => Promise<any>;
  query: (path: string, args: any) => Promise<any>;
}

export const ConvexDesignRepositoryLive = (client: ConvexExecutor) =>
  Layer.succeed(
    DesignRepository,
    DesignRepository.of({
      save: (design: typeof Design.Type) =>
        Effect.tryPromise({
          try: () => client.mutation("designs:save", { design }),
          catch: (error) => new RepositoryError({ cause: error, message: "Failed to save design to Convex" }),
        }),
      listPublished: () =>
        Effect.tryPromise({
          try: () => client.query("designs:listPublished", {}),
          catch: (error) => new RepositoryError({ cause: error, message: "Failed to fetch published designs" }),
        }),
    })
  );

// For development before Convex is fully linked
export const DummyDesignRepositoryLive = Layer.succeed(
  DesignRepository,
  DesignRepository.of({
    save: (_design) => Effect.succeed(`dummy_id_${Date.now()}`).pipe(Effect.delay("500 millis")),
    listPublished: () => Effect.succeed([]).pipe(Effect.delay("500 millis")),
  })
);
