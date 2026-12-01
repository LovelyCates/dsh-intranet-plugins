/**
 * The Host's model catalog, as the member form's two pickers need it.
 *
 * One read through the same gateway face a run's model pin is applied through
 * (`session/modelCatalog` — the reply the task board's runner already reads),
 * and one normalization: the browser is handed routes it can pin plus the
 * reasoning levels each route declares, never the raw adapter reply.
 *
 * Absence is a first-class answer. A deployment that serves no catalog, or one
 * whose reply holds no usable route, answers undefined here and the state view
 * then omits the fields entirely: an empty array would read as "no model exists
 * on this machine", which is a different and much worse statement than "this
 * Host publishes no catalog".
 *
 * @module @linxin666/dsh-agents/host/model-catalog
 */
import type { AgentsModelOption } from '../protocol.ts';
import type { MemberRunGateway } from './run-gateway.ts';
/** One qualified model route. */
export interface AgentsModelRoute {
    provider: string;
    model: string;
}
/** What the state view publishes about models: the routes and the levels they declare. */
export interface AgentsModelCatalog {
    /** One row per route, in catalog order, without duplicates. */
    models: readonly AgentsModelOption[];
    /** Every level the offered models declare, first-seen order. */
    efforts: readonly string[];
    /**
     * The route this deployment composes new sessions from, when the catalog
     * states one. Host-internal: the browser never sees it, because the only
     * caller is the Host's own description call.
     */
    defaultRoute?: AgentsModelRoute;
}
/**
 * The route a Host-side model call should use: the catalog's own default, or
 * the first route the catalog offers.
 * @param catalog - the catalog, when this deployment publishes one.
 * @returns the route, or undefined when nothing is offered.
 */
export declare function preferredModelRoute(catalog: AgentsModelCatalog | undefined): AgentsModelRoute | undefined;
/**
 * Normalize a `session/modelCatalog` reply into picker rows.
 *
 * A model published with a `reasoning` block carries the levels it declares —
 * possibly none, which is a statement about that model; a model published
 * without one carries no `efforts` key at all, which is the catalog declining to
 * describe it. The picker must not confuse the two, so neither does this.
 * @param value - the raw catalog reply.
 * @returns the catalog, or undefined when the reply holds no usable route.
 */
export declare function readModelCatalog(value: unknown): AgentsModelCatalog | undefined;
/**
 * The catalog this deployment serves, read through the gateway face a run's
 * model pin is applied through.
 *
 * A deployment that serves no catalog — no gateway, an unmatched namespace, a
 * reply that fails — answers undefined instead of throwing, exactly like the
 * preset list beside it: the panel has to keep rendering either way.
 * @param gateway - the run gateway, whose `modelCatalog` face is optional.
 * @returns the catalog, or undefined when this deployment publishes none.
 */
export declare function listOfferedModelCatalog(gateway: Pick<MemberRunGateway, 'modelCatalog'>): Promise<AgentsModelCatalog | undefined>;
