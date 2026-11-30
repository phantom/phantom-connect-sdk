import { PerpsApi } from "./api";

const SIGNED = { nonce: 1, signature: { r: "0x1", s: "0x2", v: 27 } };

const VALID_RELAY_V2_QUOTE = {
  requestId: "test-request-id",
  authorizeStep: {
    id: "authorize" as const,
    domain: {
      name: "Relay",
      version: "1",
      chainId: 1,
      verifyingContract: "0x0000000000000000000000000000000000000000",
    },
    types: {},
    primaryType: "Authorize",
    message: {},
    postEndpoint: "/swap/v2/spot/authorize",
    postBody: {},
  },
  depositStep: {
    id: "deposit" as const,
    action: {},
    nonce: 1,
    eip712Types: {},
    eip712PrimaryType: "Deposit",
    checkEndpoint: "/swap/v2/spot/get-intents-status",
  },
  details: { amountIn: "100000000", amountOut: "99000000" },
};

describe("PerpsApi", () => {
  it.each([
    [
      "order",
      (api: PerpsApi) => api.postPlaceOrder({ ...SIGNED, action: { type: "order", orders: [], grouping: "na" } }),
    ],
    [
      "cancel",
      (api: PerpsApi) => api.postCancelOrder({ ...SIGNED, action: { type: "cancel", cancels: [{ a: 1, o: 1 }] } }),
    ],
    [
      "updateLeverage",
      (api: PerpsApi) =>
        api.postUpdateLeverage({
          ...SIGNED,
          action: { type: "updateLeverage", asset: 1, isCross: false, leverage: 2 },
        }),
    ],
    [
      "usdClassTransfer",
      (api: PerpsApi) =>
        api.postTransferUsdcSpotPerp({
          ...SIGNED,
          action: {
            type: "usdClassTransfer",
            hyperliquidChain: "Mainnet",
            signatureChainId: "0xa4b1",
            amount: "10",
            toPerp: true,
            nonce: SIGNED.nonce,
          },
        }),
    ],
  ])("preserves Hyperliquid's rejection message for %s", async (_operation, submit) => {
    const message = "Insufficient margin to place order.";
    const post = jest.fn().mockResolvedValue({ status: "err", response: message });
    const api = new PerpsApi({ apiClient: { get: jest.fn(), post } });

    await expect(submit(api)).rejects.toMatchObject({ message });
  });

  it("preserves order statuses in a valid exchange response", async () => {
    const response = {
      status: "ok",
      response: { type: "order", data: { statuses: [{ resting: { oid: 1 } }, { error: "Order rejected." }] } },
    };
    const api = new PerpsApi({ apiClient: { get: jest.fn(), post: jest.fn().mockResolvedValue(response) } });

    await expect(
      api.postPlaceOrder({ ...SIGNED, action: { type: "order", orders: [], grouping: "na" } }),
    ).resolves.toEqual(response);
  });

  it("uses the backend-expected RelayV2 bridge provider casing", async () => {
    const apiClient = {
      get: jest.fn().mockResolvedValue(VALID_RELAY_V2_QUOTE),
      post: jest.fn(),
    };

    const api = new PerpsApi({ apiClient });
    await api.getBridgeInitialize({
      buyToken: "solana:101/address:EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
      takerDestination: "solana:101/address:dest",
      sellAmount: "1000000",
      sourceWallet: "hypercore:mainnet/address:0xabc",
    });

    expect(apiClient.get).toHaveBeenCalledWith("/swap/v2/spot/bridge-initialize", {
      params: expect.objectContaining({
        bridgeProvider: "RelayV2",
      }),
    });
  });
});
