import { Effect, Context, Layer } from "effect";

export class ConvexClient extends Context.Tag("ConvexClient")<
  ConvexClient,
  {
    mutation: <TArgs, TReturn>(name: string, args: TArgs) => Promise<TReturn>;
    query: <TArgs, TReturn>(name: string, args: TArgs) => Promise<TReturn>;
  }
>() {}

export const saveDesign = (design: any) =>
  Effect.gen(function* () {
    const client = yield* ConvexClient;
    yield* Effect.logInfo(`Saving design...`);
    
    const result = yield* Effect.tryPromise({
      try: () => client.mutation("designs:save", design),
      catch: (e) => new Error(`Failed to save design: ${String(e)}`)
    });
    
    yield* Effect.logInfo("Design saved successfully");
    return result;
  });

export const DummyConvexLive = Layer.succeed(ConvexClient, {
  mutation: async (name, args) => {
    console.log(`Mock mutation: ${name}`, args);
    return { id: "mock_id" } as any;
  },
  query: async (name, args) => {
    console.log(`Mock query: ${name}`, args);
    return [] as any;
  }
});
