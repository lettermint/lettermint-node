import type {
  ListWebhookDeliveriesQuery,
  ListWebhookDeliveriesResponse,
  ListWebhooksQuery,
  ListWebhooksResponse,
  MessageResponse,
  RetryWebhookDeliveryResponse,
  StoreWebhookData,
  TestWebhookData,
  TestWebhookResponse,
  UpdateWebhookData,
  WebhookData,
  WebhookDeliveryData,
  WebhookDeliveryListData,
  WebhookListData,
  WebhookMutationResponse,
  WebhookSecretResponse,
} from '../generated/types';
import type { NestedQuery } from '../query';
import type { RequestOptions, Transport } from '../transport';
import { ApiResource } from './base';

/** Whether `value` is a `TestWebhookData` body rather than `RequestOptions`. */
function hasTestWebhookField(value: unknown): boolean {
  return typeof value === 'object' && value !== null && ('event' in value || 'email' in value);
}

/** Delivery attempts of a webhook. Team token. */
export class WebhookDeliveries extends ApiResource {
  /** @internal */
  constructor(transport: Transport) {
    super(transport, 'WebhookDeliveries');
  }

  /** Lists the deliveries of a webhook, one page at a time. */
  list(
    webhookId: string,
    query?: NestedQuery<ListWebhookDeliveriesQuery>,
    options?: RequestOptions
  ): Promise<ListWebhookDeliveriesResponse> {
    return this.request('GET /webhooks/{webhookId}/deliveries', {
      label: 'webhooks.deliveries.list',
      path: { webhookId },
      query,
      options,
    });
  }

  /** Iterates over every delivery of a webhook, following `next_cursor`. */
  iterate(
    webhookId: string,
    query?: NestedQuery<ListWebhookDeliveriesQuery>,
    options?: RequestOptions
  ): AsyncGenerator<WebhookDeliveryListData, void, undefined> {
    return this.paginate('GET /webhooks/{webhookId}/deliveries', {
      label: 'webhooks.deliveries.iterate',
      path: { webhookId },
      query,
      options,
    });
  }

  retrieve(
    webhookId: string,
    deliveryId: string,
    options?: RequestOptions
  ): Promise<WebhookDeliveryData> {
    return this.request('GET /webhooks/{webhookId}/deliveries/{deliveryId}', {
      label: 'webhooks.deliveries.retrieve',
      path: { webhookId, deliveryId },
      options,
    });
  }

  /**
   * Sends the delivery's original payload to the webhook again now. The retry
   * counts as a delivery attempt; if it fails with a retryable error,
   * automatic retries continue.
   */
  retry(
    webhookId: string,
    deliveryId: string,
    options?: RequestOptions
  ): Promise<RetryWebhookDeliveryResponse> {
    return this.request('POST /webhooks/{webhookId}/deliveries/{deliveryId}/retry', {
      label: 'webhooks.deliveries.retry',
      path: { webhookId, deliveryId },
      options,
    });
  }
}

/** Webhook endpoints. Team token. To verify incoming deliveries, use `Webhook`. */
export class Webhooks extends ApiResource {
  /** Delivery attempts of a webhook. */
  public readonly deliveries: WebhookDeliveries;

  /** @internal */
  constructor(transport: Transport) {
    super(transport, 'Webhooks');
    this.deliveries = new WebhookDeliveries(transport);
  }

  /** Lists webhooks, one page at a time. */
  list(
    query?: NestedQuery<ListWebhooksQuery>,
    options?: RequestOptions
  ): Promise<ListWebhooksResponse> {
    return this.request('GET /webhooks', { label: 'webhooks.list', query, options });
  }

  /** Iterates over every webhook, following `next_cursor`. */
  iterate(
    query?: NestedQuery<ListWebhooksQuery>,
    options?: RequestOptions
  ): AsyncGenerator<WebhookListData, void, undefined> {
    return this.paginate('GET /webhooks', { label: 'webhooks.iterate', query, options });
  }

  /** Creates a webhook. The response holds its signing secret once. */
  create(body: StoreWebhookData, options?: RequestOptions): Promise<WebhookSecretResponse> {
    return this.request('POST /webhooks', { label: 'webhooks.create', body, options });
  }

  retrieve(webhookId: string, options?: RequestOptions): Promise<WebhookData> {
    return this.request('GET /webhooks/{webhookId}', {
      label: 'webhooks.retrieve',
      path: { webhookId },
      options,
    });
  }

  update(
    webhookId: string,
    body: UpdateWebhookData,
    options?: RequestOptions
  ): Promise<WebhookMutationResponse> {
    return this.request('PUT /webhooks/{webhookId}', {
      label: 'webhooks.update',
      path: { webhookId },
      body,
      options,
    });
  }

  delete(webhookId: string, options?: RequestOptions): Promise<MessageResponse> {
    return this.request('DELETE /webhooks/{webhookId}', {
      label: 'webhooks.delete',
      path: { webhookId },
      options,
    });
  }

  /**
   * Sends a test delivery to the webhook. Without a body, it sends a
   * `webhook.test` event. Set `event` to one of the webhook's events to send a
   * sample of that event, and `email` to choose the address in it: the
   * recipient of an outbound message event, the sender of an inbound event,
   * or the suppressed address of a suppression event. A sample has the shape
   * of the real event, sample values, `"test": true` and IDs that do not
   * exist. `test(webhookId, options)` still works and sends no body.
   */
  test(webhookId: string, options?: RequestOptions): Promise<TestWebhookResponse>;
  test(
    webhookId: string,
    body?: TestWebhookData,
    options?: RequestOptions
  ): Promise<TestWebhookResponse>;
  test(
    webhookId: string,
    bodyOrOptions?: TestWebhookData | RequestOptions,
    options?: RequestOptions
  ): Promise<TestWebhookResponse> {
    // Before the body was added, the second argument was the options. Read it
    // as options when no third argument follows and it has no body field.
    const legacy = options === undefined && !hasTestWebhookField(bodyOrOptions);
    return this.request('POST /webhooks/{webhookId}/test', {
      label: 'webhooks.test',
      path: { webhookId },
      body: legacy ? undefined : (bodyOrOptions as TestWebhookData | undefined),
      options: legacy ? (bodyOrOptions as RequestOptions | undefined) : options,
    });
  }

  /** Replaces the signing secret. The response holds the new secret once. */
  regenerateSecret(webhookId: string, options?: RequestOptions): Promise<WebhookSecretResponse> {
    return this.request('POST /webhooks/{webhookId}/regenerate-secret', {
      label: 'webhooks.regenerateSecret',
      path: { webhookId },
      options,
    });
  }
}
