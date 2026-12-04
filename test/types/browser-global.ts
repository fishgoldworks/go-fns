/// <reference types="go-fns" />

const browserPipelineResult: number = goFunctions.pipe((value: number) => value + 1)(1);

// @ts-expect-error The old browser namespace is absent.
Functions.pipe((value: number) => value + 1)(1);
