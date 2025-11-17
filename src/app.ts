import { writeFile } from "node:fs/promises";
import snapshotDiff from "snapshot-diff";

let client = (await import("./client.client")).client;
let server = (await import("./client.server")).client;

const [clientResponse, serverResponse] = await Promise.all([
  client.getAgent("weather-agent").generate("Hello, how are you?"),
  server.getAgent("weatherAgent").generate("Hello, how are you?"),
]);

const [clientUsage, serverUsage] = await Promise.all([
  clientResponse.usage,
  serverResponse.usage,
]);

const [clientToolCalls, serverToolCalls] = await Promise.all([
  clientResponse.toolCalls,
  serverResponse.toolCalls,
]);

const [clientSteps, serverSteps] = await Promise.all([
  clientResponse.steps,
  serverResponse.steps,
]);

await writeFile(
  "generate-response.patch",
  snapshotDiff(clientResponse, serverResponse)
);
await writeFile("generate-usage.patch", snapshotDiff(clientUsage, serverUsage));
await writeFile(
  "generate-tool-calls.patch",
  snapshotDiff(clientToolCalls, serverToolCalls)
);
await writeFile("generate-steps.patch", snapshotDiff(clientSteps, serverSteps));

const [clientStream, serverStream] = await Promise.all([
  client.getAgent("weather-agent").stream("Hello, how are you?"),
  server.getAgent("weatherAgent").stream("Hello, how are you?"),
]);

const clientStreamChunks: any[] = [];
const serverStreamChunks: any[] = [];
const textDecoder = new TextDecoder();

// for await (const chunk of clientStream.body!) {
//   const text = textDecoder.decode(chunk);
//   clientStreamChunks.push(text);
// }

// remove processDataStream
await clientStream.processDataStream({
  onChunk: (chunk) => {
    clientStreamChunks.push(chunk);
    return Promise.resolve();
  },
});

for await (const chunk of serverStream.fullStream) {
  serverStreamChunks.push(chunk);
}

const [clientStreamUsage, serverStreamUsage] = await Promise.all([
  clientStream.usage,
  serverStream.usage,
]);

const [clientStreamToolCalls, serverStreamToolCalls] = await Promise.all([
  clientStream.toolCalls,
  serverStream.toolCalls,
]);

const [clientStreamSteps, serverStreamSteps] = await Promise.all([
  clientStream.steps,
  serverStream.steps,
]);

await writeFile(
  "stream-response.patch",
  snapshotDiff(clientStream, serverStream)
);
await writeFile(
  "stream-chunks.patch",
  snapshotDiff(clientStreamChunks, serverStreamChunks)
);
await writeFile(
  "stream-usage.patch",
  snapshotDiff(clientStreamUsage, serverStreamUsage)
);
await writeFile(
  "stream-tool-calls.patch",
  snapshotDiff(clientStreamToolCalls, serverStreamToolCalls)
);
await writeFile(
  "stream-steps.patch",
  snapshotDiff(clientStreamSteps, serverStreamSteps)
);

const [clientNetworkStream, serverNetworkStream] = await Promise.all([
  client
    .getAgent("weather-agent-network")
    .network({ messages: "Hello, how are you?" }),
  server.getAgent("weatherAgentNetwork").network("Hello, how are you?", {}),
]);

const clientNetworkStreamChunks: any[] = [];
const serverNetworkStreamChunks: any[] = [];

// for await (const chunk of clientNetworkStream) {
//   const text = textDecoder.decode(chunk);
//   clientNetworkStreamChunks.push(text);
// }

// remove processDataStream
await clientNetworkStream.processDataStream({
  onChunk: (chunk) => {
    clientNetworkStreamChunks.push(chunk);
    return Promise.resolve();
  },
});

for await (const chunk of serverNetworkStream) {
  serverNetworkStreamChunks.push(chunk);
}

const [clientNetworkStreamUsage, serverNetworkStreamUsage] = await Promise.all([
  clientNetworkStream.usage,
  serverNetworkStream.usage,
]);

// // not sure if this makes sense for network tool calls
// const [clientNetworkStreamToolCalls, serverNetworkStreamToolCalls] =
//   await Promise.all([
//     clientNetworkStream.toolCalls,
//     serverNetworkStream.toolCalls,
//   ]);

// // not sure if this makes sense for network streams
// const [clientNetworkStreamSteps, serverNetworkStreamSteps] = await Promise.all([
//   clientNetworkStream.steps,
//   serverNetworkStream.steps,
// ]);

await writeFile(
  "stream-network-response.patch",
  snapshotDiff(clientNetworkStream, serverNetworkStream)
);
await writeFile(
  "stream-network-chunks.patch",
  snapshotDiff(clientNetworkStreamChunks, serverNetworkStreamChunks)
);
await writeFile(
  "stream-network-usage.patch",
  snapshotDiff(clientNetworkStreamUsage, serverNetworkStreamUsage)
);
await writeFile(
  "stream-network-tool-calls.patch",
  snapshotDiff(clientNetworkStreamToolCalls, serverNetworkStreamToolCalls)
);
await writeFile(
  "stream-network-steps.patch",
  snapshotDiff(clientNetworkStreamSteps, serverNetworkStreamSteps)
);
