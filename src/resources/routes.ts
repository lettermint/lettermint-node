import type {
  CreateInboundRuleRequest,
  GetRouteQuery,
  InboundDomainVerificationResponse,
  InboundRuleListResponse,
  InboundRuleMutationResponse,
  ListRoutesQuery,
  ListRoutesResponse,
  MessageResponse,
  RouteData,
  RouteListData,
  RouteMutationResponse,
  StoreRouteData,
  UpdateInboundRuleRequest,
  UpdateRouteData,
} from '../generated/types';
import type { NestedQuery } from '../query';
import type { RequestOptions, Transport } from '../transport';
import { ApiResource } from './base';

/**
 * The inbound rules of an inbound route. Team token.
 *
 * A rule applies one action to messages whose From address matches one of its
 * senders (an email address, or a domain together with its subdomains). The
 * rules are checked in order, and the first matching rule decides:
 *
 * - `allow` skips the spam threshold, but only for senders that pass DMARC, or
 *   aligned DKIM or SPF; otherwise the next rule is checked.
 * - `quarantine` holds the message in quarantine.
 * - `reject` refuses the message during the SMTP transaction with a 550 reply;
 *   it is not stored or billed.
 *
 * Messages that no rule matches follow the route's `inbound_unmatched_action`.
 */
export class InboundRules extends ApiResource {
  /** @internal */
  constructor(transport: Transport) {
    super(transport, 'InboundRules');
  }

  /**
   * Lists the inbound rules of a route, in the order they are checked. The
   * list is not paginated: a route has at most 50 rules.
   */
  list(routeId: string, options?: RequestOptions): Promise<InboundRuleListResponse> {
    return this.request('GET /routes/{routeId}/inbound-rules', {
      label: 'routes.inboundRules.list',
      path: { routeId },
      options,
    });
  }

  /**
   * Adds an inbound rule to a route. `senders` takes email addresses or
   * domains; a route has up to 50 rules and 1,000 senders together.
   * `position` puts the rule at that place, from 1 (checked first); leave it
   * out to add the rule below the other rules. A sender that is already in
   * another rule with the same action throws a `ValidationError` (HTTP 422).
   */
  create(
    routeId: string,
    body: CreateInboundRuleRequest,
    options?: RequestOptions
  ): Promise<InboundRuleMutationResponse> {
    return this.request('POST /routes/{routeId}/inbound-rules', {
      label: 'routes.inboundRules.create',
      path: { routeId },
      body,
      options,
    });
  }

  /**
   * Changes an inbound rule (`PATCH`): send only the fields to change.
   * `senders` replaces the rule's senders; a new `position` moves the other
   * rules to make room. A sender that is already in another rule with the
   * same action throws a `ValidationError` (HTTP 422). The change applies to
   * the next inbound message.
   */
  update(
    routeId: string,
    ruleId: string,
    body: UpdateInboundRuleRequest,
    options?: RequestOptions
  ): Promise<InboundRuleMutationResponse> {
    return this.request('PATCH /routes/{routeId}/inbound-rules/{ruleId}', {
      label: 'routes.inboundRules.update',
      path: { routeId, ruleId },
      body,
      options,
    });
  }

  /** Deletes an inbound rule of a route. The rules below it move up one position. */
  delete(routeId: string, ruleId: string, options?: RequestOptions): Promise<MessageResponse> {
    return this.request('DELETE /routes/{routeId}/inbound-rules/{ruleId}', {
      label: 'routes.inboundRules.delete',
      path: { routeId, ruleId },
      options,
    });
  }
}

/** Routes of a project. Team token. */
export class Routes extends ApiResource {
  /** The inbound rules of an inbound route. */
  public readonly inboundRules: InboundRules;

  /** @internal */
  constructor(transport: Transport) {
    super(transport, 'Routes');
    this.inboundRules = new InboundRules(transport);
  }

  /** Lists the routes of a project, one page at a time. */
  list(
    projectId: string,
    query?: NestedQuery<ListRoutesQuery>,
    options?: RequestOptions
  ): Promise<ListRoutesResponse> {
    return this.request('GET /projects/{projectId}/routes', {
      label: 'routes.list',
      path: { projectId },
      query,
      options,
    });
  }

  /** Iterates over every route of a project, following `next_cursor`. */
  iterate(
    projectId: string,
    query?: NestedQuery<ListRoutesQuery>,
    options?: RequestOptions
  ): AsyncGenerator<RouteListData, void, undefined> {
    return this.paginate('GET /projects/{projectId}/routes', {
      label: 'routes.iterate',
      path: { projectId },
      query,
      options,
    });
  }

  create(
    projectId: string,
    body: StoreRouteData,
    options?: RequestOptions
  ): Promise<RouteMutationResponse> {
    return this.request('POST /projects/{projectId}/routes', {
      label: 'routes.create',
      path: { projectId },
      body,
      options,
    });
  }

  retrieve(
    routeId: string,
    query?: NestedQuery<GetRouteQuery>,
    options?: RequestOptions
  ): Promise<RouteData> {
    return this.request('GET /routes/{routeId}', {
      label: 'routes.retrieve',
      path: { routeId },
      query,
      options,
    });
  }

  update(
    routeId: string,
    body: UpdateRouteData,
    options?: RequestOptions
  ): Promise<RouteMutationResponse> {
    return this.request('PUT /routes/{routeId}', {
      label: 'routes.update',
      path: { routeId },
      body,
      options,
    });
  }

  delete(routeId: string, options?: RequestOptions): Promise<MessageResponse> {
    return this.request('DELETE /routes/{routeId}', {
      label: 'routes.delete',
      path: { routeId },
      options,
    });
  }

  verifyInboundDomain(
    routeId: string,
    options?: RequestOptions
  ): Promise<InboundDomainVerificationResponse> {
    return this.request('POST /routes/{routeId}/verify-inbound-domain', {
      label: 'routes.verifyInboundDomain',
      path: { routeId },
      options,
    });
  }
}
