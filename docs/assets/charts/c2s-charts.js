// \0rolldown/runtime.js
var e = Object.defineProperty, t = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, n = (t, n) => {
	let r = Object.setPrototypeOf({}, null);
	for (var i in t) e(r, i, {
		get: t[i],
		enumerable: !0
	});
	return n & 1 || e(r, Symbol.toStringTag, { value: "Module" }), n & 2 ? r : Object.preventExtensions(r);
}, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T, ee, E, D, O, te, ne, re = t((() => {
	r = 1 << 24, i = 1024, a = 2048, o = 4096, s = 8192, c = 16384, l = 32768, u = 1 << 25, d = 65536, f = 1 << 19, p = 1 << 20, m = 1 << 25, h = 1 << 21, g = 1 << 22, _ = 1 << 23, v = 1 << 27, y = 1 << 26, b = Symbol("$state"), x = Symbol("component"), S = Symbol("legacy props"), C = Symbol(""), w = Symbol("attributes"), T = Symbol("class"), ee = Symbol("style"), E = Symbol("text"), D = Symbol("form reset"), O = new class extends Error {
		name = "StaleReactionError";
		message = "The reaction that called `getAbortSignal()` was re-run or destroyed";
	}(), te = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml"), ne = {
		fragment: 11,
		element: 1,
		text: 3,
		comment: 8
	};
})), ie, ae, oe = t((() => {
	ie = {}, ae = Symbol("uninitialized");
})), se = t((() => {})), ce = t((() => {})), le = t((() => {
	se(), ce();
}));
function ue() {
	console.warn("https://svelte.dev/e/derived_inert");
}
function de(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function fe() {
	console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function pe() {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
var me = t((() => {
	le();
}));
// node_modules/svelte/src/internal/client/dom/hydration.js
function he(e) {
	Se = e;
}
function ge(e) {
	if (e === null) throw de(), ie;
	return Ce = e;
}
function _e() {
	return ge(/* @__PURE__ */ ta(Ce));
}
function ve(e) {
	if (Se) {
		if (/* @__PURE__ */ ta(Ce) !== null) throw de(), ie;
		Ce = e;
	}
}
function ye(e = 1) {
	if (Se) {
		for (var t = e, n = Ce; t--;) n = /* @__PURE__ */ ta(n);
		Ce = n;
	}
}
function be(e = !0) {
	for (var t = 0, n = Ce;;) {
		if (fa(n) === 8) {
			var r = Ca(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ ta(n);
		e && ya(n), n = i;
	}
}
function xe(e) {
	if (!e || fa(e) !== 8) throw de(), ie;
	return Ca(e) ?? "";
}
var Se, Ce, we = t((() => {
	re(), oe(), me(), Ga(), Se = !1;
}));
// node_modules/svelte/src/internal/shared/utils.js
function Te(e) {
	return typeof e == "function";
}
function Ee(e) {
	return typeof e?.then == "function";
}
function De(e) {
	for (var t = 0; t < e.length; t++) e[t]();
}
function Oe() {
	var e, t;
	return {
		promise: new Promise((n, r) => {
			e = n, t = r;
		}),
		resolve: e,
		reject: t
	};
}
function ke(e, t, n = !1) {
	return e === void 0 ? n ? t() : t : e;
}
function Ae(e, t) {
	var n = {};
	for (var r in e) t.includes(r) || (n[r] = e[r]);
	for (var i of Object.getOwnPropertySymbols(e)) Object.propertyIsEnumerable.call(e, i) && !t.includes(i) && (n[i] = e[i]);
	return n;
}
var je, Me, Ne, Pe, Fe, Ie, Le, Re, ze, Be, Ve, He, Ue, We = t((() => {
	je = Array.isArray, Me = Array.prototype.indexOf, Ne = Array.prototype.includes, Pe = Array.from, Fe = Object.keys, Ie = Object.defineProperty, Le = Object.getOwnPropertyDescriptor, Re = Object.getOwnPropertyDescriptors, ze = Object.prototype, Be = Array.prototype, Ve = Object.getPrototypeOf, He = Object.isExtensible, Ue = () => {};
}));
// node_modules/svelte/src/internal/client/error-handling.js
function Ge(e) {
	var t = Fi;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	Ke(e, t);
}
function Ke(e, t) {
	if (e === ie) throw e;
	if (!(t !== null && t.f & 16384)) {
		for (; t !== null;) {
			if (t.f & 128 && !(t.f & 33570816)) {
				if (!(t.f & 32768)) throw e;
				try {
					t.b.error(e);
					return;
				} catch (t) {
					e = t;
				}
			}
			t = t.parent;
		}
		throw e;
	}
}
var qe = t((() => {
	le(), oe(), Ga(), re(), We(), Wi();
}));
// node_modules/svelte/src/internal/shared/errors.js
function Je(e) {
	throw Error("https://svelte.dev/e/lifecycle_outside_component");
}
function Ye() {
	throw Error("https://svelte.dev/e/missing_context");
}
var Xe = t((() => {
	le();
}));
// node_modules/svelte/src/internal/client/errors.js
function Ze(e) {
	throw Error("https://svelte.dev/e/custom_renderer_unsupported_operation");
}
function Qe(e, t, n) {
	throw Error("https://svelte.dev/e/each_key_duplicate");
}
function $e(e) {
	throw Error("https://svelte.dev/e/effect_in_teardown");
}
function et() {
	throw Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function tt(e) {
	throw Error("https://svelte.dev/e/effect_orphan");
}
function nt() {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function rt() {
	throw Error("https://svelte.dev/e/hydration_failed");
}
function it(e) {
	throw Error("https://svelte.dev/e/props_invalid_value");
}
function at() {
	throw Error("https://svelte.dev/e/state_descriptors_fixed");
}
function ot() {
	throw Error("https://svelte.dev/e/state_prototype_fixed");
}
function st() {
	throw Error("https://svelte.dev/e/state_unsafe_mutation");
}
function ct() {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
var lt = t((() => {
	le(), Xe();
})), ut = t((() => {}));
// node_modules/svelte/src/internal/shared/context.js
function dt(e, t, n) {
	let r = {};
	return [
		() => (n(r) || Ye(), e(r)),
		(e) => t(r, e),
		() => n(r)
	];
}
function ft(e) {
	let t = e.p;
	for (; t !== null && t.c === null;) t = t.p;
	return t?.c ?? null;
}
function pt(e, t) {
	return e === null && Je(t), e.c ??= new Map(ft(e) || void 0);
}
var mt = t((() => {
	Xe();
}));
// node_modules/svelte/src/internal/client/context.js
function ht(e) {
	St = e;
}
function gt() {
	return dt(_t, vt, yt);
}
function _t(e) {
	return pt(St, "getContext").get(e);
}
function vt(e, t) {
	return pt(St, "setContext").set(e, t), t;
}
function yt(e) {
	return pt(St, "hasContext").has(e);
}
function k(e, t = !1, n) {
	St = {
		p: St,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: Fi,
		l: null
	};
}
function A(e) {
	var t = St, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) ur(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, St = t.p, bt(e);
}
function bt(e = {}) {
	return Ie(e, x, { value: !0 }), e;
}
function xt() {
	return !0;
}
var St, Ct = t((() => {
	le(), lt(), Wi(), Mr(), ut(), re(), We(), mt(), St = null;
}));
// node_modules/svelte/src/internal/client/dom/task.js
function wt() {
	var e = Dt;
	Dt = [], De(e);
}
function Tt(e) {
	if (Dt.length === 0 && !Wn) {
		var t = Dt;
		queueMicrotask(() => {
			t === Dt && wt();
		});
	}
	Dt.push(e);
}
function Et() {
	for (; Dt.length > 0;) wt();
}
var Dt, Ot = t((() => {
	We(), rr(), Dt = [];
}));
// node_modules/svelte/src/internal/client/reactivity/equality.js
function kt(e) {
	return e === this.v;
}
function At(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function jt(e) {
	return !At(e, this.v);
}
// node_modules/svelte/src/internal/shared/clone.js
function Mt(e, t = !1, n = !1) {
	return Nt(e, /* @__PURE__ */ new Map(), "", Pt, null, n);
}
function Nt(e, t, n, r, i = null, a = !1) {
	if (typeof e == "object" && e) {
		var o = t.get(e);
		if (o !== void 0) return o;
		if (e instanceof Map) return new Map(e);
		if (e instanceof Set) return new Set(e);
		if (je(e)) {
			var s = Array(e.length);
			t.set(e, s), i !== null && t.set(i, s);
			for (var c = 0; c < e.length; c += 1) {
				var l = e[c];
				c in e && (s[c] = Nt(l, t, n, r, null, a));
			}
			return s;
		}
		if (Ve(e) === ze) {
			s = {}, t.set(e, s), i !== null && t.set(i, s);
			for (var u of Object.keys(e)) s[u] = Nt(e[u], t, n, r, null, a);
			return s;
		}
		if (e instanceof Date) return e.getTime(), structuredClone(e);
		if (typeof e.toJSON == "function" && !a) return Nt(e.toJSON(), t, n, r, e);
	}
	if (e instanceof EventTarget) return e;
	try {
		return structuredClone(e);
	} catch {
		return e;
	}
}
var Pt, Ft = t((() => {
	le(), We(), Pt = [];
})), It = t((() => {
	We();
})), j, Lt = t((() => {
	we(), j = null;
}));
// node_modules/svelte/src/internal/client/reactivity/async.js
function Rt(e, t, n, r) {
	var i = Fi, a = t.map(xt() ? Zt : en), o = e.filter((e) => !e.settled);
	if (o.length > 0) {
		var s = zt(), c = Vt();
		(o.length === 1 ? o[0].promise : Promise.all(o.map((e) => e.promise))).then(() => {
			if (!(i.f & 16384)) {
				s(o[0].run.get_batch());
				try {
					l();
				} catch (e) {
					Ke(e, i);
				}
				Bt();
			}
		}).finally(c);
	} else l();
	function l() {
		if (!e.some((e) => e.failed)) {
			if (n.length === 0) r(a);
			else {
				var t = n.map((e) => /* @__PURE__ */ Qt(e)), o = null;
				vr(() => {
					for (var e of t) if ($t(e)) {
						F(e);
						return;
					}
					o === null ? o = br(() => {
						try {
							r([...a, ...t]);
						} catch (e) {
							Ke(e, i);
						}
					}) : In.revalidate_branch(o);
				}, d);
			}
		}
	}
}
function zt() {
	var e = Fi, t = Ni, n = St, r = In;
	return function(i = r) {
		Ur(e), Hr(t), ht(n), i !== null && !(e.f & 16384) && Ht(i).activate();
	};
}
function Bt(e = !0) {
	Ut = !1, Ur(null), Hr(null), ht(null), e && In?.deactivate();
}
function Vt() {
	for (var e = Fi, t = e.b, n = Ht(In), r = t; r && !r.is_pending;) r = r.parent;
	return n.increment(e), r?.increment(e, n), t?.update_effect_pending(1), () => {
		Ht(n).decrement(e), r?.decrement(e, n), t?.update_effect_pending(-1);
	};
}
function Ht(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
var Ut, Wt, Gt = t((() => {
	re(), le(), Ct(), Lt(), ut(), qe(), Wi(), rr(), ln(), Mr(), Wt = null;
}));
// node_modules/svelte/src/internal/client/reactivity/status.js
function Kt(e, t) {
	e.f = e.f & Jt | t;
}
function qt(e) {
	e.f & 512 || e.edges === null ? Kt(e, i) : Kt(e, o);
}
var Jt, Yt = t((() => {
	re(), Jt = ~(a | o | i);
})), Xt = t((() => {
	re(), Ft(), Wi();
}));
// node_modules/svelte/src/internal/client/reactivity/deriveds.js
/*#__NO_SIDE_EFFECTS__*/
function Zt(e) {
	var t = 2 | a;
	return Fi !== null && (Fi.f |= f), {
		ctx: St,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: kt,
		f: t,
		fn: e,
		reactions: null,
		rv: 0,
		v: ae,
		wv: 0,
		parent: Fi,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function Qt(e, t, n, r) {
	var i = dn(ae);
	i.f |= g;
	var a = /* @__PURE__ */ new Set(), o = Wt, s = o && In, c = o && [];
	function l(e = !1) {
		var t = c;
		c = e ? null : [], e && (s = null);
		for (let e of t) e();
	}
	return hr(() => {
		var t = Fi, n = Oe();
		try {
			var u = e();
			if (u === ae) return;
			var d = Promise.resolve(u), f = Ui?.signal;
			d.then((e) => {
				f?.aborted || n.resolve(e);
			}, (e) => {
				f?.aborted || e === O && o === null || n.reject(e === O ? cn : e);
			}).finally(Bt);
		} catch (e) {
			n.reject(e);
		}
		var p = In, m = Vt();
		p.async_deriveds.get(t)?.reject(cn), a.add(n), p.async_deriveds.set(t, n);
		let h = (e, u = void 0) => {
			if (c !== null && u !== cn && (s ??= p, Ht(p) !== Ht(s))) c.push(() => {
				var r = !!(t.f & 16384) || (p.linked ? p.async_deriveds.get(t) !== n : !Ht(p).linked);
				h(e, r ? cn : u);
			});
			else {
				if (m(), a.delete(n), u) {
					if (c !== null && s !== null && (a.size > 0 || u === cn) && Ht(s) === Ht(p) && Ht(p).async_deriveds.get(t) === n) {
						s = null, l();
						return;
					}
					if (u === cn) return;
				}
				var d = i.equals(e) && !u && !(i.f & 8388608);
				Ht(p).capture(i, u ?? e, d, !!u), o !== null && (o.switch(p), o.continued.push(() => l(!0)), o = null), r?.(u), r = void 0;
			}
		};
		n.promise.then(h, (e) => h(null, e || "unknown"));
	}), cr(() => {
		for (let e of a) e.reject(cn);
	}), i;
}
function $t(e) {
	return (zn?.get(e) ?? e).v === ae;
}
/*#__NO_SIDE_EFFECTS__*/
function M(e) {
	let t = /* @__PURE__ */ Zt(e);
	return Wr(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function en(e) {
	let t = /* @__PURE__ */ Zt(e);
	return t.equals = jt, t;
}
function tn(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) wr(t[n]);
	}
}
function nn(e) {
	var t = Fi, n = e.parent;
	if (!Ai && n !== null && e.v !== ae && n.f & 24576) return ue(), qt(e), e.v;
	Ur(n);
	try {
		return tn(e), ci(e);
	} finally {
		Ur(t);
	}
}
function rn(e) {
	var t = e;
	if (Qr(t)) {
		var n = Vn?.records, r = n?.get(t);
		r !== void 0 && Yr(r.deps, r.dv) ? (n.delete(t), hi(t, r)) : nn(t);
	}
}
function an(e) {
	var t = Bn, n = t.get(e);
	if (n !== void 0) return n;
	var r = Vn, i = zn.get(e), a = i ?? e, o = i === void 0 ? (e.f & y) !== 0 : i.assigned, s = r.get_record(e);
	return o && !Xr((s ?? e).deps, a.wv) ? n = a : s !== void 0 && Yr(s.deps, s.dv) ? n = s : i === void 0 && !o && e.dv !== null && Yr(e.deps, e.dv) ? n = e : (nn(e), n = r.records?.get(e) ?? e), e.f & 512 && t.set(e, n), n;
}
function on(e) {
	if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), oi(t), t.fn !== null && (t.teardown = Ue), bi(t), Sr(t));
}
function sn(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && xi(t);
}
var cn, ln = t((() => {
	le(), re(), Wi(), lt(), me(), Mr(), Sn(), It(), ut(), Ct(), oe(), rr(), Gt(), We(), Yt(), Xt(), cn = Symbol("obsolete");
})), un = t((() => {
	Ft(), re(), Mr(), rr(), ln(), Wi();
}));
// node_modules/svelte/src/internal/client/reactivity/sources.js
function dn(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: kt,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function N(e, t) {
	let n = dn(e, t);
	return Wr(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function fn(e, t = !1, n = !0) {
	let r = dn(e);
	return t || (r.equals = jt), r;
}
function pn(e) {
	Ni !== null && (!Pi || Ni.f & 131072) && xt() && Ni.f & 4325394 && (Ii === null || !Ii.has(e)) && st();
}
function P(e, t, n = !1) {
	return pn(e), mn(e, t, n);
}
function mn(e, t, n = !1) {
	return hn(e, n ? Gi(t) : t, Kn);
}
function hn(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = zn?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = Qn.ensure();
		(e.f & 67110914) == 2050 && nn(e), a.capture(e, t, r, !1, n), xt() && Fi !== null && Fi.f & 1024 && !(Fi.f & 96) && (zi === null ? Gr([e]) : zi.push(e));
	} else Ai && Tn(e);
	return t;
}
function gn() {
	xn = !1, Mn(_n);
}
function _n() {
	for (let e of bn) {
		e.f & 1024 && Kt(e, o);
		let t;
		try {
			t = Qr(e);
		} catch {
			t = !0;
		}
		t && xi(e);
	}
	bn.clear();
}
function vn(e) {
	P(e, e.v + 1);
}
function yn(e) {
	mn(e, e.v + 1);
}
var bn, xn, Sn = t((() => {
	le(), Wi(), re(), lt(), ut(), un(), It(), Ct(), rr(), Ji(), ln(), Yt(), bn = /* @__PURE__ */ new Set(), xn = !1;
}));
// node_modules/svelte/src/internal/client/reactivity/batch.js
function Cn(e) {
	Rn = e;
}
function wn(e) {
	var t = Rn = {
		reverted_values: new Map(Rn?.reverted_values),
		derived_cache: /* @__PURE__ */ new Map(),
		parent: Rn
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function Tn(e) {
	for (var t = Rn; t !== null; t = t.parent) t.reverted_values.delete(e), t.derived_cache.clear();
}
function En(e) {
	var t = Wn, n = Vn === In ? null : Vn;
	Wn = !0;
	try {
		var r;
		for (e && (En(), r = e());;) {
			if (Et(), In === null) return r;
			In.flush();
		}
	} finally {
		Wn = t, Vn = n;
	}
}
function Dn() {
	try {
		nt();
	} catch (e) {
		Ke(e, Hn);
	}
}
function On(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function kn(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !In?.is_skipped(i) && !On(i) && Qr(i)) {
			tr = /* @__PURE__ */ new Set();
			var a = Bi;
			if (xi(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && Er(i), tr?.size > 0) {
				var o = Rn;
				t !== null && wn(t);
				var s = nr;
				nr = new Map(t);
				try {
					for (let e of tr) {
						if (e.f & 24576 || In?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) tr.has(n) && (tr.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || In?.is_skipped(n) || xi(n);
						}
					}
				} finally {
					nr = s, tr?.clear(), Rn = o;
				}
			}
			if (Bi !== a && In !== null && er !== null) for (let e of er) {
				var c = In.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		er?.clear();
	}
	return tr = null, t;
}
function An(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function jn(e, t) {
	e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | _ : e.f & ~_, e.f & 2 && (e.f |= y, qt(e));
}
function Mn(e) {
	var t = zn, n = Bn, r = Vn;
	zn = Bn = Vn = null;
	try {
		e();
	} finally {
		zn = t, Bn = n, Vn = r;
	}
}
function Nn(e, t = !1) {
	if (!(!t && e.f & 32 && e.f & 1024)) {
		Kt(e, i);
		for (var n = e.first; n !== null;) Nn(n, t), n = n.next;
	}
}
var Pn, Fn, In, Ln, Rn, zn, Bn, Vn, Hn, Un, Wn, Gn, Kn, qn, Jn, Yn, Xn, Zn, Qn, $n, er, tr, nr, rr = t((() => {
	re(), ut(), We(), Wi(), lt(), Ot(), le(), qe(), Sn(), Mr(), oe(), Yt(), It(), ln(), Ct(), Gt(), Pn = null, Fn = null, In = null, Ln = null, Rn = null, zn = null, Bn = null, Vn = null, Hn = null, Un = /* @__PURE__ */ new Set(), Wn = !1, Gn = null, Kn = null, qn = 0, Jn = null, Yn = 0, Xn = 1, Zn = null, Qn = class e {
		id = Xn++;
		started = !1;
		linked = !0;
		prev = null;
		next = null;
		async_deriveds = /* @__PURE__ */ new Map();
		current = /* @__PURE__ */ new Map();
		previous = /* @__PURE__ */ new Map();
		records = null;
		folded = [];
		#e = /* @__PURE__ */ new Map();
		#t = /* @__PURE__ */ new Map();
		#n = /* @__PURE__ */ new Map();
		#r = null;
		#i = /* @__PURE__ */ new Map();
		#a = [];
		#o = /* @__PURE__ */ new Set();
		#s = /* @__PURE__ */ new Set();
		is_fork = !1;
		merged = null;
		merge_requests = /* @__PURE__ */ new Set();
		#c = !1;
		constructor() {
			Fn === null ? Pn = Fn = this : (Fn.next = this, this.prev = Fn), Fn = this;
		}
		#l() {
			if (this.is_fork) return !0;
			for (let e of this.#n.keys()) if (this.is_blocked_by(e)) return !0;
			return !1;
		}
		#u(e) {
			return this.#o.has(e) || !!(e.f & 33554432) && !this.#s.has(e);
		}
		is_skipped(e) {
			for (var t = e; t !== null; t = t.parent) if (this.#u(t)) return !0;
			return !1;
		}
		is_blocked_by(e, t = null) {
			for (var n = e; n !== null && n !== t; n = n.parent) if (this.#u(n) || (n.f & 16512) == 128 && n.b.is_pending) return !1;
			return !0;
		}
		skip_effect(e) {
			this.#o.add(e), this.#s.delete(e);
		}
		unskip_effect(e) {
			(this.#o.delete(e) || !this.#s.has(e) && (e.f & 33554432 || this.folded.some((t) => t.#o.has(e)))) && this.revalidate_branch(e), this.#s.add(e);
		}
		unskip_new_effect(e) {
			this.#s.add(e);
		}
		revalidate_branch(e) {
			for (var t = e.first; t !== null; t = t.next) {
				var n = t.f;
				!(n & 24576) && !this.#u(t) && (!(n & 131168) && t.fn !== null && this.schedule(t, o), this.revalidate_branch(t));
			}
		}
		#d() {
			var e = [];
			for (let a of this.#a) if (!(a.f & 16384 || !(a.f & 6144))) {
				for (var t = a, n = !1; t.parent !== null;) {
					t = t.parent;
					var r = t.f;
					if (r & 96) {
						if (!(r & 1024)) {
							n = !0;
							break;
						}
						t.f ^= i;
					}
				}
				n || e.push(t);
			}
			return this.#a = [], e;
		}
		#f() {
			for (var e = this; e !== null;) e = e.#p();
		}
		#p() {
			if (In = Ln = this, Rn?.derived_cache.clear(), this.started = !0, Zn = this.id, this.#i.size > 0) {
				for (let [e, t] of this.#i) this.#C(e, t);
				this.#i.clear();
			}
			this.activate();
			for (var t = Gn = [], n = [], r = [], i = Kn = []; this.#a.length > 0;) {
				qn++ > 1e3 && (this.#E(), Dn());
				for (let e of this.#d()) try {
					this.#h(e, t, n, r);
				} catch (t) {
					throw Nn(e, !0), this.#l() || this.discard(), t;
				}
				if (this.#a.length > 0) {
					for (let e of n) this.#a.push(e);
					for (let e of t) this.#a.push(e);
					n.length = 0, t.length = 0;
				}
			}
			if (In = null, i.length > 0) {
				var a = e.ensure();
				for (let e of i) e.f & 1024 || a.schedule(e, o);
			}
			if (Gn = null, Kn = null, this.merge_requests.size > 0) {
				let e = Array.from(this.merge_requests, Ht).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
				if (this.merge_requests.clear(), e.length > 0) {
					this.#b(n), this.#b(t);
					for (var s = this, c = e.length; c--;) {
						var l = e[c];
						l !== s && (l.#v(s), s = l);
					}
					return s;
				}
			}
			if (this.#l()) {
				this.#b(n), this.#b(t);
				for (let e of this.#o) Nn(e);
				return i.length > 0 ? In : null;
			}
			let u = this.#g();
			if (u) return this.#b(n), this.#b(t), u.#v(this), u;
			for (let e of r) e.is_pending && e.is_ready(this) && e.reveal(t);
			this.#w(!0), this.#S(this.#e);
			var d = $n, f = er;
			try {
				$n = !0, kn(t, kn(n));
			} finally {
				$n = d, er = f;
			}
			this.#r?.resolve();
			var p = In;
			if (this.#n.size === 0 && (this.#a.length === 0 || p !== null) && this.#E(), p !== null && Rn !== null) for (let [e, t] of Rn.reverted_values) p.previous.get(e)?.wv !== t.wv && Rn.reverted_values.delete(e);
			return p;
		}
		#m(e) {
			var t = new Set(e), n = /* @__PURE__ */ new Set();
			for (let e of t) {
				var r = e.reactions;
				if (r !== null) for (let e of r) {
					var i = e.f;
					if (i & 2) i & 1024 && Kt(e, o), t.add(e);
					else {
						var a = e;
						n.has(a) || (n.add(a), !(i & 155648) && !this.is_skipped(a) && this.schedule(a, o));
					}
				}
			}
		}
		#h(e, t, n, r) {
			e.f ^= i;
			for (var a = e.first; a !== null;) {
				var o = a.f, s = !!(o & 96);
				if (!(s && o & 1024 || o & 139264 || this.#u(a)) && a.fn !== null) {
					s ? a.f ^= i : o & 4 ? t.push(a) : Qr(a) && xi(a);
					var c = a.first;
					if (c !== null) {
						a = c;
						continue;
					}
				}
				for (; a !== null;) {
					if ((a.f & 16512) == 128) {
						var l = a.b;
						l.is_pending && l.is_ready(this) && r.push(l);
					}
					var u = a.next;
					if (u !== null) {
						a = u;
						break;
					}
					a = a.parent;
				}
			}
		}
		#g() {
			for (var e = this.prev; e !== null; e = e.prev) if (!e.is_fork && this.#_(e)) return e;
			return null;
		}
		#_(e) {
			for (let t of this.current.keys()) if (e.current.has(t)) return !0;
			return !1;
		}
		#v(e) {
			for (let t of e.merge_requests) this.merge_requests.add(t);
			e.merge_requests.clear();
			for (let [t, n] of e.current) {
				if (!this.previous.has(t)) {
					let n = e.previous.get(t);
					n && this.previous.set(t, n);
				}
				this.current.set(t, n);
			}
			for (let [t, n] of e.async_deriveds) {
				let e = this.async_deriveds.get(t);
				e && e !== n && n.promise.then(e.resolve, e.reject), this.async_deriveds.set(t, n);
			}
			for (let [n, r] of e.records ?? []) if (!(n.f & 16)) {
				var t = this.records?.get(n);
				(this.records ??= /* @__PURE__ */ new Map()).set(n, r), e.records?.delete(n), ti(n, t);
			}
			if (e.async_deriveds.clear(), e.#n.size > 0) {
				for (let [t, n] of e.#n) this.#n.set(t, (this.#n.get(t) ?? 0) + n);
				e.#n.clear();
			}
			if (e.#i.size > 0) {
				for (let [t, n] of e.#i) this.#y(t, n);
				e.#i.clear();
			}
			let n = () => e.discard();
			this.oncommit(n), this.ondiscard(n), e.merged = this, e.#E();
		}
		#y(e, t) {
			(t === 2048 || this.#i.get(e) !== 2048) && this.#i.set(e, t);
		}
		#b(e) {
			for (var t = 0; t < e.length; t += 1) {
				var n = e[t], r = n.f & (a | o);
				r !== 0 && (this.#y(n, n.dv === null ? o : r), Kt(n, i));
			}
		}
		capture(e, t, n, r = !1, i = null) {
			var o = this.previous.get(e), s = An(this, e);
			o === void 0 && (o = s?.previous.get(e), o === void 0 && e.v !== ae && (o = {
				v: e.v,
				wv: e.wv,
				e: (e.f & _) !== 0,
				assigned: (e.f & y) !== 0
			}), o !== void 0 && this.previous.set(e, o)), Ai ? Tn(e) : o !== void 0 && (Rn?.reverted_values.set(e, o), Rn?.derived_cache.clear());
			var c = {
				v: t,
				wv: n ? e.wv : qr(),
				e: r,
				assigned: !!(e.f & 2),
				async: (e.f & g) !== 0
			};
			this.current.set(e, c), $n && (er ??= /* @__PURE__ */ new Set()).add(e), zn?.set(e, c), Bn?.delete(e), !this.is_fork && s !== null && s.previous.set(e, c), !this.is_fork && !n && s === null && jn(e, c), n || (Jn = null, Yn = 0, this.mark(e, a, i), Jn = null, bn.size > 0 && !xn && gn());
		}
		deactivate() {
			In = Ln = zn = Bn = Vn = null;
		}
		flush() {
			var e = wn(this.previous);
			try {
				if (this.#f(), Un.size > 0) for (let e of Un) Un.delete(e), e.linked && !e.#c && e.#f();
			} finally {
				qn = 0, Hn = null, Gn = null, Kn = null, Rn = e.parent, this.deactivate();
			}
		}
		discard() {
			this.#S(this.#t);
			for (let e of this.async_deriveds.values()) e.reject(cn);
			this.#E(), this.#r?.resolve();
		}
		#x() {
			for (let i = Pn; i !== null; i = i.next) if (i !== this) {
				var e = i.id < this.id, t = [];
				for (let [r, a] of this.current) {
					var n = i.current.get(r);
					if (n !== void 0) {
						if (e && a.v !== n.v && !n.async) i.current.set(r, a);
						else continue;
					}
					t.push(r);
				}
				if (i.started && i.current.size !== 0) {
					var r = !0;
					for (let e of i.current.keys()) if (!this.current.has(e)) {
						r = !1;
						break;
					}
					r && e ? i.discard() : t.length > 0 && (i.#m(t), Un.add(i));
				}
			}
			this.current.clear(), this.previous.clear();
		}
		commit_writes() {
			this.#x(), this.linked && this.prev !== null && this.#T();
		}
		increment(e) {
			var t = this.#n.get(e) ?? 0;
			this.#n.set(e, t + 1);
		}
		decrement(e) {
			var t = this.#n.get(e) ?? 0;
			t === 1 ? this.#n.delete(e) : this.#n.set(e, t - 1), this.#c || (this.#c = !0, Tt(() => {
				this.#c = !1, this.linked && this.flush();
			}));
		}
		oncommit(e) {
			this.#e.set(e, nr?.size ? nr : null);
		}
		ondiscard(e) {
			this.#t.set(e, nr?.size ? nr : null);
		}
		#S(e) {
			Di(() => {
				for (let [n, r] of e) if (r === null) n(this);
				else {
					var t = wn();
					for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
					try {
						n(this);
					} finally {
						Rn = t.parent;
					}
				}
			}), e.clear();
		}
		settled() {
			return (this.#r ??= Oe()).promise;
		}
		static ensure() {
			if (In === null) {
				let t = In = new e();
				Ln === null && !Wn && Tt(() => {
					t.started || t.flush();
				});
			}
			return In;
		}
		activate() {
			In = this, Vn = this, Zn !== this.id && (Zn = null), zn = Bn = null;
		}
		get_record(e) {
			for (var t = this.records?.get(e), n = this.folded.length; t === void 0 && n--;) t = this.folded[n].records?.get(e);
			return t;
		}
		mark(e, t, n = null) {
			var r = e.reactions;
			if (r !== null) {
				var i = xt(), s = r.length;
				if (Yn += s, Yn > 1e5 && Jn === null && (Jn = /* @__PURE__ */ new Set()), Jn !== null) {
					if (Jn.has(e)) return;
					Jn.add(e);
				}
				for (var c = 0; c < s; c++) {
					var l = r[c], u = l.f;
					if (i || l !== Fi) {
						var d = (u & a) === 0;
						if (u & 131072) this.is_fork || (d && Kt(l, t), bn.add(l));
						else if (u & 2) {
							d && Kt(l, t);
							var f = l;
							Bn?.delete(f), this.mark(f, o, n);
						} else if (d) {
							var p = l;
							u & 16 && tr !== null && (Kt(p, t), tr.add(p)), n === null ? this.schedule(p, t) : (Kt(p, t), n.push(p));
						}
					}
				}
			}
		}
		schedule(e, t) {
			if (Hn = e, Vn !== null && Vn !== this && e !== Ni) this.#y(e, e.f & 2097152 ? t : o);
			else {
				if (Ln !== this && Ni === null) {
					if (this.prev !== null || this.next !== null || this.is_fork) {
						this.#y(e, o);
						return;
					}
					t = o;
				}
				this.#C(e, t);
			}
		}
		#C(e, t) {
			e.f & 2048 || Kt(e, t), this.#a.push(e);
		}
		#w(e = !1) {
			var t = this.records;
			if (t !== null) {
				this.records = null;
				for (let [r, i] of t) {
					if (!(r.f & 16386)) {
						var n = !!(r.f & 4194304) && ii(i) && !ii(r);
						if (e && !n && (hi(r, i), r.f & 4194304)) for (let e = Pn; e !== null; e = e.next) e !== this && !e.records?.has(r) && e.async_deriveds.get(r)?.reject(cn);
						_i(r);
					}
					ti(r, i);
				}
			}
		}
		#T() {
			var e = this.prev, t = Pn;
			e.next = this.next, this.next === null ? Fn = e : this.next.prev = e, this.prev = null, this.next = t, t.prev = Pn = this, this.id = t.id - 1;
		}
		#E() {
			if (this.linked) {
				var e = this.prev, t = this.next;
				e === null ? Pn = t : e.next = t, t === null ? Fn = e : t.prev = e, this.linked = !1, this.#w();
			}
		}
	}, $n = !1, er = null, tr = null, nr = null;
}));
// node_modules/svelte/src/internal/client/reactivity/effects.js
function ir(e) {
	Fi === null && (Ni === null && tt(e), et()), Ai && $e(e);
}
function ar(e, t) {
	var n = t.last;
	n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function or(e, t) {
	var n = Fi;
	n !== null && n.f & 8192 && (e |= s);
	var r = {
		ctx: St,
		deps: null,
		dv: null,
		edges: null,
		nodes: null,
		f: e | a | 512,
		first: null,
		fn: t,
		last: null,
		next: null,
		parent: n,
		b: n && n.b,
		prev: null,
		teardown: null,
		wv: 0,
		ac: null,
		r: j
	}, i = r;
	if (e & 4) Gn === null ? Qn.ensure().schedule(r, a) : Gn.push(r);
	else if (t !== null) {
		try {
			xi(r);
		} catch (e) {
			throw wr(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= d));
	}
	if (i !== null && (i.parent = n, n !== null && ar(i, n), Ni !== null && Ni.f & 2 && !(e & 64))) {
		var o = Ni;
		(o.effects ??= []).push(i);
	}
	return r;
}
function sr() {
	return Ni !== null && !Pi;
}
function cr(e) {
	let t = or(8, null);
	return Kt(t, i), t.teardown = e, t;
}
function lr(e) {
	ir("$effect");
	var t = Fi.f;
	if (!Ni && t & 32 && St !== null && !St.i) {
		var n = St;
		(n.e ??= []).push(e);
	} else return ur(e);
}
function ur(e) {
	return or(4 | p, e);
}
function dr(e) {
	return ir("$effect.pre"), or(8 | p, e);
}
function fr(e) {
	Qn.ensure();
	let t = or(64 | f, e);
	return () => {
		wr(t);
	};
}
function pr(e) {
	Qn.ensure();
	let t = or(64 | f, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? Dr(t, () => {
			wr(t), n(void 0);
		}) : (wr(t), n(void 0));
	});
}
function mr(e) {
	return or(4, e);
}
function hr(e) {
	return or(g | f, e);
}
function gr(e, t = 0) {
	return or(8 | t, e);
}
function _r(e, t = [], n = [], r = []) {
	Rt(r, t, n, (t) => {
		or(8, () => {
			e(...t.map(F));
		});
	});
}
function vr(e, t = 0) {
	return or(16 | t, e);
}
function yr(e, t = 0) {
	return or(r | t, e);
}
function br(e) {
	return or(32 | f, e);
}
function xr(e) {
	var t = e.teardown;
	if (t !== null) {
		let n = Ai, r = ji, i = Rn, a = Ni;
		Vr(!0), Hr(null);
		try {
			t.call(null);
		} catch (t) {
			Ke(t, e.parent);
		} finally {
			Vr(n, r), Cn(i), Hr(a);
		}
	}
}
function Sr(e, t = !1) {
	var n = e.first;
	for (e.first = e.last = null; n !== null;) {
		oi(n);
		var r = n.next;
		n.f & 64 ? n.parent = null : wr(n, t), n = r;
	}
}
function Cr(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 32 || wr(t), t = n;
	}
}
function wr(e, t = !0) {
	var n = !1;
	try {
		(t || e.f & 262144) && e.nodes !== null && e.nodes.end !== null && (Tr(e.nodes.start, e.nodes.end), n = !0), e.f |= u, Sr(e, t && !n), bi(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		xr(e);
	} finally {}
	e.f ^= u, e.f |= c;
	var i = e.parent;
	i !== null && i.first !== null && Er(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function Tr(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ ta(e);
		ya(e), e = n;
	}
}
function Er(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function Dr(e, t, n = !0) {
	var r = [];
	e.f |= 256, Or(e, r, !0);
	var i = () => {
		n && wr(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = Rn, s = () => {
			if (!--a) {
				var e = Rn;
				try {
					o && (o.derived_cache.clear(), Cn(o)), i();
				} finally {
					o && Cn(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function Or(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= s;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 64)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				Or(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function kr(e) {
	e.f &= -257, Ar(e, !0);
}
function Ar(e, t) {
	if (!(e.f & 256) && e.f & 8192) {
		e.f ^= s, e.f & 1024 || Qn.ensure().schedule(e, o);
		for (var n = e.first; n !== null;) {
			var r = n.next, i = !!(n.f & 65536) || !!(n.f & 32);
			Ar(n, i ? t : !1), n = r;
		}
		var a = e.nodes && e.nodes.t;
		if (a !== null) for (let e of a) (e.is_global || t) && e.in();
	}
}
function jr(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : /* @__PURE__ */ ta(n);
			ga(t, n), n = i;
		}
	} finally {}
}
var Mr = t((() => {
	Wi(), re(), qe(), lt(), le(), We(), Ga(), Ct(), rr(), Gt(), Yt(), Lt(), ut();
})), Nr, Pr = t((() => {
	Sn(), Wi(), Nr = null;
}));
// node_modules/svelte/src/internal/client/dom/elements/misc.js
function Fr(e, t) {
	if (t) {
		let t = document.body;
		e.autofocus = !0, Tt(() => {
			document.activeElement === t && e.focus();
		});
	}
}
function Ir() {
	Lr || (Lr = !0, Pa(document, "reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[D]?.();
		});
	}, { capture: !0 }));
}
var Lr, Rr = t((() => {
	we(), Ga(), Ot(), re(), Lr = !1;
}));
// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function zr(e) {
	var t = Ni, n = Fi;
	Hr(null), Ur(null);
	try {
		return e();
	} finally {
		Hr(t), Ur(n);
	}
}
var Br = t((() => {
	Mr(), Wi(), re(), Rr();
}));
// node_modules/svelte/src/internal/client/runtime.js
function Vr(e, t = Bi) {
	Ai = e, ji = t;
}
function Hr(e) {
	Ni = e;
}
function Ur(e) {
	Fi = e;
}
function Wr(e) {
	Ni !== null && (Ni.f & 2097152 || Ni.f & 2) && (Ii ??= /* @__PURE__ */ new Set()).add(e);
}
function Gr(e) {
	zi = e;
}
function Kr(e) {
	Hi = e;
}
function qr() {
	return ++Bi;
}
function Jr(e) {
	return zn === null ? (rn(e), e.wv) : e.f & 2 ? an(e).wv : (zn.get(e) ?? e).wv;
}
function Yr(e, t) {
	if (e !== null) {
		for (var n = 0; n < t.length; n++) if (Jr(e[n]) !== t[n]) return !1;
	}
	return !0;
}
function Xr(e, t, n = null) {
	if (e !== null) for (var r = 0; r < e.length; r++) {
		var i = e[r];
		if (i.f & 2) {
			var a = i;
			if (zn === null ? rn(i) : a = an(i), a.wv > t) {
				if (a === i ? i.f & 67108864 : !("dv" in a)) return !0;
				if (n === null) n = /* @__PURE__ */ new Set();
				else if (n.has(a)) continue;
				if (Xr(a.deps, t, n)) return !0;
				n.add(a);
			}
		} else if (Jr(i) > t) return !0;
	}
	return !1;
}
function Zr(e) {
	return !!(e.f & 4194320) && Vn?.get_record(e) || e;
}
function Qr(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if (t & 67108864) {
		if (Xr(e.deps, e.wv)) return !0;
	} else if (t & 2048) return !0;
	else {
		var n = Zr(e), r = n.deps, a = n.dv;
		if (a === null) return !0;
		if (zn === null) for (var o = 0, s = a.length; o < s; o++) {
			var c = r[o];
			if (rn(c), c.wv !== a[o]) return !0;
		}
		else if (!Yr(r, a)) return !0;
	}
	return t & 512 && Kt(e, i), !1;
}
function $r(e, t, n = !0) {
	var r = e.reactions;
	if (r !== null && !(Ii !== null && Ii.has(e))) for (var i = 0; i < r.length; i++) {
		var s = r[i];
		s.f & 2 ? $r(s, t, !1) : t === s && In.schedule(s, n ? a : o);
	}
}
function ei(e) {
	e && zr(() => e.abort(O));
}
function ti(e, t, n = !1) {
	if (t?.ac) {
		for (var r = Pn; r !== null; r = r.next) if (r.records?.get(e) === t && (!n || r !== Vn && !ai(In, r))) return;
		ei(t.ac), t.ac = null;
	}
}
function ni(e, t) {
	var n = In, r = !!(t & 2);
	if (!(r && Ai)) {
		var i = n === null || !n.is_fork;
		ti(e, Vn?.records?.get(e), !0), (r ? zn === null || i && ii(e) : i) && ei(e.ac);
		for (var a = Pn; a !== null; a = a.next) ai(n, a) && ti(e, a.records?.get(e), !0);
	}
}
function ri(e) {
	ei(e.ac), e.ac = Ui;
}
function ii({ deps: e, dv: t }) {
	return t === null || t.some((t, n) => e[n].wv !== t);
}
function ai(e, t) {
	return e !== null && !e.is_fork && !t.is_fork && t.id < e.id && (zn === null || t.previous.size === 0 || e.folded.includes(t));
}
function oi(e) {
	if (!(e.f & 0x8000000)) return !1;
	e.f ^= v, ei(e.ac), e.ac = null;
	for (var t = Pn; t !== null; t = t.next) {
		var n = t.records?.get(e);
		n?.ac && (ei(n.ac), n.ac = null);
	}
	return !0;
}
function si(e) {
	return !(e & 4194304) && (e & 32784) != 32784 ? !1 : Vn !== null && Vn === In;
}
function ci(e) {
	let t = In;
	var n = Li, r = Ri, i = zi, a = Ni, o = Ii, s = St, c = Pi, u = Hi, d = e.f;
	Li = null, Ri = 0, zi = null, Ni = d & 96 ? null : e, Ii = null, ht(e.ctx), Pi = !1, Hi = ++Vi;
	var f = Ui;
	Ui = null, d & 0x8000000 && ni(e, d);
	try {
		e.f |= h;
		var p = (0, e.fn)();
		if (e.f |= l, li(e, d, p, !1), xt() && zi !== null && !Pi && (Li !== null || Ri > 0) && !(e.f & 6146)) for (var m = 0; m < zi.length; m++) $r(zi[m], e);
		if (a !== null && a !== e) {
			if (Vi++, a.deps !== null) for (let e = 0; e < r; e += 1) a.deps[e].rv = Vi;
			if (n !== null) for (let e of n) e.rv = Vi;
			zi !== null && (i === null ? i = zi : i.push(...zi));
		}
		return p;
	} catch (t) {
		var g = t;
		try {
			g = Ge(t);
		} finally {
			li(e, d, g, g === t);
		}
		return g;
	} finally {
		var _ = Ui?.signal;
		t !== null && _ !== void 0 && _.addEventListener("abort", () => {
			if (In !== null) {
				let e = Ht(t);
				e !== In && e.linked && !e.is_fork && In.merge_requests.add(e);
			}
		}), e.f ^= h, Li = n, Ri = r, zi = i, Ni = a, Ii = o, ht(s), Pi = c, Hi = u, Ui = f;
	}
}
function li(e, t, n, r) {
	var i = e.deps, a = Ri + (Li === null ? 0 : Li.length), o = e.dv;
	if (e.f & 16384) ei(Ui);
	else if (Ui !== null && !(e.f & 0x8000000) && (ei(Ui), Ui = null), t & 2 && Ai) {
		for (var s = 0, c = 0; c < a; c++) {
			var l = c < Ri ? i[c] : Li[c - Ri];
			s = Math.max(s, Ei(l));
		}
		Mi = {
			v: n,
			wv: s,
			e: r,
			assigned: (t & y) !== 0
		};
	} else if (t & 2 && zn === null && Pn !== null && Pn.next !== null && fi(e, t), Li === null && zn === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
		for (var u = 0; u < a; u++) o[u] = i[u].wv;
		o.length !== a && (o.length = a), t & 2 && ui(e, n, r), (e.ac || Ui) && ri(e);
	} else di(e, t, a, n, r);
}
function ui(e, t, n) {
	var r = e.f & ~y;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = qr(), r = n ? r | _ : r & ~_), e.f = r, qt(e);
}
function di(e, t, n, r, i) {
	var a = si(t);
	if (zn !== null && t & 2) {
		var o = zn.get(e);
		o !== void 0 && o.wv !== e.wv && (a = !0);
	}
	var s = e.deps, c = s;
	(Li !== null || Ri !== s?.length) && (c = Ri === 0 ? Li : s.slice(0, Ri).concat(Li ?? []));
	for (var l = !a && zn === null && e.dv !== null ? e.dv : [], u = 0; u < n; u++) {
		var d = c[u];
		l[u] = pi(d), zn !== null && t & 2 && (l[u] !== d.wv || (d.f & 1026) == 2) && (a = !0);
	}
	l.length !== n && (l.length = n), !a && zn !== null && t & 2 && fi(e, t);
	var f = a || gi(e), p = sr() && !!(e.f & 512), m = e.edges;
	if (f && m !== null) {
		if (Li !== null) {
			e.edges = m = m.slice();
			for (d of Li) Ne.call(m, d) || (m.push(d), p && (d.reactions ??= []).push(e));
		}
	} else {
		if (m === s) {
			if (m !== null) for (u = Ri; u < m.length; u++) yi(e, m[u]);
			if (p && Li !== null) for (d of Li) (d.reactions ??= []).push(e);
		} else {
			var h = new Set(c);
			for (d of m) h.delete(d) || yi(e, d);
			if (p) for (d of h) (d.reactions ??= []).push(e);
		}
		e.edges = c;
	}
	if (a) {
		var g = Vn;
		(g.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
			deps: c,
			dv: l,
			v: r,
			e: i,
			wv: mi(e, g, r, i),
			ac: Ui
		} : {
			deps: c,
			dv: l,
			ac: Ui
		});
	} else e.deps = c, e.dv = l, (e.ac || Ui) && ri(e), t & 2 && (ui(e, r, i), Vn?.records?.delete(e));
}
function fi(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) {
		for (var r, i = e.ac, a = i !== null && In !== null && In.is_fork && !i.signal.aborted, o = Pn; o !== null; o = o.next) o !== Vn && !o.records?.has(e) && (i === null || a || ai(In, o)) && (r ??= {
			deps: e.deps,
			dv: n.slice(),
			v: e.v,
			wv: e.wv,
			e: (t & _) !== 0
		}, (o.records ??= /* @__PURE__ */ new Map()).set(e, r));
		a && r !== void 0 && (r.ac = i, e.ac = null);
	}
}
function pi(e) {
	return zn === null ? e.wv : e.f & 2 ? Bn.get(e)?.wv ?? -1 : (zn.get(e) ?? e).wv;
}
function mi(e, t, n, r) {
	if (!r) {
		var i = t.get_record(e);
		if (i !== void 0 && !i.e && e.equals.call(i, n)) return i.wv;
		if (!(e.f & 8388608) && e.equals(n)) return e.wv;
	}
	return qr();
}
function hi(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | _ : n.f & ~_) & ~y, qt(n);
	}
	ei(e.ac), e.ac = t.ac ?? null, t.ac = null;
}
function gi(e) {
	for (var t = Pn; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function _i(e) {
	var t = e.edges, n = e.deps;
	if (!(t === n || gi(e))) {
		for (var r of t) n !== null && Ne.call(n, r) || yi(e, r);
		e.edges = n;
	}
}
function vi(e, t) {
	var n = e.reactions ??= [];
	Ne.call(n, t) || n.push(t);
}
function yi(e, t) {
	let n = t.reactions;
	if (n !== null) {
		var r = Me.call(n, e);
		if (r !== -1) {
			var i = n.length - 1;
			i === 0 ? n = t.reactions = null : (n[r] = n[i], n.pop());
		}
	}
	if (n === null && t.f & 2 && (Li === null || !Ne.call(Li, t))) {
		var o = t;
		if (o.f & 512 && (o.f ^= 512, Bn?.delete(o)), o.v !== ae && qt(o), oi(o)) {
			Kt(o, a), o.dv = null;
			for (var s = Pn; s !== null; s = s.next) s.records?.delete(o);
			Bn?.delete(o);
		}
		on(o), bi(o);
	}
}
function bi(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) yi(e, t[n]);
}
function xi(e) {
	var t = e.f;
	if (!(t & 16384)) {
		Kt(e, i);
		var n = Fi;
		Fi = e;
		try {
			t & 16777232 ? Cr(e) : Sr(e), xr(e);
			var r = ci(e);
			e.teardown = typeof r == "function" ? r : null, e.wv = Bi;
		} finally {
			Fi = n;
		}
	}
}
async function Si() {
	await Promise.resolve(), En();
}
function F(e) {
	var t = !!(e.f & 2);
	Nr?.add(e);
	var n = null;
	if (Ni !== null && !Pi && !(Fi !== null && Fi.f & 16384) && (Ii === null || !Ii.has(e))) {
		var r = Ni.deps;
		if (Ni.f & 2097152) e.rv < Vi && (e.rv = Vi, Li === null && r !== null && r[Ri] === e ? Ri++ : Li === null ? Li = [e] : Li.push(e));
		else {
			n = Ni;
			var i = Ni.edges;
			i !== null && Ne.call(i, e) || (Ni.edges = i === null ? [e] : [...i, e]), vi(e, Ni);
		}
	}
	if (Ai) {
		var a = Ti(e);
		if (a !== void 0) {
			if (a.e) throw a.v;
			return a.v;
		}
	}
	var o;
	if (t) {
		var s = e, c = !(s.f & 512) && !Pi && Ni !== null && !!(Ni.f & 512), u = (s.f & l) === 0;
		c && (s.f |= 512), zn === null ? rn(s) : o = an(s), c && !u && (sn(s), wi(s));
	} else zn !== null && (o = zn.get(e));
	if (n !== null && Ci(n, e, o === void 0 ? e.wv : o.wv), o !== void 0 && o !== e) {
		if (o.e) throw o.v;
		return o.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function Ci(e, t, n) {
	var r = Zr(e), i = r.deps;
	r.dv === null || i !== null && Ne.call(i, t) || (r.deps = i === null ? [t] : [...i, t], r.dv.push(n));
}
function wi(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) vi(t, e), t.f & 2 && !(t.f & 512) && (sn(t), wi(t));
}
function Ti(e) {
	var t = e.wv > ji ? void 0 : Rn?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (Rn ?? wn()).derived_cache, i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? zn?.get(n), o = a === void 0 ? (n.f & y) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & _) !== 0,
		assigned: (n.f & y) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = Ei(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (nn(n), i = Mi, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function Ei(e) {
	return (Ti(e) ?? zn?.get(e) ?? e).wv;
}
function Di(e) {
	var t = Pi;
	try {
		return Pi = !0, e();
	} finally {
		Pi = t;
	}
}
function Oi(e) {
	if (!(typeof e != "object" || !e || e instanceof EventTarget)) {
		if (b in e) ki(e);
		else if (!Array.isArray(e)) for (let t in e) {
			let n = e[t];
			typeof n == "object" && n && b in n && ki(n);
		}
	}
}
function ki(e, t = /* @__PURE__ */ new Set()) {
	if (typeof e == "object" && e && !(e instanceof EventTarget) && !t.has(e)) {
		t.add(e), e instanceof Date && e.getTime();
		for (let n in e) try {
			ki(e[n], t);
		} catch {}
		let n = Ve(e);
		if (n !== Object.prototype && n !== Array.prototype && n !== Map.prototype && n !== Set.prototype && n !== Date.prototype) {
			let t = Re(n);
			for (let n in t) {
				let r = t[n].get;
				if (r) try {
					r.call(e);
				} catch {}
			}
		}
	}
}
var Ai, ji, Mi, Ni, Pi, Fi, Ii, Li, Ri, zi, Bi, Vi, Hi, Ui, Wi = t((() => {
	le(), We(), Mr(), re(), ln(), ut(), un(), It(), Ct(), rr(), qe(), oe(), Pr(), Br(), Yt(), Gt(), lt(), me(), Lt(), Ai = !1, ji = 0, Mi = {
		v: void 0,
		wv: 0,
		e: !1,
		assigned: !1
	}, Ni = null, Pi = !1, Fi = null, Ii = null, Li = null, Ri = 0, zi = null, Bi = 1, Vi = 0, Hi = Vi, Ui = null;
}));
// node_modules/svelte/src/internal/client/proxy.js
function Gi(e) {
	if (typeof e != "object" || !e || b in e || x in e) return e;
	let t = Ve(e);
	if (t !== ze && t !== Be) return e;
	var n = /* @__PURE__ */ new Map(), r = je(e), i = /* @__PURE__ */ N(0), a = null, o = Hi, s = (e) => {
		if (Hi === o) return e();
		var t = Ni, n = Hi;
		Hr(null), Kr(o);
		var r = e();
		return Hr(t), Kr(n), r;
	};
	return r && n.set("length", /* @__PURE__ */ N(e.length, a)), new Proxy(e, {
		defineProperty(e, t, r) {
			"value" in r && r.configurable !== !1 && r.enumerable !== !1 && r.writable !== !1 || at(), pn(i);
			var o = n.get(t);
			return o === void 0 ? s(() => {
				var e = /* @__PURE__ */ N(r.value, a);
				return n.set(t, e), e;
			}) : mn(o, r.value, !0), !0;
		},
		deleteProperty(e, t) {
			pn(i);
			var r = n.get(t);
			if (r === void 0) {
				if (t in e) {
					let e = s(() => /* @__PURE__ */ N(ae, a));
					n.set(t, e), yn(i);
				}
			} else mn(r, ae), yn(i);
			return !0;
		},
		get(t, r, i) {
			if (r === b) return e;
			var o = n.get(r), c = r in t;
			if (o === void 0 && (!c || Le(t, r)?.writable) && (o = s(() => /* @__PURE__ */ N(Gi(c ? t[r] : ae), a)), n.set(r, o)), o !== void 0) {
				var l = F(o);
				return l === ae ? void 0 : l;
			}
			return Reflect.get(t, r, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var r = Reflect.getOwnPropertyDescriptor(e, t), i = n.get(t);
			if (i !== void 0) {
				var a = F(i);
				if (a === ae) return;
				if (r && "value" in r) r.value = a;
				else return {
					enumerable: !0,
					configurable: !0,
					value: a,
					writable: !0
				};
			}
			return r;
		},
		has(e, t) {
			if (t === b) return !0;
			var r = n.get(t), i = r !== void 0 && r.v !== ae || Reflect.has(e, t);
			return (r !== void 0 || (Fi !== null || Ni !== null) && (!i || Le(e, t)?.writable)) && (r === void 0 && (r = s(() => /* @__PURE__ */ N(i ? Gi(e[t]) : ae, a)), n.set(t, r)), F(r) === ae) ? !1 : i;
		},
		set(e, t, o, c) {
			pn(i);
			var l = n.get(t), u = t in e;
			if (r && t === "length") for (var d = o; d < l.v; d += 1) {
				var f = n.get(d + "");
				f === void 0 ? d in e && (f = s(() => /* @__PURE__ */ N(ae, a)), n.set(d + "", f)) : mn(f, ae);
			}
			if (l === void 0) (!u || Le(e, t)?.writable) && (l = s(() => /* @__PURE__ */ N(void 0, a)), mn(l, Gi(o)), n.set(t, l));
			else {
				u = l.v !== ae;
				var p = s(() => Gi(o));
				mn(l, p);
			}
			var m = Reflect.getOwnPropertyDescriptor(e, t);
			if (m?.set && m.set.call(c, o), !u) {
				if (r && typeof t == "string") {
					var h = n.get("length"), g = Number(t);
					Number.isInteger(g) && g >= h.v && mn(h, g + 1);
				}
				yn(i);
			}
			return !0;
		},
		ownKeys(e) {
			F(i);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = n.get(e);
				return t === void 0 || t.v !== ae;
			});
			for (var [r, a] of n) a.v !== ae && !(r in e) && t.push(r);
			return t;
		},
		setPrototypeOf() {
			ot();
		}
	});
}
function Ki(e) {
	try {
		if (typeof e == "object" && e && b in e) return e[b];
	} catch {}
	return e;
}
function qi(e, t) {
	return Object.is(Ki(e), Ki(t));
}
var Ji = t((() => {
	le(), Wi(), We(), Sn(), re(), oe(), lt(), un(), It();
})), Yi = t((() => {
	Ji();
}));
// node_modules/svelte/src/internal/client/dom/operations.js
function Xi() {
	if (Ba === void 0) {
		Ba = window, Va = document, Ha = /Firefox/.test(navigator.userAgent);
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		Ua = Le(t, "firstChild").get, Wa = Le(t, "nextSibling").get, He(e) && (e[T] = void 0, e[w] = null, e[ee] = void 0, e.__e = void 0), He(n) && (n[E] = void 0);
	}
}
function Zi(e) {
	return j ? j.createText(e) : document.createTextNode(e);
}
function Qi() {
	return j ? j.createText("") : document.createTextNode("");
}
function $i() {
	return j ? j.createComment("") : document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function ea(e) {
	return j ? j.getFirstChild(e) : Ua.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function ta(e) {
	return j ? j.getNextSibling(e) : Wa.call(e);
}
function na(e, t) {
	if (!Se) return /* @__PURE__ */ ea(e);
	var n = /* @__PURE__ */ ea(Ce);
	if (n === null) n = ga(Ce, Qi());
	else if (t && fa(n) !== 3) {
		var r = Qi();
		return _a(n, r), ge(r), r;
	}
	return t && ua(n), ge(n), n;
}
function I(e, t = !1) {
	if (!Se) {
		var n = /* @__PURE__ */ ea(e);
		return da(n) && Ca(n) === "" ? /* @__PURE__ */ ta(n) : n;
	}
	if (t) {
		if (fa(Ce) !== 3) {
			var r = Qi();
			return Ce && _a(Ce, r), ge(r), r;
		}
		ua(Ce);
	}
	return Ce;
}
function ra(e, t = !1) {
	if (!Se) return /* @__PURE__ */ ea(e);
	var n = na(e, t);
	return ve(e), n;
}
function L(e, t = 1, n = !1) {
	let r = Se ? Ce : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ ta(r);
	if (!Se) return r;
	if (n) {
		if (fa(r) !== 3) {
			var a = Qi();
			return r === null ? i && va(i, a) : _a(r, a), ge(a), a;
		}
		ua(r);
	}
	return ge(r), r;
}
function ia(e) {
	if (j) for (var t = j.getFirstChild(e); t !== null;) {
		var n = j.getNextSibling(t);
		j.remove(t), t = n;
	}
	else e.textContent = "";
}
function aa() {
	return nr !== null && (Fi.f & l) !== 0;
}
function oa(e, t, n) {
	return j ? j.createElement(e) : t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function sa() {
	return j ? j.createFragment() : document.createDocumentFragment();
}
function ca(e = "") {
	return j ? j.createComment(e) : document.createComment(e);
}
function la(e, t, n = "") {
	if (j) j.setAttribute(e, t, n);
	else if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function ua(e) {
	if (j || e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && fa(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function da(e) {
	return j ? !!e && fa(e) === 8 : e instanceof Comment;
}
function fa(e) {
	if (e != null) {
		if (j) {
			let t = j.getNodeType(e);
			return ne[t];
		}
		return e.nodeType;
	}
}
function pa(e) {
	return j ? "" : e.nodeName;
}
function ma(e) {
	return j ? j.getLastChild(e) : e.lastChild;
}
function ha(e) {
	return j ? j.getParent(e) : e.parentNode;
}
function ga(e, t) {
	return j ? (j.insert(e, t, null), t) : e.appendChild(t);
}
function _a(e, t) {
	if (j) {
		var n = j.getParent(e);
		j.insert(n, t, e);
	} else e.before(t);
}
function va(e, t) {
	if (j) {
		var n = j.getParent(e), r = j.getNextSibling(e);
		j.insert(n, t, r);
	} else e.after(t);
}
function ya(e) {
	j ? j.remove(e) : e.remove();
}
function ba(e, t) {
	return j ? (j.remove(t), t) : e.removeChild(t);
}
function xa(e, t) {
	j && Ze("textContent"), e.textContent = t;
}
function Sa(e, t) {
	j ? j.setText(e, t) : e.nodeValue = t;
}
function Ca(e) {
	return j ? j.getText(e) : e.nodeValue;
}
function wa(e, t) {
	j ? j.setAttribute(e, "value", t ?? "") : e.value = t ?? "";
}
function Ta(e, t) {
	j ? t ? j.setAttribute(e, "checked", "") : j.removeAttribute(e, "checked") : e.checked = t;
}
function Ea(e, t) {
	if (j) {
		j.setAttribute(e, "defaultValue", t);
		return;
	}
	let n = e.value;
	e.defaultValue = t, e.value = n;
}
function Da(e, t) {
	if (j) {
		t ? j.setAttribute(e, "defaultChecked", "") : j.removeAttribute(e, "defaultChecked");
		return;
	}
	let n = e.checked;
	e.defaultChecked = t, e.checked = n;
}
function Oa(e, t) {
	return j ? j.getAttribute(e, t) : e.getAttribute(t);
}
function ka(e, t) {
	j ? j.removeAttribute(e, t) : e.removeAttribute(t);
}
function Aa(e, t) {
	return j ? j.hasAttribute(e, t) : e.hasAttribute(t);
}
function ja(e, t) {
	j && Ze("innerHTML"), e.innerHTML = t;
}
function Ma(e, t) {
	return j && Ze("cloneNode"), e.cloneNode(t);
}
function Na(e, t) {
	return j && Ze("importNode"), document.importNode(e, t);
}
function Pa(e, t, n, r) {
	j ? j.addEventListener(e, t, n, r) : e.addEventListener(t, n, r);
}
function Fa(e, t, n, r) {
	j ? j.removeEventListener(e, t, n, r) : e.removeEventListener(t, n, r);
}
function Ia(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function La(e, t) {
	e.style.removeProperty(t);
}
function Ra(e, t) {
	j ? j.setAttribute(e, "style", t) : e.style.cssText = t;
}
function za(e, t, n) {
	e.classList.toggle(t, n);
}
var Ba, Va, Ha, Ua, Wa, Ga = t((() => {
	we(), le(), Yi(), We(), Wi(), ut(), re(), rr(), oe(), Lt(), lt();
})), R = t((() => {
	Ga(), Xi();
})), Ka = t((() => {})), z = t((() => {
	Ka(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
})), qa = t((() => {
	we(), lt();
}));
// node_modules/svelte/src/utils.js
function Ja(e) {
	return e.endsWith("capture") && e !== "gotpointercapture" && e !== "lostpointercapture";
}
function Ya(e) {
	return Qa.includes(e);
}
function Xa(e) {
	return e = e.toLowerCase(), eo[e] ?? e;
}
function Za(e) {
	return to.includes(e);
}
var Qa, $a, eo, to, no, ro = t((() => {
	Qa = [
		"beforeinput",
		"click",
		"change",
		"dblclick",
		"contextmenu",
		"focusin",
		"focusout",
		"input",
		"keydown",
		"keyup",
		"mousedown",
		"mousemove",
		"mouseout",
		"mouseover",
		"mouseup",
		"pointerdown",
		"pointermove",
		"pointerout",
		"pointerover",
		"pointerup",
		"touchend",
		"touchmove",
		"touchstart"
	], $a = /* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split("."), eo = {
		formnovalidate: "formNoValidate",
		ismap: "isMap",
		nomodule: "noModule",
		playsinline: "playsInline",
		readonly: "readOnly",
		defaultvalue: "defaultValue",
		defaultchecked: "defaultChecked",
		srcobject: "srcObject",
		novalidate: "noValidate",
		allowfullscreen: "allowFullscreen",
		disablepictureinpicture: "disablePictureInPicture",
		disableremoteplayback: "disableRemotePlayback"
	}, [...$a], to = ["touchstart", "touchmove"], no = [
		"$state",
		"$state.raw",
		"$derived",
		"$derived.by"
	], [...no];
}));
// node_modules/svelte/src/internal/client/dom/elements/events.js
function io(e, t, n, r = {}) {
	var i = j != null;
	function a(...e) {
		if (i) return zr(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || uo.call(t, a), r.capture || a[po] !== t) return zr(() => n?.call(this, a));
	}
	return !i && (e.startsWith("pointer") || e.startsWith("touch") || e === "wheel") ? (a.__removed = !1, Tt(() => {
		a.__removed || Pa(t, e, a, r);
	})) : Pa(t, e, a, r), a;
}
function ao(e, t, n, r = {}) {
	var i = io(t, e, n, r);
	return () => {
		i.__removed = !0, Fa(e, t, i, r);
	};
}
function oo(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = io(e, t, n, a);
	j == null && (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && cr(() => {
		o.__removed = !0, Fa(t, e, o, a);
	});
}
function so(e, t, n) {
	(t[fo] ??= {})[e] = n;
}
function co(e) {
	for (var t = 0; t < e.length; t++) mo.add(e[t]);
	for (var n of ho) n(e);
}
function lo(e) {
	var t = /* @__PURE__ */ new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (!t.has(i)) {
				t.add(i);
				var a = Za(i);
				for (let t of [e, document]) {
					var o = go.get(t);
					o === void 0 && (o = /* @__PURE__ */ new Map(), go.set(t, o));
					var s = o.get(i);
					s === void 0 ? (t.addEventListener(i, uo, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(Pe(mo)), ho.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = go.get(t), a = i.get(r);
			--a == 0 ? (t.removeEventListener(r, uo), i.delete(r), i.size === 0 && go.delete(t)) : i.set(r, a);
		}
		ho.delete(n);
	};
}
function uo(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[po] === t)) {
		n || delete e[po];
		var r = t.ownerDocument, i = e.type, a = e.composedPath?.() || [], o = a[0] || e.target;
		_o = e, vo || (vo = !0, setTimeout(() => {
			vo = !1, _o = null;
		}));
		var s = 0, c = _o === e && e[fo];
		if (c) {
			var l = a.indexOf(c);
			if (l !== -1 && (t === document || t === window)) {
				e[fo] = t;
				return;
			}
			var u = a.indexOf(t);
			if (u === -1) return;
			l <= u && (s = l);
		}
		if (o = a[s] || e.target, o !== t) {
			Ie(e, "currentTarget", {
				configurable: !0,
				get() {
					return o || r;
				}
			});
			var d = Ni, f = Fi;
			Hr(null), Ur(null);
			try {
				for (var p, m = []; o !== null && o !== t;) {
					try {
						var h = o[fo]?.[i];
						h == null || o.disabled && e.target !== o || h.call(o, e);
					} catch (e) {
						p ? m.push(e) : p = e;
					}
					if (e.cancelBubble) {
						n || (e[po] = t);
						break;
					}
					s++, o = s < a.length ? a[s] : null;
				}
				if (p) {
					for (let e of m) queueMicrotask(() => {
						throw e;
					});
					throw p;
				}
			} finally {
				e[fo] = t, delete e.currentTarget, Hr(d), Ur(f);
			}
		}
	}
}
var fo, po, mo, ho, go, _o, vo, yo = t((() => {
	Mr(), We(), ro(), we(), Ot(), Wi(), Br(), Ga(), Lt(), fo = Symbol("events"), po = Symbol("propagation stopped at"), mo = /* @__PURE__ */ new Set(), ho = /* @__PURE__ */ new Set(), go = /* @__PURE__ */ new Map(), _o = null, vo = !1;
}));
// node_modules/svelte/src/internal/client/dom/reconciler.js
function bo(e) {
	return So?.createHTML(e) ?? e;
}
function xo(e) {
	var t = oa("template");
	return ja(t, bo(e.replaceAll("<!>", "<!---->"))), t.content;
}
var So, Co = t((() => {
	Ga(), So = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
}));
// node_modules/svelte/src/internal/client/dom/template.js
function wo(e, t) {
	var n = Fi;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function To(e, t) {
	var n = !!(t & 1), r = !!(t & 2), i, a = !e.startsWith("<!>");
	return () => {
		if (Se) return wo(Ce, null), Ce;
		i === void 0 && (i = xo(a ? e : "<!>" + e), n || (i = /* @__PURE__ */ ea(i)));
		var t = r || Ha ? Na(i, !0) : Ma(i, !0);
		return n ? wo(/* @__PURE__ */ ea(t), ma(t)) : wo(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function Eo(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (Se) return wo(Ce, null), Ce;
		if (!o) {
			var e = /* @__PURE__ */ ea(xo(a));
			if (i) for (o = sa(); /* @__PURE__ */ ea(e);) ga(o, /* @__PURE__ */ ea(e));
			else o = /* @__PURE__ */ ea(e);
		}
		var t = Ma(o, !0);
		return i ? wo(/* @__PURE__ */ ea(t), ma(t)) : wo(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function Do(e, t) {
	return /* @__PURE__ */ Eo(e, t, "svg");
}
function Oo(e = "") {
	if (!Se) {
		var t = Zi(e + "");
		return wo(t, t), t;
	}
	var n = Ce;
	return fa(n) === 3 ? ua(n) : (_a(n, n = Qi()), ge(n)), wo(n, n), n;
}
function B() {
	if (Se) return wo(Ce, null), Ce;
	var e = sa(), t = ca(""), n = $i();
	return ga(e, t), ga(e, n), wo(t, n), e;
}
function V(e, t) {
	if (Se) {
		var n = Fi;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = Ce), _e();
	} else e !== null && _a(e, t);
}
function ko() {
	let e;
	if (Se && Ce && fa(Ce) === 8 && (e = Ca(Ce))?.startsWith("$")) {
		let t = e.substring(1);
		return _e(), t;
	}
	return (globalThis.__svelte ??= {}).uid ??= 1, `c${globalThis.__svelte.uid++}`;
}
var Ao = t((() => {
	re(), oe(), Lt(), Wi(), we(), Ga(), Co();
}));
// node_modules/svelte/src/reactivity/create-subscriber.js
function jo(e) {
	let t = 0, n = dn(0), r;
	return () => {
		sr() && (F(n), gr(() => (t === 0 && (r = Di(() => e(() => vn(n)))), t += 1, () => {
			Tt(() => {
				--t, t === 0 && (r?.(), r = void 0, vn(n));
			});
		})));
	};
}
var Mo = t((() => {
	Wi(), Mr(), Sn(), un(), le(), Ot();
}));
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
function No(e, t, n, r) {
	new Fo(e, t, n, r);
}
var Po, Fo, Io = t((() => {
	re(), oe(), Ct(), qe(), Mr(), Wi(), we(), Ot(), lt(), me(), le(), rr(), Sn(), un(), Mo(), Ga(), Yt(), Lt(), ut(), Po = d | f, Fo = class {
		parent;
		is_pending = !1;
		transform_error;
		#e;
		#t = Se ? Ce : null;
		#n;
		#r;
		#i;
		#a = null;
		#o = null;
		#s = null;
		#c = null;
		#l = 0;
		#u = !1;
		#d = [];
		#f = /* @__PURE__ */ new Map();
		#p = null;
		#m = jo(() => (this.#p = dn(this.#l), () => {
			this.#p = null;
		}));
		constructor(e, t, n, r) {
			this.#e = e, this.#n = t, this.#r = (e) => {
				var t = Fi;
				t.b = this, t.f |= 128, n(e);
			}, this.parent = Fi.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = vr(() => {
				if (Se) {
					let e = xe(this.#t);
					_e();
					let t = e === "[!";
					if (e.startsWith("[?")) {
						let t = JSON.parse(e.slice(2));
						this.#g(t);
					} else t ? this.#y() : this.#h();
				} else this.#b();
			}, Po), Se && (this.#e = Ce);
		}
		#h() {
			try {
				this.#a = br(() => this.#r(this.#e));
			} catch (e) {
				this.error(e);
			}
		}
		#g(e) {
			let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#_(e);
			Tt(r), t && (this.#s = br(() => {
				t(this.#e, () => e, () => n);
			}));
		}
		#_(e) {
			var t = !1, n = !1;
			let r = () => {
				this.#v() || (t ? pe() : (t = !0, n && ct(), this.#s !== null && Dr(this.#s, () => {
					this.#s = null;
				}), this.#x(() => {
					this.#b();
				})));
			};
			return {
				reset: r,
				invoke_onerror: () => {
					if (!this.#v()) try {
						n = !0, this.#n.onerror?.(e, r), n = !1;
					} catch (e) {
						Ke(e, this.#i && this.#i.parent);
					}
				}
			};
		}
		#v() {
			return (this.#i.f & (c | u)) !== 0;
		}
		#y() {
			let e = this.#n.pending;
			e && (this.is_pending = !0, this.#o = br(() => e(this.#e)), Tt(() => {
				if (!this.#v()) try {
					var e = this.#c = sa(), t = $i();
					ga(e, t), this.#a = this.#x(() => {
						try {
							return br(() => this.#r(t));
						} catch (e) {
							try {
								this.error(e);
							} catch (e) {
								Ke(e, this.#i.parent);
							}
							return null;
						}
					}), this.#a !== null && this.#f.size === 0 && (this.is_pending = !1, _a(this.#e, e), this.#c = null, Dr(this.#o, () => {
						this.#o = null;
					}));
				} finally {}
			}));
		}
		#b() {
			try {
				if (this.is_pending = this.has_pending_snippet(), this.#l = 0, this.#a = br(() => {
					this.#r(this.#e);
				}), this.#f.size === 0) this.is_pending = !1;
				else {
					let t = this.#n.pending;
					if (t) {
						var e = this.#c = sa();
						jr(this.#a, e), this.#o = br(() => t(this.#e));
					}
				}
			} catch (e) {
				this.error(e);
			}
		}
		defer_effect(e) {
			this.#d.push(e);
		}
		has_pending_snippet() {
			return !!this.#n.pending;
		}
		#x(e) {
			var t = Fi, n = Ni, r = St;
			Ur(this.#i), Hr(this.#i), ht(this.#i.ctx);
			try {
				return Qn.ensure(), e();
			} finally {
				Ur(t), Hr(n), ht(r);
			}
		}
		is_ready(e) {
			if (e.is_fork && this.#f.size > 0) return !1;
			for (let [t, n] of this.#f) if (!t.is_fork) {
				for (let t of n.keys()) if (e.is_blocked_by(t, this.#a)) return !1;
			}
			return !0;
		}
		reveal(e) {
			this.is_pending = !1;
			for (let t of this.#d) Kt(t, a), e.push(t);
			if (this.#d.length = 0, this.#o && Dr(this.#o, () => {
				this.#o = null;
			}), this.#c) try {
				_a(this.#e, this.#c), this.#c = null;
			} finally {}
		}
		increment(e, t) {
			var n = this.#f.get(t);
			n === void 0 && this.#f.set(t, n = /* @__PURE__ */ new Map());
			var r = n.get(e) ?? 0;
			n.set(e, r + 1);
		}
		decrement(e, t) {
			var n = this.#f.get(t), r = n.get(e);
			r === 1 ? (n.delete(e), n.size === 0 && this.#f.delete(t), Tt(() => {
				this.is_pending && !this.#v() && Qn.ensure().schedule(this.#i, o);
			})) : n.set(e, r - 1);
		}
		update_effect_pending(e) {
			this.#l += e, !this.#p || this.#u || (this.#u = !0, Tt(() => {
				this.#u = !1, this.#p && hn(this.#p, this.#l);
			}));
		}
		get_effect_pending() {
			return this.#m(), F(this.#p);
		}
		error(e) {
			if (e === ie || !this.#n.onerror && !this.#n.failed) throw e;
			In?.is_fork ? (this.#a && In.skip_effect(this.#a), this.#o && In.skip_effect(this.#o), this.#s && In.skip_effect(this.#s), In.oncommit(() => {
				this.#v() || this.#S(e);
			})) : this.#S(e);
		}
		#S(e) {
			this.#a &&= (wr(this.#a), null), this.#o &&= (wr(this.#o), null), this.#s &&= (wr(this.#s), null), Se && (ge(this.#t), ye(), ge(be()));
			let t = this.#n.failed, n = (e) => {
				if (this.#v()) return;
				let { reset: n, invoke_onerror: r } = this.#_(e);
				r(), t && !this.#v() && (this.#s = this.#x(() => {
					try {
						return br(() => {
							var r = Fi;
							r.b = this, r.f |= 128, t(this.#e, () => e, () => n);
						});
					} catch (e) {
						return Ke(e, this.#i.parent), null;
					}
				}));
			};
			Tt(() => {
				if (!this.#v()) {
					var t;
					try {
						t = this.transform_error(e);
					} catch (e) {
						Ke(e, this.#i && this.#i.parent);
						return;
					}
					typeof t == "object" && t && typeof t.then == "function" ? t.then(n, (e) => Ke(e, this.#i && this.#i.parent)) : n(t);
				}
			});
		}
	};
}));
// node_modules/svelte/src/internal/client/render.js
function Lo(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[E] ??= Ca(e)) && (e[E] = n, Sa(e, `${n}`));
}
function Ro(e, t) {
	return Bo(e, t);
}
function zo(e, t) {
	t.intro = t.intro ?? !1;
	let n = t.target, r = Se, i = Ce;
	try {
		for (var a = /* @__PURE__ */ ea(n); a && (fa(a) !== 8 || Ca(a) !== "[");) a = /* @__PURE__ */ ta(a);
		if (!a) throw ie;
		he(!0), ge(a);
		let r = Bo(e, {
			...t,
			anchor: a
		});
		return he(!1), r;
	} catch (r) {
		if (r instanceof Error && r.message.split("\n").some((e) => e.startsWith("https://svelte.dev/e/"))) throw r;
		return r !== ie && console.warn("Failed to hydrate: ", r), t.recover === !1 && rt(), ia(n), he(!1), Ro(e, t);
	} finally {
		he(r), ge(i);
	}
}
function Bo(e, t) {
	return Vo(e, t);
}
function Vo(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = pr(() => {
		var u = n ?? ga(t, $i());
		No(u, { pending: () => {} }, (t) => {
			k({});
			var n = St;
			if (a && (n.c = a), i && (r.$$events = i), Se && wo(t, null), Uo = o, l = e(t, r) || bt(), Uo = !0, Se && (Fi.nodes.end = Ce, Ce === null || fa(Ce) !== 8 || Ca(Ce) !== "]")) throw de(), ie;
			A();
		}, s);
		var d = c ? null : lo(t);
		return () => {
			if (d?.(), u !== n) {
				var e = ha(u);
				e && ba(e, u);
			}
		};
	});
	return Wo.set(l, u), l;
}
function Ho(e, t) {
	let n = Wo.get(e);
	return n ? (Wo.delete(e), n(t)) : Promise.resolve();
}
var Uo, Wo, Go = t((() => {
	le(), Ga(), oe(), Wi(), Ct(), Mr(), we(), yo(), me(), lt(), Ao(), re(), Io(), Lt(), ut(), rr(), Uo = !0, Wo = /* @__PURE__ */ new WeakMap();
})), Ko = t((() => {
	ro(), Xe();
})), qo, Jo = t((() => {
	rr(), Mr(), re(), we(), Ga(), le(), Lt(), ut(), qo = class {
		anchor;
		#e = /* @__PURE__ */ new Map();
		#t = /* @__PURE__ */ new Map();
		#n = /* @__PURE__ */ new Map();
		#r = /* @__PURE__ */ new Set();
		#i = !0;
		#a = null;
		constructor(e, t = !0) {
			this.anchor = e, this.#i = t, this.#a = j;
		}
		#o = (e) => {
			if (this.#e.has(e)) try {
				var t = this.#e.get(e), n = this.#t.get(t);
				if (n) kr(n), this.#r.delete(t);
				else {
					var r = this.#n.get(t);
					r && (kr(r.effect), this.#t.set(t, r.effect), this.#n.delete(t), ya(ma(r.fragment)), _a(this.anchor, r.fragment), n = r.effect, n.f &= ~m);
				}
				this.#s(e);
				for (let [e, r] of this.#t) {
					if (e === t || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var t = sa();
							jr(r, t), ga(t, $i()), this.#n.set(e, {
								effect: r,
								fragment: t
							});
						} else wr(r);
						this.#r.delete(e), this.#t.delete(e);
					};
					this.#i || !n ? (this.#r.add(e), Dr(r, i, !1)) : i();
				}
			} finally {}
		};
		#s = (e) => {
			for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
			let t = Array.from(this.#e.values());
			for (let [e, n] of this.#n) t.includes(e) || (wr(n.effect), this.#n.delete(e));
		};
		ensure(e, t) {
			var n = In, r = aa();
			if (t && !this.#t.has(e) && !this.#n.has(e)) {
				if (r) {
					var i = sa(), a = $i();
					ga(i, a);
					var o = br(() => t(a));
					o.f |= m, n.unskip_new_effect(o), this.#n.set(e, {
						effect: o,
						fragment: i
					});
				} else this.#t.set(e, br(() => t(this.anchor)));
			}
			if (this.#e.set(n, e), r) {
				for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
				for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
				n.oncommit(this.#o), n.ondiscard(this.#s);
			} else Se && (this.anchor = Ce), this.#o(n);
		}
	};
})), Yo = t((() => {
	re(), we(), Ct(), Ga(), We();
})), Xo = t((() => {
	re(), Ga(), Ot(), rr(), Lt();
})), Zo = t((() => {
	Mr(), Ao(), Ga(), yo(), lt(), Lt(), Xo();
}));
// node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function H(e, t, ...n) {
	var r = new qo(e);
	vr(() => {
		let e = t() ?? null;
		r.ensure(e, e && ((t) => e(t, ...n)));
	}, d);
}
var Qo = t((() => {
	re(), Mr(), Ct(), we(), Co(), Ao(), lt(), le(), Ga(), Ko(), Jo(), Yo(), Lt(), Zo(), We();
}));
// node_modules/svelte/src/index-client.js
function $o(e) {
	St === null && Je("onMount"), lr(() => {
		let t = Di(e);
		if (typeof t == "function") return t;
	});
}
var es = t((() => {
	Wi(), We(), Y(), lt(), ut(), Ct(), rr(), qa(), Go(), Qo();
})), ts = t((() => {
	Y(), es(), Mr();
})), ns = t((() => {
	re(), ro(), Wi();
})), rs = t((() => {
	Ga();
})), is = t((() => {
	re(), we(), Mr(), Sn(), Go(), Wi();
})), as = t((() => {
	We(), re(), Ct(), ro();
})), os = t((() => {
	lt(), Ct();
})), ss = t((() => {
	Ft(), Mr(), Wi(), It();
})), cs = t((() => {
	Gt(), Wi(), we(), Ao();
})), ls = t((() => {
	Lt(), lt();
}));
// node_modules/svelte/src/internal/client/dom/blocks/await.js
function us(e, t, n, r, i) {
	Se && _e();
	var a = xt(), o = ae, s = a ? dn(o) : /* @__PURE__ */ fn(o, !1, !1), c = a ? dn(o) : /* @__PURE__ */ fn(o, !1, !1);
	s.f |= g, c.f |= g;
	var l = new qo(e), u = {}, d = /* @__PURE__ */ new Map(), p = (e) => {
		var t = d.get(e);
		t && (u = t), d.delete(e);
	}, m = (e) => {
		d.delete(e);
	}, h = (e, t) => {
		if (d.has(t)) return d.get(t) === e;
		if (e !== u) return !1;
		for (let [e, t] of d) if (!e.is_fork && t !== null) return !1;
		return !0;
	}, _ = (e) => {
		var t = Ht(e);
		return d.has(e) && t.linked ? t : null;
	};
	vr(() => {
		var a = Fi, o = In, f = t(), g = {}, v = o.is_fork && aa();
		if ((v || d.has(o)) && (d.set(o, g), o.oncommit(p), o.ondiscard(m)), !v) {
			for (let e of d.keys()) !e.is_fork && e !== o && d.set(e, null);
			u = g;
		}
		let y = Se && Ee(f) === (Ca(e) === "[!");
		if (y && (ge(be()), he(!1)), Ee(f)) {
			var b = zt(), x = !1;
			let e = (e) => {
				if (!(a.f & 16384 || !h(g, o))) {
					x = !0;
					var t = _(o);
					if (t !== null) {
						var n = In;
						b(t);
						try {
							e((e, n) => t.capture(e, n, e.equals(n)));
						} catch (e) {
							Ke(e, a);
						} finally {
							Bt(!1), t.flush(), n?.linked && n.activate();
						}
					} else {
						b(null), In === o && o.deactivate(), Qn.ensure();
						try {
							e(hn);
						} catch (e) {
							Ke(e, a);
						} finally {
							Bt(!1), Wn || En();
						}
					}
				}
			};
			f.then((t) => {
				e((e) => {
					e(s, t), l.ensure(fs, r && ((e) => r(e, s)));
				});
			}, (t) => {
				e((e) => {
					if (e(c, t), l.ensure(ps, i && ((e) => i(e, c))), !i) throw t;
				});
			}), Se ? l.ensure(ds, n) : Tt(() => {
				x || e(() => {
					l.ensure(ds, n);
				});
			});
		} else _(o) === o ? o.capture(s, f, s.equals(f)) : hn(s, f), l.ensure(fs, r && ((e) => r(e, s)));
		y && he(!0);
	}, f);
}
var ds, fs, ps, ms = t((() => {
	We(), Mr(), Sn(), we(), Ot(), Ga(), oe(), re(), Ct(), rr(), Jo(), Gt(), le(), Wi(), qe(), ds = 0, fs = 1, ps = 2;
}));
// node_modules/svelte/src/internal/client/dom/blocks/if.js
function U(e, t, n = !1) {
	var r;
	Se && (r = Ce, _e());
	var i = new qo(e), a = n ? d : 0;
	function o(e, t) {
		if (Se) {
			var n = xe(r);
			if (e !== parseInt(n.substring(1))) {
				var a = be();
				ge(a), i.anchor = a, he(!1), i.ensure(e, t), he(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	vr(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, o(n, t);
		}), e || o(-1, null);
	}, a);
}
var hs = t((() => {
	re(), we(), Mr(), Jo();
}));
// node_modules/svelte/src/internal/client/dom/blocks/key.js
function gs(e, t, n) {
	Se && _e();
	var r = new qo(e), i = !xt();
	vr(() => {
		var e = t();
		e !== e && (e = _s), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
var _s, vs = t((() => {
	Ct(), Mr(), we(), Jo(), _s = Symbol("NaN");
}));
// node_modules/clsx/dist/clsx.mjs
function ys(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = ys(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function W() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = ys(e)) && (r && (r += " "), r += t);
	return r;
}
var bs = t((() => {}));
// node_modules/svelte/src/internal/shared/attributes.js
function xs(e) {
	return typeof e == "object" ? W(e) : e ?? "";
}
function Ss(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) {
		for (var i of Object.keys(n)) if (n[i]) r = r ? r + " " + i : i;
		else if (r.length) for (var a = i.length, o = 0; (o = r.indexOf(i, o)) >= 0;) {
			var s = o + a;
			(o === 0 || Es.includes(r[o - 1])) && (s === r.length || Es.includes(r[s])) ? r = (o === 0 ? "" : r.substring(0, o)) + r.substring(s + 1) : o = s;
		}
	}
	return r === "" ? null : r;
}
function Cs(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function ws(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
function Ts(e, t) {
	if (t) {
		var n = "", r, i;
		if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
			e = String(e).replaceAll(/\/\*.*?\*\//g, "").trim();
			var a = !1, o = 0, s = !1, c = [];
			r && c.push(...Object.keys(r).map(ws)), i && c.push(...Object.keys(i).map(ws));
			var l = 0, u = -1;
			let t = e.length;
			for (var d = 0; d < t; d++) {
				var f = e[d];
				if (s ? f === "/" && e[d - 1] === "*" && (s = !1) : a ? a === f && (a = !1) : f === "/" && e[d + 1] === "*" ? s = !0 : f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" && o--, !s && a === !1 && o === 0) {
					if (f === ":" && u === -1) u = d;
					else if (f === ";" || d === t - 1) {
						if (u !== -1) {
							var p = ws(e.substring(l, u).trim());
							if (!c.includes(p)) {
								f !== ";" && d++;
								var m = e.substring(l, d).trim();
								n += " " + m + ";";
							}
						}
						l = d + 1, u = -1;
					}
				}
			}
		}
		return r && (n += Cs(r)), i && (n += Cs(i, !0)), n = n.trim(), n === "" ? null : n;
	}
	return e == null ? null : String(e);
}
var Es, Ds = t((() => {
	bs(), We(), Es = [..." 	\n\r\f\xA0\v﻿"];
})), Os = t((() => {
	Mr(), we(), Ga(), Ds(), Lt();
}));
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function ks(e, t) {
	return t;
}
function As(e, t, n) {
	for (var r = [], i = t.length, a, o = 0; o < i; o++) {
		let n = t[o];
		Dr(n, () => {
			if (a) {
				if (a.pending.delete(n), a.done.add(n), a.pending.size === 0) {
					var t = e.outrogroups;
					Ms(e, Pe(a.done)), t.delete(a), t.size === 0 && (e.outrogroups = null);
				}
			} else r.push(n);
		}, !1);
	}
	if (r.length === i) {
		var s = n !== null && e.pending.size === 0;
		if (s) {
			var c = n, l = ha(c);
			ia(l), ga(l, c), e.items.clear();
		}
		Ms(e, t, !s);
	} else {
		a = {
			pending: new Set(t),
			done: new Set(r)
		};
		for (let e of r) a.pending.delete(e);
		(e.outrogroups ??= /* @__PURE__ */ new Set()).add(a);
	}
}
function js(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function Ms(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? js(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= m, jr(a, sa()), a !== e.effect.last && (Bs(e, a.prev, a.next), Bs(e, e.effect.last, a), Bs(e, a, null))) : wr(t[i], n);
	}
}
function Ns(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
function Ps() {
	var e = Vs.get(j ?? Hs);
	if (e) return e;
	var t = $i();
	return j && ga(sa(), t), Vs.set(j ?? Hs, t), t;
}
function Fs(e, t, n, r, i, a = null) {
	var o = e, s = /* @__PURE__ */ new Map();
	if (t & 4) {
		var c = e;
		o = Se ? ge(/* @__PURE__ */ ea(c)) : ga(c, $i());
	}
	Se && _e();
	var l = null, u = /* @__PURE__ */ en(() => {
		var e = n();
		return je(e) ? e : e == null ? [] : Pe(e);
	}), d = /* @__PURE__ */ new Map(), f = !0;
	function p(e) {
		if (!(_.effect.f & 16384)) {
			try {
				_.pending.delete(e);
				var n = F(u);
				_.fallback = l, Ls(_, n, o, t, r), l !== null && (n.length === 0 ? l.f & 33554432 ? (l.f ^= m, zs(l, null, o)) : kr(l) : Dr(l, () => {
					l = null;
				}));
			} finally {}
			g();
		}
	}
	function h(e) {
		_.pending.delete(e), _.effect.f & 16384 || g();
	}
	function g() {
		for (var e, t = _.effect.last; t !== null;) {
			var n = t.prev;
			if (t.f & 32 && t !== l) {
				if (!(t.f & 33554432)) break;
				e ??= js(_), !e.has(t) && !Ns(_, t) && wr(t);
			}
			t = n;
		}
	}
	var _ = {
		effect: vr(() => {
			var e = F(u), c = e.length;
			let g = !1;
			Se && xe(o) === "[!" != (c === 0) && (o = be(), ge(o), he(!1), g = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = In, y = aa(), b = 0; b < c; b += 1) {
				Se && fa(Ce) === 8 && Ca(Ce) === "]" && (o = Ce, g = !0, he(!1));
				var x = e[b], S = r(x, b), C = f ? null : s.get(S);
				C ? (C.v && hn(C.v, x), C.i && hn(C.i, b), y && v.unskip_effect(C.e)) : (C = Rs(s, f ? o : Ps(), x, S, b, i, t, n), f || (C.e.f |= m, y && v.unskip_new_effect(C.e)), s.set(S, C)), _.add(S);
			}
			if (c === 0 && a && !l && (f ? l = br(() => a(o)) : (l = br(() => a(Ps())), l.f |= m, y && v.unskip_new_effect(l))), y && l !== null && (c === 0 ? v.unskip_effect(l) : v.skip_effect(l)), c > _.size && Qe("", "", ""), Se && c > 0 && ge(be()), !f) {
				if (d.set(v, _), y) {
					for (let [e, t] of s) _.has(e) || v.skip_effect(t.e);
					v.oncommit(p), v.ondiscard(h);
				} else p(v);
			}
			g && he(!0), F(u);
		}),
		flags: t,
		items: s,
		pending: d,
		outrogroups: null,
		fallback: l
	};
	f = !1, Se && (o = Ce);
}
function Is(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function Ls(e, t, n, r, i) {
	var a = !!(r & 8), o = t.length, s = e.items, c = Is(e.effect.first), l, u = null, d, f = [], p = [], h, g, _, v;
	if (a) for (v = 0; v < o; v += 1) h = t[v], g = i(h, v), _ = s.get(g).e, _.f & 33554432 || (_.nodes?.a?.measure(), (d ??= /* @__PURE__ */ new Set()).add(_));
	for (v = 0; v < o; v += 1) {
		if (h = t[v], g = i(h, v), _ = s.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (kr(_), a && (_.nodes?.a?.unfix(), (d ??= /* @__PURE__ */ new Set()).delete(_))), _.f & 33554432) {
			if (_.f ^= m, _ === c) zs(_, null, n);
			else {
				var y = u ? u.next : c;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), Bs(e, u, _), Bs(e, _, y), zs(_, y, n), u = _, f = [], p = [], c = Is(u.next);
				continue;
			}
		}
		if (_ !== c) {
			if (l !== void 0 && l.has(_)) {
				if (f.length < p.length) {
					var b = p[0], x;
					u = b.prev;
					var S = f[0], C = f[f.length - 1];
					for (x = 0; x < f.length; x += 1) zs(f[x], b, n);
					for (x = 0; x < p.length; x += 1) l.delete(p[x]);
					Bs(e, S.prev, C.next), Bs(e, u, S), Bs(e, C, b), c = b, u = C, --v, f = [], p = [];
				} else l.delete(_), zs(_, c, n), Bs(e, _.prev, _.next), Bs(e, _, u === null ? e.effect.first : u.next), Bs(e, u, _), u = _;
				continue;
			}
			for (f = [], p = []; c !== null && c !== _;) (l ??= /* @__PURE__ */ new Set()).add(c), p.push(c), c = Is(c.next);
			if (c === null) continue;
		}
		_.f & 33554432 || f.push(_), u = _, c = Is(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (Ms(e, Pe(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (c !== null || l !== void 0) {
		var w = [];
		if (l !== void 0) for (_ of l) _.f & 8192 || w.push(_);
		for (; c !== null;) !(c.f & 8192) && c !== e.fallback && w.push(c), c = Is(c.next);
		var T = w.length;
		if (T > 0) {
			var ee = r & 4 && o === 0 ? n : null;
			if (a) {
				for (v = 0; v < T; v += 1) w[v].nodes?.a?.measure();
				for (v = 0; v < T; v += 1) w[v].nodes?.a?.fix();
			}
			As(e, w, ee);
		}
	}
	a && Tt(() => {
		if (d !== void 0) for (_ of d) _.nodes?.a?.apply();
	});
}
function Rs(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? dn(n) : /* @__PURE__ */ fn(n, !1, !1) : null, l = o & 2 ? dn(i) : null;
	return {
		v: c,
		i: l,
		e: br(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function zs(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 33554432) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ ta(r);
		if (_a(a, r), r === i) return;
		r = o;
	}
}
function Bs(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
var Vs, Hs, Us = t((() => {
	oe(), we(), Ga(), Mr(), Sn(), We(), re(), Ot(), Wi(), le(), ln(), rr(), lt(), un(), Lt(), ut(), Vs = /* @__PURE__ */ new WeakMap(), Hs = {};
})), Ws = t((() => {
	Mr(), we(), Ao(), ro(), Ct(), Ga(), Wi(), re(), Yo();
})), Gs = t((() => {
	Yo(), we(), Ga(), Ao();
}));
// node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
function G(e, t, n) {
	var r;
	Se && (r = Ce, _e());
	var i = new qo(e);
	vr(() => {
		var e = t() ?? null;
		if (Se && xe(r) === "[" != (e !== null)) {
			var a = be();
			ge(a), i.anchor = a, he(!1), i.ensure(e, e && ((t) => n(t, e))), he(!0);
		} else i.ensure(e, e && ((t) => n(t, e)));
	}, d);
}
var Ks = t((() => {
	re(), Mr(), we(), Jo(), oe();
})), qs, Js, Ys = t((() => {
	We(), le(), qs = () => performance.now(), Js = {
		tick: (e) => requestAnimationFrame(e),
		now: () => qs(),
		tasks: /* @__PURE__ */ new Set()
	};
}));
// node_modules/svelte/src/internal/client/loop.js
function Xs() {
	let e = Js.now();
	Js.tasks.forEach((t) => {
		t.c(e) || (Js.tasks.delete(t), t.f());
	}), Js.tasks.size !== 0 && Js.tick(Xs);
}
function Zs(e) {
	let t;
	return Js.tasks.size === 0 && Js.tick(Xs), {
		promise: new Promise((n) => {
			Js.tasks.add(t = {
				c: e,
				f: n
			});
		}),
		abort() {
			Js.tasks.delete(t);
		}
	};
}
var Qs = t((() => {
	Ys();
}));
// node_modules/svelte/src/internal/client/dom/elements/transitions.js
function $s(e, t) {
	zr(() => {
		e.dispatchEvent(new CustomEvent(t));
	});
}
function ec(e) {
	if (e === "float") return "cssFloat";
	if (e === "offset") return "cssOffset";
	if (e.startsWith("--")) return e;
	let t = e.split("-");
	return t.length === 1 ? t[0] : t[0] + t.slice(1).map((e) => e[0].toUpperCase() + e.slice(1)).join("");
}
function tc(e) {
	let t = {}, n = e.split(";");
	for (let e of n) {
		let [n, r] = e.split(":");
		if (!n || r === void 0) break;
		let i = ec(n.trim());
		t[i] = r.trim();
	}
	return t;
}
function nc(e, t, n, r) {
	var i = !!(e & 1), a = !!(e & 2), o = i && a, s = !!(e & 4), c = o ? "both" : i ? "in" : "out", l, u = t.inert, d = t.style.overflow, f, p;
	function m() {
		return zr(() => l ??= n()(t, r?.() ?? {}, { direction: c }));
	}
	var h = {
		is_global: s,
		in() {
			t.inert = u, i ? (a || f?.abort(), f = rc(t, m(), p, 1, () => {
				$s(t, "introstart");
			}, () => {
				$s(t, "introend"), f?.abort(), f = l = void 0, t.style.overflow = d;
			})) : (p?.abort(), p?.reset?.());
		},
		out(e) {
			a ? (t.inert = !0, p = rc(t, m(), f, 0, () => {
				$s(t, "outrostart");
			}, () => {
				$s(t, "outroend"), e?.();
			})) : (e?.(), l = void 0);
		},
		stop: () => {
			f?.abort(), p?.abort();
		}
	}, g = Fi;
	if ((g.nodes.t ??= []).push(h), i && Uo) {
		var _ = s;
		if (!_) {
			for (var v = g.parent; v && v.f & 65536;) for (; (v = v.parent) && !(v.f & 16););
			_ = !v || !!(v.f & 32768);
		}
		_ && mr(() => {
			Di(() => h.in());
		});
	}
}
function rc(e, t, n, r, i, a) {
	var o = r === 1, s = !1;
	if (Te(t)) {
		var c;
		return Tt(() => {
			s || (c = rc(e, t({ direction: o ? "in" : "out" }), n, r, i, a));
		}), {
			abort: () => {
				s = !0, c?.abort();
			},
			deactivate: () => c?.deactivate(),
			reset: () => c?.reset(),
			t: () => c?.t() ?? 1 - r
		};
	}
	n?.deactivate();
	let { delay: l = 0, duration: u = 0, css: d, tick: f, easing: p = ic } = t ?? {};
	var m, h = () => 1 - r;
	function g() {
		h = () => r, f?.(r, 1 - r), a();
	}
	function _() {
		i();
		var t = n?.t() ?? 1 - r;
		n?.abort();
		var a = r - t, s = u * Math.abs(a);
		if (s === 0) {
			if (d && !o) {
				var c = tc(d(r, 1 - r));
				m = e.animate([c], {
					duration: 0,
					fill: "forwards"
				});
			}
			g();
		} else {
			var l = [], _ = !1;
			if (d) for (var v = Math.ceil(s / (1e3 / 60)), y = 0; y <= v; y += 1) {
				var b = t + a * p(y / v), x = tc(d(b, 1 - b));
				l.push(x), _ ||= x.overflow === "hidden";
			}
			_ && (e.style.overflow = "hidden"), h = () => {
				var e = m.currentTime;
				return t + a * p(e / s);
			}, f && Zs(() => {
				if (m.playState !== "running") return !1;
				var e = h();
				return f(e, 1 - e), !0;
			}), m = e.animate(l, {
				duration: s,
				fill: "forwards"
			}), m.onfinish = g;
		}
	}
	return !u && !l ? _() : Tt(() => {
		if (!s) {
			var t = [];
			if (o && n === void 0 && (f && f(0, 1), d)) {
				var r = tc(d(0, 1));
				t.push(r, r);
			}
			m = e.animate(t, {
				duration: l,
				fill: "forwards"
			}), m.onfinish = () => {
				m.cancel(), _();
			};
		}
	}), {
		abort: () => {
			s = !0, m && (m.cancel(), m.effect = null, m.onfinish = Ue);
		},
		deactivate: () => {
			a = Ue;
		},
		reset: () => {
			r === 0 && f?.(1, 0);
		},
		t: () => h()
	};
}
var ic, ac = t((() => {
	We(), Mr(), Wi(), Qs(), Go(), oe(), re(), Ot(), Br(), ic = (e) => e;
})), oc = t((() => {
	we(), Ga(), Mr(), Go(), Wi(), Ct(), re(), Ao(), ro(), Jo(), ac(), Yo();
})), sc = t((() => {
	we(), Ga(), Mr(), re();
}));
// node_modules/svelte/src/internal/client/dom/css.js
function cc(e, t) {
	mr(() => {
		e = Fi?.parent?.nodes?.start ?? e;
		var n = e.getRootNode(), r = n.host ? n : n.head ?? n.ownerDocument.head;
		if (!r.querySelector("#" + t.hash)) {
			let e = oa("style");
			e.id = t.hash, xa(e, t.code), ga(r, e);
		}
	});
}
var lc = t((() => {
	le(), rs(), Mr(), Ga(), Wi();
}));
// node_modules/svelte/src/internal/client/dom/elements/actions.js
function uc(e, t, n) {
	mr(() => {
		var r = Di(() => t(e, n?.()) || {});
		if (n && r?.update) {
			var i = !1, a = {};
			gr(() => {
				var e = n();
				Oi(e), i && At(a, e) && (a = e, r.update(e));
			}), i = !0;
		}
		if (r?.destroy) return () => r.destroy();
	});
}
var dc = t((() => {
	Mr(), Wi();
}));
// node_modules/svelte/src/internal/client/dom/elements/attachments.js
function fc(e, t) {
	var n = void 0, r;
	yr(() => {
		n !== (n = t()) && (r &&= (wr(r), null), n && (r = br(() => {
			mr(() => n(e));
		})));
	});
}
var pc = t((() => {
	Mr();
}));
// node_modules/svelte/src/internal/client/dom/elements/class.js
function mc(e, t, n, r, i, a) {
	var o = e[T];
	if (Se || o !== n || o === void 0) {
		var s = Ss(n, r, a);
		Se && s === Oa(e, "class") || (s == null ? ka(e, "class") : t ? e.className = s : la(e, "class", s)), e[T] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && za(e, c, l);
	}
	return a;
}
var hc = t((() => {
	Ds(), ut(), Lt(), re(), we(), Ga();
}));
// node_modules/svelte/src/internal/client/dom/elements/style.js
function gc(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? La(e, i) : Ia(e, i, a, r));
	}
}
function _c(e, t, n, r) {
	var i = e[ee];
	if (Se || i !== t) {
		var a = Ts(t, r);
		Se && a === Oa(e, "style") || (a == null ? ka(e, "style") : Ra(e, a)), e[ee] = t;
	} else r && (Array.isArray(r) ? (gc(e, n?.[0], r[0]), gc(e, n?.[1], r[1], "important")) : gc(e, n, r));
	return r;
}
var vc = t((() => {
	Ds(), ut(), Lt(), re(), we(), Ga();
}));
// node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function yc(e, t) {
	t ? Aa(e, "selected") || la(e, "selected", "") : ka(e, "selected");
}
function bc(e, t) {
	var n = !("__defaultValue" in e);
	(n || e.__defaultValue !== t) && (e.__defaultValue = t, xc(e, !n || "__value" in e));
}
function xc(e, t) {
	var n = e.__defaultValue, r = e.multiple, i = r ? n ?? [] : null;
	if (!r || je(i)) {
		var a = e.selectedIndex, o = t && r ? new Set(e.selectedOptions) : null;
		for (var s of e.options) {
			var c = wc(s);
			yc(s, r ? i.includes(c) : qi(c, n));
		}
		if (t) {
			if (o !== null) for (s of e.options) {
				var l = o.has(s);
				s.selected !== l && (s.selected = l);
			}
			else e.selectedIndex !== a && (e.selectedIndex = a);
		}
	}
}
function Sc(e, t, n = !1) {
	if (e.multiple) {
		if (t == null) return;
		if (!je(t)) return fe();
		for (var r of e.options) r.selected = t.includes(wc(r));
	} else {
		for (r of e.options) if (qi(wc(r), t)) {
			r.selected = !0;
			return;
		}
		n && t === void 0 || (e.selectedIndex = -1);
	}
}
function Cc(e) {
	var t = new MutationObserver((t) => {
		t.every(Tc) || ("__defaultValue" in e && xc(e, !1), "__value" in e && Sc(e, e.__value));
	});
	t.observe(e, {
		childList: !0,
		subtree: !0,
		attributes: !0,
		attributeFilter: ["value"]
	}), cr(() => {
		t.disconnect();
	});
}
function wc(e) {
	return "__value" in e ? e.__value : e.value;
}
function Tc(e) {
	if (e.target.closest("selectedcontent") !== null) return !0;
	if (e.type === "childList") {
		var t = [...e.addedNodes, ...e.removedNodes];
		return t.length > 0 && t.every((e) => e.nodeName === "SELECTEDCONTENT");
	}
	return !1;
}
var Ec = t((() => {
	Mr(), Br(), Ji(), We(), me(), rr(), Ga();
}));
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
function Dc(e) {
	if (Se) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, Aa(e, "value")) {
					var n = e.value;
					Oc(e, "value", null), e.value = n;
				}
				if (Aa(e, "checked")) {
					var r = e.checked;
					Oc(e, "checked", null), e.checked = r;
				}
			}
		};
		e[D] = n, Tt(n), Ir();
	}
}
function Oc(e, t, n, r) {
	var i = jc(e);
	if (!(Se && (i[t] = Oa(e, t), t === "src" || t === "srcset" || t === "href" && pa(e) === Lc))) {
		var a = i[t];
		a !== (i[t] = n) && (t === "loading" && (e[C] = n), n == null ? ka(e, t) : typeof n != "string" && Mc(e).has(t) ? e[t] = n : (!Se || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && la(e, t, n));
	}
}
function kc(e, t, n, r, i = !1, a = !1) {
	Se && i && pa(e) === Rc && ("defaultValue" in n || "defaultChecked" in n || Dc(e));
	var o = jc(e), s = o[Fc], c = !o[Ic];
	let l = Se && s;
	l && he(!1);
	var u = t || {}, d = pa(e) === zc, f = pa(e) === Bc;
	try {
		for (var p in t) !(p in n) && p[0] + p[1] !== "$$" && (n[p] = null);
		n.class ? n.class = xs(n.class) : (r || n[Nc]) && (n.class = null), n[Pc] && (n.style ??= null);
		var m = Mc(e);
		if (j == null && pa(e) === Rc && "type" in n && ("value" in n || "__value" in n)) {
			var h = n.type;
			(h !== u.type || h === void 0 && e.hasAttribute("type")) && (u.type = h, Oc(e, "type", h, a));
		}
		for (let i in n) {
			let l = n[i];
			if (d && i === "value" && l == null) e.value = e.__value = "", u[i] = l;
			else if (i === "class") mc(e, j == null && e.namespaceURI === "http://www.w3.org/1999/xhtml", l, r, t?.[Nc], n[Nc]), u[i] = l, u[Nc] = n[Nc];
			else if (i === "style") _c(e, l, t?.[Pc], n[Pc]), u[i] = l, u[Pc] = n[Pc];
			else {
				var g = u[i];
				if (l !== g || l === void 0 && Aa(e, i)) {
					u[i] = l;
					var _ = i[0] + i[1];
					if (_ !== "$$" && !(_ !== "on" && i.length > 2 && _.toLowerCase() === "on")) {
						if (_ === "on") {
							let t = {}, n = "$$" + i, r = i.slice(2);
							var v = j == null && Ya(r);
							if (Ja(r) && (r = r.slice(0, -7), t.capture = !0), !v && g) {
								if (l != null) continue;
								Fa(e, r, u[n], t), u[n] = null;
							}
							if (v) so(r, e, l), co([r]);
							else if (l != null) {
								function a(...e) {
									u[i].apply(this, e);
								}
								u[n] = io(r, e, a, t);
							}
						} else if (i === "style") Oc(e, i, l);
						else if (i === "autofocus") j == null ? Fr(e, !!l) : l ? la(e, i, l) : ka(e, i);
						else if (!s && (i === "__value" || i === "value" && l != null)) e.__value = l, (g == null || e.value !== l || l === 0 && e.nodeName === Vc) && wa(e, l);
						else if (i === "selected" && d) yc(e, l);
						else {
							var y = i;
							c || (y = Xa(y));
							var b = y === "defaultValue" || y === "defaultChecked";
							if (f && y === "defaultValue") continue;
							if (l == null && !s && !b) {
								if (o[i] = null, (y === "value" || y === "checked") && j == null) {
									let n = e, r = t === void 0;
									if (y === "value") {
										let e = n.defaultValue;
										ka(n, y), Ea(n, e), wa(n, n.__value = r ? e : null);
									} else {
										let e = n.defaultChecked;
										ka(n, y), Da(n, e), Ta(n, r ? e : !1);
									}
								} else ka(e, i), y === "value" && (e.__value = null);
							} else b && j != null ? (y === "defaultValue" ? Ea(e, l) : Da(e, l), y in o && (o[y] = ae)) : b || (s || typeof l != "string") && m.has(y) ? (e[y] = l, y in o && (o[y] = ae)) : typeof l != "function" && Oc(e, y, l, a);
						}
					}
				}
			}
		}
	} finally {
		l && he(!0);
	}
	return u;
}
function Ac(e, t, n = [], r = [], i = [], a, o = !1, s = !1) {
	Rt(i, n, r, (n) => {
		var r = void 0, i = {}, c = pa(e) === Bc, l = !1;
		if (yr(() => {
			var u = t(...n.map(F)), d = kc(e, r, u, a, o, s);
			if (l && c) {
				var f = e;
				"defaultValue" in u && bc(f, u.defaultValue), "value" in u && Sc(f, u.value);
			}
			for (let e of Object.getOwnPropertySymbols(i)) u[e] || wr(i[e]);
			for (let t of Object.getOwnPropertySymbols(u)) {
				var p = u[t];
				t.description !== "@attach" || r && p === r[t] || (i[t] && wr(i[t]), i[t] = br(() => fc(e, () => p))), d[t] = p;
			}
			r = d;
		}), c) {
			var u = e;
			mr(() => {
				var e = r;
				"defaultValue" in e && bc(u, e.defaultValue), Sc(u, e.value, !0), Cc(u);
			});
		}
		l = !0;
	});
}
function jc(e) {
	return e[w] ??= {
		[Fc]: pa(e).includes("-"),
		[Ic]: j == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
function Mc(e) {
	if (j) return Uc;
	var t = Oa(e, "is"), n = t || pa(e), r = Hc.get(n);
	if (r) return r;
	r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || Hc.set(n, r);
	for (var i, a = e, o = Element.prototype; o !== a;) {
		for (var s in i = Re(a), i) i[s].set && s !== "innerHTML" && s !== "textContent" && s !== "innerText" && r.add(s);
		a = Ve(a);
	}
	return r;
}
var Nc, Pc, Fc, Ic, Lc, Rc, zc, Bc, Vc, Hc, Uc, Wc = t((() => {
	le(), we(), We(), yo(), Rr(), me(), re(), Ot(), ro(), Wi(), pc(), Ds(), hc(), vc(), oe(), Mr(), Ec(), Gt(), Ga(), Lt(), Nc = Symbol("class"), Pc = Symbol("style"), Fc = Symbol("is custom element"), Ic = Symbol("is html"), Lc = te ? "link" : "LINK", Rc = te ? "input" : "INPUT", zc = te ? "option" : "OPTION", Bc = te ? "select" : "SELECT", Vc = te ? "progress" : "PROGRESS", Hc = /* @__PURE__ */ new Map(), Uc = /* @__PURE__ */ new Set();
})), Gc = t((() => {
	we(), Ga(), Co(), pc();
})), Kc = t((() => {
	Br();
})), qc = t((() => {
	Mr(), Br(), lt(), Ji(), Ot(), we(), Wi(), rr();
})), Jc = t((() => {
	Mr(), Br();
})), Yc = t((() => {
	Br();
})), Xc = t((() => {
	Mr(), We();
}));
// node_modules/svelte/src/internal/client/dom/elements/bindings/size.js
function Zc(e, t, n) {
	var r = $c.observe(e, () => n(e[t]));
	mr(() => (Di(() => n(e[t])), r));
}
var Qc, $c, el = t((() => {
	Mr(), Wi(), Qc = class e {
		#e = /* @__PURE__ */ new WeakMap();
		#t;
		#n;
		static entries = /* @__PURE__ */ new WeakMap();
		constructor(e) {
			this.#n = e;
		}
		observe(e, t) {
			var n = this.#e.get(e) || /* @__PURE__ */ new Set();
			return n.add(t), this.#e.set(e, n), this.#r().observe(e, this.#n), () => {
				var n = this.#e.get(e);
				n.delete(t), n.size === 0 && (this.#e.delete(e), this.#t.unobserve(e));
			};
		}
		#r() {
			return this.#t ??= new ResizeObserver((t) => {
				for (var n of t) {
					e.entries.set(n.target, n);
					for (var r of this.#e.get(n.target) || []) r(n);
				}
			});
		}
	}, $c = /* @__PURE__ */ new Qc({ box: "border-box" });
}));
// node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function tl(e, t) {
	return e === t || e?.[b] === t;
}
function nl(e = bt(), t, n, r) {
	var i = St.r, a = Fi;
	return mr(() => {
		var o, s;
		return gr(() => {
			o = s, s = r?.() || [], Di(() => {
				tl(n(...s), e) || (t(e, ...s), o && tl(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && tl(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
var rl = t((() => {
	re(), Ct(), Mr(), Wi();
})), il = t((() => {
	Mr(), Br();
})), al = t((() => {
	Mr(), Br();
})), ol = t((() => {
	We(), Mr(), yo();
})), sl = t((() => {
	We(), Ct(), ln(), Mr(), Wi();
})), cl = t((() => {
	Sn(), Wi(), We();
})), ll = t((() => {
	Wi(), We();
})), ul = t((() => {
	We(), ll();
}));
// node_modules/svelte/src/internal/client/reactivity/store.js
function dl(e) {
	var t = fl;
	try {
		return fl = !1, [e(), fl];
	} finally {
		fl = t;
	}
}
var fl, pl = t((() => {
	ll(), ul(), We(), Wi(), Mr(), Sn(), fl = !1;
}));
// node_modules/svelte/src/internal/client/reactivity/props.js
/*#__NO_SIDE_EFFECTS__*/
function K(e, t, n) {
	return new Proxy({
		props: e,
		exclude: t
	}, ml);
}
function q(...e) {
	return new Proxy({ props: e }, hl);
}
function J(e, t, n, r) {
	var i = !0, a = !!(n & 8), o = !!(n & 16), s = r, c = !0, l = void 0, u = () => o && i ? (l ??= /* @__PURE__ */ Zt(r), F(l)) : (c && (c = !1, s = o ? Di(r) : r), s);
	let d;
	if (a) {
		var f = b in e || S in e;
		d = Le(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	a ? [p, m] = dl(() => e[t]) : p = e[t], p === void 0 && r !== void 0 && (p = u(), d && (i && it(t), d(p)));
	var h = i ? () => {
		var n = e[t];
		return n === void 0 ? u() : (c = !0, n);
	} : () => {
		var n = e[t];
		return n !== void 0 && (s = void 0), n === void 0 ? s : n;
	};
	if (i && !(n & 4)) return h;
	if (d) {
		var g = e.$$legacy;
		return (function(e, t) {
			return arguments.length > 0 ? ((!i || !t || g || m) && d(t ? h() : e), e) : h();
		});
	}
	var _ = !1, v = (n & 1 ? Zt : en)(() => (_ = !1, h()));
	a && F(v);
	var y = Fi;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? F(v) : i && a ? Gi(e) : e;
			return P(v, n), _ = !0, s !== void 0 && (s = n), e;
		}
		return Ai && _ || y.f & 16384 ? v.v : F(v);
	});
}
var ml, hl, gl = t((() => {
	le(), oe(), We(), Sn(), ln(), Wi(), lt(), re(), Ji(), pl(), ut(), ml = {
		get(e, t) {
			if (!e.exclude.has(t)) return e.props[t];
		},
		set(e, t) {
			return !1;
		},
		getOwnPropertyDescriptor(e, t) {
			if (!e.exclude.has(t) && t in e.props) return {
				enumerable: !0,
				configurable: !0,
				value: e.props[t]
			};
		},
		has(e, t) {
			return !e.exclude.has(t) && t in e.props;
		},
		ownKeys(e) {
			return Reflect.ownKeys(e.props).filter((t) => !e.exclude.has(t));
		}
	}, hl = {
		get(e, t) {
			let n = e.props.length;
			for (; n--;) {
				let r = e.props[n];
				if (Te(r) && (r = r()), typeof r == "object" && r && t in r) return r[t];
			}
		},
		set(e, t, n) {
			let r = e.props.length;
			for (; r--;) {
				let i = e.props[r];
				Te(i) && (i = i());
				let a = Le(i, t);
				if (a && a.set) return a.set(n), !0;
			}
			return !1;
		},
		getOwnPropertyDescriptor(e, t) {
			let n = e.props.length;
			for (; n--;) {
				let r = e.props[n];
				if (Te(r) && (r = r()), typeof r == "object" && r && t in r) {
					let e = Le(r, t);
					return e && !e.configurable && (e.configurable = !0), e;
				}
			}
		},
		has(e, t) {
			if (t === b || t === S) return !1;
			for (let n of e.props) if (Te(n) && (n = n()), n != null && t in n) return !0;
			return !1;
		},
		ownKeys(e) {
			let t = [];
			for (let n of e.props) if (Te(n) && (n = n()), n) {
				for (let e in n) t.includes(e) || t.push(e);
				for (let e of Object.getOwnPropertySymbols(n)) t.includes(e) || t.push(e);
			}
			return t;
		}
	};
})), _l = t((() => {
	Ct(), Mr(), pl(), Gt();
}));
// node_modules/svelte/src/legacy/legacy-client.js
function vl(e) {
	return new yl(e);
}
var yl, bl = t((() => {
	re(), Mr(), Sn(), Go(), Wi(), rr(), We(), lt(), Ct(), ut(), Yt(), ol(), yl = class {
		#e;
		#t;
		constructor(e) {
			var t = /* @__PURE__ */ new Map(), n = (e, n) => {
				var r = /* @__PURE__ */ fn(n, !1, !1);
				return t.set(e, r), r;
			};
			let r = new Proxy({
				...e.props || {},
				$$events: {}
			}, {
				get(e, r) {
					return F(t.get(r) ?? n(r, Reflect.get(e, r)));
				},
				has(e, r) {
					return r === S || (F(t.get(r) ?? n(r, Reflect.get(e, r))), Reflect.has(e, r));
				},
				set(e, r, i) {
					return P(t.get(r) ?? n(r, i), i), Reflect.set(e, r, i);
				}
			}), i = {
				target: e.target,
				anchor: e.anchor,
				props: r,
				context: e.context,
				intro: e.intro ?? !1,
				recover: e.recover,
				transformError: e.transformError
			};
			this.#t = e.hydrate ? zo(e.component, i) : Ro(e.component, i), e?.props?.$$host && e.sync !== !1 || En(), this.#e = r.$$events;
			for (let e of Object.keys(this.#t)) e !== "$set" && e !== "$destroy" && e !== "$on" && Ie(this, e, {
				get() {
					return this.#t[e];
				},
				set(t) {
					this.#t[e] = t;
				},
				enumerable: !0
			});
			this.#t.$set = (e) => {
				Object.assign(r, e);
			}, this.#t.$destroy = () => {
				Ho(this.#t);
			};
		}
		$set(e) {
			this.#t.$set(e);
		}
		$on(e, t) {
			this.#e[e] = this.#e[e] || [];
			let n = (...e) => t.call(this, ...e);
			return this.#e[e].push(n), () => {
				this.#e[e] = this.#e[e].filter((e) => e !== n);
			};
		}
		$destroy() {
			this.#t.$destroy();
		}
	};
}));
// node_modules/svelte/src/internal/client/dom/elements/custom-element.js
function xl(e, t, n, r) {
	let i = n[e]?.type;
	if (t = i === "Boolean" && typeof t != "boolean" ? t != null : t, !r || !n[e]) return t;
	if (r === "toAttribute") switch (i) {
		case "Object":
		case "Array": return t == null ? null : JSON.stringify(t);
		case "Boolean": return t ? "" : null;
		case "Number": return t ?? null;
		default: return t;
	}
	else switch (i) {
		case "Object":
		case "Array": return t && JSON.parse(t);
		case "Boolean": return t;
		case "Number": return t == null ? t : +t;
		default: return t;
	}
}
function Sl(e) {
	let t = {};
	return e.childNodes.forEach((e) => {
		t[e.slot || "default"] = !0;
	}), t;
}
function Cl(e, t, n, r, i, a) {
	let o = class extends wl {
		constructor() {
			super(e, n, i), this.$$p_d = t;
		}
		static get observedAttributes() {
			return Fe(t).map((e) => (t[e].attribute || e).toLowerCase());
		}
	};
	return Fe(t).forEach((e) => {
		Ie(o.prototype, e, {
			get() {
				return this.$$c && e in this.$$c ? this.$$c[e] : this.$$d[e];
			},
			set(n) {
				n = xl(e, n, t), this.$$d[e] = n;
				var r = this.$$c;
				r && (Le(r, e)?.get ? r[e] = n : r.$set({ [e]: n }));
			}
		});
	}), r.forEach((e) => {
		Ie(o.prototype, e, { get() {
			return this.$$c?.[e];
		} });
	}), a && (o = a(o)), e.element = o, o;
}
var wl, Tl = t((() => {
	bl(), Mr(), Ao(), We(), Ga(), typeof HTMLElement == "function" && (wl = class extends HTMLElement {
		$$ctor;
		$$s;
		$$c;
		$$cn = !1;
		$$d = {};
		$$r = !1;
		$$p_d = {};
		$$l = {};
		$$l_u = /* @__PURE__ */ new Map();
		$$me;
		$$shadowRoot = null;
		constructor(e, t, n) {
			super(), this.$$ctor = e, this.$$s = t, n && (this.$$shadowRoot = this.attachShadow(n));
		}
		addEventListener(e, t, n) {
			if (this.$$l[e] = this.$$l[e] || [], this.$$l[e].push(t), this.$$c) {
				let n = this.$$c.$on(e, t);
				this.$$l_u.set(t, n);
			}
			super.addEventListener(e, t, n);
		}
		removeEventListener(e, t, n) {
			if (super.removeEventListener(e, t, n), this.$$c) {
				let e = this.$$l_u.get(t);
				e && (e(), this.$$l_u.delete(t));
			}
		}
		async connectedCallback() {
			if (this.$$cn = !0, !this.$$c) {
				if (await Promise.resolve(), !this.$$cn || this.$$c) return;
				function e(e) {
					return (t) => {
						let n = oa("slot");
						e !== "default" && (n.name = e), V(t, n);
					};
				}
				let t = {}, n = Sl(this);
				for (let r of this.$$s) r in n && (r === "default" && !this.$$d.children ? (this.$$d.children = e(r), t.default = !0) : t[r] = e(r));
				for (let e of this.attributes) {
					let t = this.$$g_p(e.name);
					t in this.$$d || (this.$$d[t] = xl(t, e.value, this.$$p_d, "toProp"));
				}
				for (let e in this.$$p_d) !(e in this.$$d) && this[e] !== void 0 && (this.$$d[e] = this[e], delete this[e]);
				this.$$c = vl({
					component: this.$$ctor,
					target: this.$$shadowRoot || this,
					props: {
						...this.$$d,
						$$slots: t,
						$$host: this
					}
				}), this.$$me = fr(() => {
					gr(() => {
						this.$$r = !0;
						for (let e of Fe(this.$$c)) {
							if (!this.$$p_d[e]?.reflect) continue;
							this.$$d[e] = this.$$c[e];
							let t = xl(e, this.$$d[e], this.$$p_d, "toAttribute");
							t == null ? this.removeAttribute(this.$$p_d[e].attribute || e) : this.setAttribute(this.$$p_d[e].attribute || e, t);
						}
						this.$$r = !1;
					});
				});
				for (let e in this.$$l) for (let t of this.$$l[e]) {
					let n = this.$$c.$on(e, t);
					this.$$l_u.set(t, n);
				}
				this.$$l = {};
			}
		}
		attributeChangedCallback(e, t, n) {
			this.$$r || (e = this.$$g_p(e), this.$$d[e] = xl(e, n, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
		}
		disconnectedCallback() {
			this.$$cn = !1, Promise.resolve().then(() => {
				!this.$$cn && this.$$c && (this.$$c.$destroy(), this.$$me(), this.$$c = void 0);
			});
		}
		$$g_p(e) {
			return Fe(this.$$p_d).find((t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e) || e;
		}
	});
})), El = t((() => {
	re(), Ft(), Wi();
})), Y = t((() => {
	ts(), oe(), Ct(), ns(), rs(), Yo(), is(), as(), os(), un(), ss(), cs(), ls(), ms(), hs(), vs(), Os(), Us(), Ws(), Gs(), Qo(), Ks(), oc(), sc(), lc(), dc(), pc(), Wc(), hc(), yo(), Rr(), Gc(), vc(), ac(), Kc(), qc(), Jc(), Yc(), Xc(), Ec(), el(), rl(), il(), al(), we(), ol(), sl(), cl(), Ao(), Gt(), rr(), ln(), Mr(), Sn(), gl(), pl(), Io(), Pr(), Go(), Wi(), _l(), Ys(), Ji(), Tl(), Ga(), Ds(), Ft(), We(), Ko(), Yi(), El(), Lt(), Zo();
}));
// node_modules/d3-array/dist/d3-array.mjs
function Dl(e, t) {
	return e == null || t == null ? NaN : e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function Ol(e, t) {
	return e == null || t == null ? NaN : t < e ? -1 : t > e ? 1 : t >= e ? 0 : NaN;
}
function kl(e) {
	let t, n, r;
	e.length === 2 ? (t = e === Dl || e === Ol ? e : Al, n = e, r = e) : (t = Dl, n = (t, n) => Dl(e(t), n), r = (t, n) => e(t) - n);
	function i(e, r, i = 0, a = e.length) {
		if (i < a) {
			if (t(r, r) !== 0) return a;
			do {
				let t = i + a >>> 1;
				n(e[t], r) < 0 ? i = t + 1 : a = t;
			} while (i < a);
		}
		return i;
	}
	function a(e, r, i = 0, a = e.length) {
		if (i < a) {
			if (t(r, r) !== 0) return a;
			do {
				let t = i + a >>> 1;
				n(e[t], r) <= 0 ? i = t + 1 : a = t;
			} while (i < a);
		}
		return i;
	}
	function o(e, t, n = 0, a = e.length) {
		let o = i(e, t, n, a - 1);
		return o > n && r(e[o - 1], t) > -r(e[o], t) ? o - 1 : o;
	}
	return {
		left: i,
		center: o,
		right: a
	};
}
function Al() {
	return 0;
}
function jl(e) {
	return e === null ? NaN : +e;
}
function* Ml(e, t) {
	if (t === void 0) for (let t of e) t != null && (t = +t) >= t && (yield t);
	else {
		let n = -1;
		for (let r of e) (r = t(r, ++n, e)) != null && (r = +r) >= r && (yield r);
	}
}
function Nl(e, t) {
	let n, r;
	if (t === void 0) for (let t of e) t != null && (n === void 0 ? t >= t && (n = r = t) : (n > t && (n = t), r < t && (r = t)));
	else {
		let i = -1;
		for (let a of e) (a = t(a, ++i, e)) != null && (n === void 0 ? a >= a && (n = r = a) : (n > a && (n = a), r < a && (r = a)));
	}
	return [n, r];
}
function Pl({ _intern: e, _key: t }, n) {
	let r = t(n);
	return e.has(r) ? e.get(r) : n;
}
function Fl({ _intern: e, _key: t }, n) {
	let r = t(n);
	return e.has(r) ? e.get(r) : (e.set(r, n), n);
}
function Il({ _intern: e, _key: t }, n) {
	let r = t(n);
	return e.has(r) && (n = e.get(r), e.delete(r)), n;
}
function Ll(e) {
	return typeof e == "object" && e ? e.valueOf() : e;
}
function Rl(e) {
	return e;
}
function zl(e, ...t) {
	return Bl(e, Rl, Rl, t);
}
function Bl(e, t, n, r) {
	return (function e(i, a) {
		if (a >= r.length) return n(i);
		let o = new ou(), s = r[a++], c = -1;
		for (let e of i) {
			let t = s(e, ++c, i), n = o.get(t);
			n ? n.push(e) : o.set(t, [e]);
		}
		for (let [t, n] of o) o.set(t, e(n, a));
		return t(o);
	})(e, 0);
}
function Vl(e = Dl) {
	if (e === Dl) return Hl;
	if (typeof e != "function") throw TypeError("compare is not a function");
	return (t, n) => {
		let r = e(t, n);
		return r || r === 0 ? r : (e(n, n) === 0) - (e(t, t) === 0);
	};
}
function Hl(e, t) {
	return (e == null || !(e >= e)) - (t == null || !(t >= t)) || (e < t ? -1 : +(e > t));
}
function Ul(e, t, n) {
	let r = (t - e) / Math.max(0, n), i = Math.floor(Math.log10(r)), a = r / 10 ** i, o = a >= cu ? 10 : a >= lu ? 5 : a >= uu ? 2 : 1, s, c, l;
	return i < 0 ? (l = 10 ** -i / o, s = Math.round(e * l), c = Math.round(t * l), s / l < e && ++s, c / l > t && --c, l = -l) : (l = 10 ** i * o, s = Math.round(e / l), c = Math.round(t / l), s * l < e && ++s, c * l > t && --c), c < s && .5 <= n && n < 2 ? Ul(e, t, n * 2) : [
		s,
		c,
		l
	];
}
function Wl(e, t, n) {
	if (t = +t, e = +e, n = +n, !(n > 0)) return [];
	if (e === t) return [e];
	let r = t < e, [i, a, o] = r ? Ul(t, e, n) : Ul(e, t, n);
	if (!(a >= i)) return [];
	let s = a - i + 1, c = Array(s);
	if (r) {
		if (o < 0) for (let e = 0; e < s; ++e) c[e] = (a - e) / -o;
		else for (let e = 0; e < s; ++e) c[e] = (a - e) * o;
	} else if (o < 0) for (let e = 0; e < s; ++e) c[e] = (i + e) / -o;
	else for (let e = 0; e < s; ++e) c[e] = (i + e) * o;
	return c;
}
function Gl(e, t, n) {
	return t = +t, e = +e, n = +n, Ul(e, t, n)[2];
}
function Kl(e, t, n) {
	t = +t, e = +e, n = +n;
	let r = t < e, i = r ? Gl(t, e, n) : Gl(e, t, n);
	return (r ? -1 : 1) * (i < 0 ? 1 / -i : i);
}
function ql(e, t) {
	let n;
	if (t === void 0) for (let t of e) t != null && (n < t || n === void 0 && t >= t) && (n = t);
	else {
		let r = -1;
		for (let i of e) (i = t(i, ++r, e)) != null && (n < i || n === void 0 && i >= i) && (n = i);
	}
	return n;
}
function Jl(e, t) {
	let n;
	if (t === void 0) for (let t of e) t != null && (n > t || n === void 0 && t >= t) && (n = t);
	else {
		let r = -1;
		for (let i of e) (i = t(i, ++r, e)) != null && (n > i || n === void 0 && i >= i) && (n = i);
	}
	return n;
}
function Yl(e, t, n = 0, r = 1e400, i) {
	if (t = Math.floor(t), n = Math.floor(Math.max(0, n)), r = Math.floor(Math.min(e.length - 1, r)), !(n <= t && t <= r)) return e;
	for (i = i === void 0 ? Hl : Vl(i); r > n;) {
		if (r - n > 600) {
			let a = r - n + 1, o = t - n + 1, s = Math.log(a), c = .5 * Math.exp(2 * s / 3), l = .5 * Math.sqrt(s * c * (a - c) / a) * (o - a / 2 < 0 ? -1 : 1), u = Math.max(n, Math.floor(t - o * c / a + l)), d = Math.min(r, Math.floor(t + (a - o) * c / a + l));
			Yl(e, t, u, d, i);
		}
		let a = e[t], o = n, s = r;
		for (Xl(e, n, t), i(e[r], a) > 0 && Xl(e, n, r); o < s;) {
			for (Xl(e, o, s), ++o, --s; i(e[o], a) < 0;) ++o;
			for (; i(e[s], a) > 0;) --s;
		}
		i(e[n], a) === 0 ? Xl(e, n, s) : (++s, Xl(e, s, r)), s <= t && (n = s + 1), t <= s && (r = s - 1);
	}
	return e;
}
function Xl(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function Zl(e, t = Dl) {
	let n, r = !1;
	if (t.length === 1) {
		let i;
		for (let a of e) {
			let e = t(a);
			(r ? Dl(e, i) > 0 : Dl(e, e) === 0) && (n = a, i = e, r = !0);
		}
	} else for (let i of e) (r ? t(i, n) > 0 : t(i, i) === 0) && (n = i, r = !0);
	return n;
}
function Ql(e, t, n) {
	if (e = Float64Array.from(Ml(e, n)), (r = e.length) && !isNaN(t = +t)) {
		if (t <= 0 || r < 2) return Jl(e);
		if (t >= 1) return ql(e);
		var r, i = (r - 1) * t, a = Math.floor(i), o = ql(Yl(e, a).subarray(0, a + 1));
		return o + (Jl(e.subarray(a + 1)) - o) * (i - a);
	}
}
function* $l(e) {
	for (let t of e) yield* t;
}
function eu(e) {
	return Array.from($l(e));
}
function tu(e, t, n) {
	e = +e, t = +t, n = (i = arguments.length) < 2 ? (t = e, e = 0, 1) : i < 3 ? 1 : +n;
	for (var r = -1, i = Math.max(0, Math.ceil((t - e) / n)) | 0, a = Array(i); ++r < i;) a[r] = e + r * n;
	return a;
}
function nu(e, t) {
	let n = 0;
	if (t === void 0) for (let t of e) (t = +t) && (n += t);
	else {
		let r = -1;
		for (let i of e) (i = +t(i, ++r, e)) && (n += i);
	}
	return n;
}
var ru, iu, au, ou, su, cu, lu, uu, du = t((() => {
	ru = kl(Dl), iu = ru.right, ru.left, kl(jl).center, au = class {
		constructor() {
			this._partials = /* @__PURE__ */ new Float64Array(32), this._n = 0;
		}
		add(e) {
			let t = this._partials, n = 0;
			for (let r = 0; r < this._n && r < 32; r++) {
				let i = t[r], a = e + i, o = Math.abs(e) < Math.abs(i) ? e - (a - i) : i - (a - e);
				o && (t[n++] = o), e = a;
			}
			return t[n] = e, this._n = n + 1, this;
		}
		valueOf() {
			let e = this._partials, t = this._n, n, r, i, a = 0;
			if (t > 0) {
				for (a = e[--t]; t > 0 && (n = a, r = e[--t], a = n + r, i = r - (a - n), !i););
				t > 0 && (i < 0 && e[t - 1] < 0 || i > 0 && e[t - 1] > 0) && (r = i * 2, n = a + r, r == n - a && (a = n));
			}
			return a;
		}
	}, ou = class extends Map {
		constructor(e, t = Ll) {
			if (super(), Object.defineProperties(this, {
				_intern: { value: /* @__PURE__ */ new Map() },
				_key: { value: t }
			}), e != null) for (let [t, n] of e) this.set(t, n);
		}
		get(e) {
			return super.get(Pl(this, e));
		}
		has(e) {
			return super.has(Pl(this, e));
		}
		set(e, t) {
			return super.set(Fl(this, e), t);
		}
		delete(e) {
			return super.delete(Il(this, e));
		}
	}, su = class extends Set {
		constructor(e, t = Ll) {
			if (super(), Object.defineProperties(this, {
				_intern: { value: /* @__PURE__ */ new Map() },
				_key: { value: t }
			}), e != null) for (let t of e) this.add(t);
		}
		has(e) {
			return super.has(Pl(this, e));
		}
		add(e) {
			return super.add(Fl(this, e));
		}
		delete(e) {
			return super.delete(Il(this, e));
		}
	}, Array.prototype.slice, cu = Math.sqrt(50), lu = Math.sqrt(10), uu = Math.sqrt(2);
}));
// node_modules/@layerstack/utils/dist/get.js
function fu(e) {
	if (e === "") return [""];
	let t = [], n = "", r = 0;
	for (; r < e.length;) {
		let i = e[r];
		if (i === ".") n &&= (t.push(n), ""), r++;
		else if (i === "[") {
			if (n &&= (t.push(n), ""), r++, e[r] === "\"" || e[r] === "'") {
				let n = e[r];
				r++;
				let i = "";
				for (; r < e.length && e[r] !== n;) i += e[r], r++;
				t.push(i), r += 2;
				continue;
			}
			let i = "";
			for (; r < e.length && e[r] !== "]";) i += e[r], r++;
			t.push(parseInt(i, 10)), r++;
		} else n += i, r++;
	}
	return n && t.push(n), t;
}
function pu(e, t, n) {
	if (!e) return n;
	let r;
	if (Array.isArray(t)) r = t.slice(0);
	else if (typeof t == "string") r = fu(t);
	else if (typeof t == "symbol") r = [t];
	else if (typeof t == "number") r = [t];
	else throw Error("props arg must be an array, a string, a number or a symbol");
	let i = e;
	for (; r.length;) {
		let e = r.shift();
		if (!i || (i = i[e], i === void 0)) return n;
	}
	return i;
}
// node_modules/@layerstack/utils/dist/mergeWith.js
function mu(e) {
	return typeof e == "object" && !!e;
}
function hu(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Object.getPrototypeOf(e);
	return t === null || t === Object.prototype;
}
function gu(e, t, n) {
	if (!mu(e) || !mu(t)) return e;
	for (let r in t) {
		let i = t[r], a = e[r];
		if (n) {
			let t = n(a, i, r);
			if (t !== void 0) {
				e[r] = t;
				continue;
			}
		}
		Array.isArray(i) ? (Array.isArray(a) || (e[r] = []), i.forEach((t, i) => {
			hu(t) && hu(e[r][i]) ? e[r][i] = gu(e[r][i], t, n) : e[r][i] = t;
		})) : hu(i) ? (hu(a) || (e[r] = {}), gu(e[r], i, n)) : e[r] = i;
	}
	return e;
}
function _u(e, ...t) {
	let n = t[t.length - 1], r = typeof n == "function", i = r ? n : void 0, a = r ? t.slice(0, -1) : t;
	for (let t of a) t && gu(e, t, i);
	return e;
}
function vu(e, ...t) {
	for (let n of t) n && gu(e, n);
	return e;
}
function yu(e, ...t) {
	return _u(e, ...t, (e, t) => {
		if (e !== void 0) return hu(e) && hu(t) ? void 0 : e;
	});
}
// node_modules/@layerstack/utils/dist/typeHelpers.js
function bu(e) {
	return Object.keys(e);
}
function xu(e) {
	return e instanceof Map ? Array.from(e.entries()) : Object.entries(e);
}
function Su(e) {
	return Object.fromEntries(e);
}
var Cu, wu = t((() => {
	Cu = "[A-ZÀ-ÜÙ-Ý]", new RegExp(Cu, "g"), RegExp(`^${Cu}+$`);
}));
// node_modules/@layerstack/utils/dist/object.js
function Tu(e) {
	return e && typeof e == "object" && e.constructor === Object;
}
function Eu(e) {
	return typeof e == "function" ? e : typeof e == "string" ? (t) => pu(t, e) : (e) => e;
}
function Du(e) {
	return ku.has(e) || ku.set(e, ++Au), ku.get(e);
}
function Ou(e) {
	return bu.length === 0 ? e : Su(xu(e).filter(([e, t]) => t != null));
}
var ku, Au, ju = t((() => {
	wu(), ku = /* @__PURE__ */ new WeakMap(), Au = 0;
}));
// node_modules/@layerstack/utils/dist/array.js
function Mu(e) {
	return Array.from(new Set(e));
}
function Nu(e) {
	return Zl(e, (e, t) => Math.abs(e) - Math.abs(t));
}
var Pu = t((() => {
	du(), ju();
}));
// node_modules/d3-time/dist/d3-time.mjs
function Fu(e, t, n, r) {
	function i(t) {
		return e(t = arguments.length === 0 ? /* @__PURE__ */ new Date() : /* @__PURE__ */ new Date(+t)), t;
	}
	return i.floor = (t) => (e(t = /* @__PURE__ */ new Date(+t)), t), i.ceil = (n) => (e(n = /* @__PURE__ */ new Date(n - 1)), t(n, 1), e(n), n), i.round = (e) => {
		let t = i(e), n = i.ceil(e);
		return e - t < n - e ? t : n;
	}, i.offset = (e, n) => (t(e = /* @__PURE__ */ new Date(+e), n == null ? 1 : Math.floor(n)), e), i.range = (n, r, a) => {
		let o = [];
		if (n = i.ceil(n), a = a == null ? 1 : Math.floor(a), !(n < r) || !(a > 0)) return o;
		let s;
		do
			o.push(s = /* @__PURE__ */ new Date(+n)), t(n, a), e(n);
		while (s < n && n < r);
		return o;
	}, i.filter = (n) => Fu((t) => {
		if (t >= t) for (; e(t), !n(t);) t.setTime(t - 1);
	}, (e, r) => {
		if (e >= e) {
			if (r < 0) for (; ++r <= 0;) for (; t(e, -1), !n(e););
			else for (; --r >= 0;) for (; t(e, 1), !n(e););
		}
	}), n && (i.count = (t, r) => (zu.setTime(+t), Bu.setTime(+r), e(zu), e(Bu), Math.floor(n(zu, Bu))), i.every = (e) => (e = Math.floor(e), !isFinite(e) || !(e > 0) ? null : e > 1 ? i.filter(r ? (t) => r(t) % e === 0 : (t) => i.count(0, t) % e === 0) : i)), i;
}
function Iu(e) {
	return Fu((t) => {
		t.setDate(t.getDate() - (t.getDay() + 7 - e) % 7), t.setHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setDate(e.getDate() + t * 7);
	}, (e, t) => (t - e - (t.getTimezoneOffset() - e.getTimezoneOffset()) * Uu) / Ku);
}
function Lu(e) {
	return Fu((t) => {
		t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 7 - e) % 7), t.setUTCHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setUTCDate(e.getUTCDate() + t * 7);
	}, (e, t) => (t - e) / Ku);
}
function Ru(e, t, n, r, i, a) {
	let o = [
		[
			Yu,
			1,
			Hu
		],
		[
			Yu,
			5,
			5 * Hu
		],
		[
			Yu,
			15,
			15 * Hu
		],
		[
			Yu,
			30,
			30 * Hu
		],
		[
			a,
			1,
			Uu
		],
		[
			a,
			5,
			5 * Uu
		],
		[
			a,
			15,
			15 * Uu
		],
		[
			a,
			30,
			30 * Uu
		],
		[
			i,
			1,
			Wu
		],
		[
			i,
			3,
			3 * Wu
		],
		[
			i,
			6,
			6 * Wu
		],
		[
			i,
			12,
			12 * Wu
		],
		[
			r,
			1,
			Gu
		],
		[
			r,
			2,
			2 * Gu
		],
		[
			n,
			1,
			Ku
		],
		[
			t,
			1,
			qu
		],
		[
			t,
			3,
			3 * qu
		],
		[
			e,
			1,
			Ju
		]
	];
	function s(e, t, n) {
		let r = t < e;
		r && ([e, t] = [t, e]);
		let i = n && typeof n.range == "function" ? n : c(e, t, n), a = i ? i.range(e, +t + 1) : [];
		return r ? a.reverse() : a;
	}
	function c(t, n, r) {
		let i = Math.abs(n - t) / r, a = kl(([, , e]) => e).right(o, i);
		if (a === o.length) return e.every(Kl(t / Ju, n / Ju, r));
		if (a === 0) return Vu.every(Math.max(Kl(t, n, r), 1));
		let [s, c] = o[i / o[a - 1][2] < o[a][2] / i ? a - 1 : a];
		return s.every(c);
	}
	return [s, c];
}
var zu, Bu, Vu, Hu, Uu, Wu, Gu, Ku, qu, Ju, Yu, Xu, Zu, Qu, $u, ed, td, nd, rd, id, ad, od, sd, cd, ld, ud, dd, fd, pd, md, hd, gd, _d, vd, yd, bd, xd, Sd, Cd, wd, Td = t((() => {
	du(), zu = /* @__PURE__ */ new Date(), Bu = /* @__PURE__ */ new Date(), Vu = Fu(() => {}, (e, t) => {
		e.setTime(+e + t);
	}, (e, t) => t - e), Vu.every = (e) => (e = Math.floor(e), !isFinite(e) || !(e > 0) ? null : e > 1 ? Fu((t) => {
		t.setTime(Math.floor(t / e) * e);
	}, (t, n) => {
		t.setTime(+t + n * e);
	}, (t, n) => (n - t) / e) : Vu), Vu.range, Hu = 1e3, Uu = Hu * 60, Wu = Uu * 60, Gu = Wu * 24, Ku = Gu * 7, qu = Gu * 30, Ju = Gu * 365, Yu = Fu((e) => {
		e.setTime(e - e.getMilliseconds());
	}, (e, t) => {
		e.setTime(+e + t * Hu);
	}, (e, t) => (t - e) / Hu, (e) => e.getUTCSeconds()), Yu.range, Xu = Fu((e) => {
		e.setTime(e - e.getMilliseconds() - e.getSeconds() * Hu);
	}, (e, t) => {
		e.setTime(+e + t * Uu);
	}, (e, t) => (t - e) / Uu, (e) => e.getMinutes()), Xu.range, Zu = Fu((e) => {
		e.setUTCSeconds(0, 0);
	}, (e, t) => {
		e.setTime(+e + t * Uu);
	}, (e, t) => (t - e) / Uu, (e) => e.getUTCMinutes()), Zu.range, Qu = Fu((e) => {
		e.setTime(e - e.getMilliseconds() - e.getSeconds() * Hu - e.getMinutes() * Uu);
	}, (e, t) => {
		e.setTime(+e + t * Wu);
	}, (e, t) => (t - e) / Wu, (e) => e.getHours()), Qu.range, $u = Fu((e) => {
		e.setUTCMinutes(0, 0, 0);
	}, (e, t) => {
		e.setTime(+e + t * Wu);
	}, (e, t) => (t - e) / Wu, (e) => e.getUTCHours()), $u.range, ed = Fu((e) => e.setHours(0, 0, 0, 0), (e, t) => e.setDate(e.getDate() + t), (e, t) => (t - e - (t.getTimezoneOffset() - e.getTimezoneOffset()) * Uu) / Gu, (e) => e.getDate() - 1), ed.range, td = Fu((e) => {
		e.setUTCHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setUTCDate(e.getUTCDate() + t);
	}, (e, t) => (t - e) / Gu, (e) => e.getUTCDate() - 1), td.range, nd = Fu((e) => {
		e.setUTCHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setUTCDate(e.getUTCDate() + t);
	}, (e, t) => (t - e) / Gu, (e) => Math.floor(e / Gu)), nd.range, rd = Iu(0), id = Iu(1), ad = Iu(2), od = Iu(3), sd = Iu(4), cd = Iu(5), ld = Iu(6), rd.range, id.range, ad.range, od.range, sd.range, cd.range, ld.range, ud = Lu(0), dd = Lu(1), fd = Lu(2), pd = Lu(3), md = Lu(4), hd = Lu(5), gd = Lu(6), ud.range, dd.range, fd.range, pd.range, md.range, hd.range, gd.range, _d = Fu((e) => {
		e.setDate(1), e.setHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setMonth(e.getMonth() + t);
	}, (e, t) => t.getMonth() - e.getMonth() + (t.getFullYear() - e.getFullYear()) * 12, (e) => e.getMonth()), _d.range, vd = Fu((e) => {
		e.setUTCDate(1), e.setUTCHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setUTCMonth(e.getUTCMonth() + t);
	}, (e, t) => t.getUTCMonth() - e.getUTCMonth() + (t.getUTCFullYear() - e.getUTCFullYear()) * 12, (e) => e.getUTCMonth()), vd.range, yd = Fu((e) => {
		e.setMonth(0, 1), e.setHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setFullYear(e.getFullYear() + t);
	}, (e, t) => t.getFullYear() - e.getFullYear(), (e) => e.getFullYear()), yd.every = (e) => !isFinite(e = Math.floor(e)) || !(e > 0) ? null : Fu((t) => {
		t.setFullYear(Math.floor(t.getFullYear() / e) * e), t.setMonth(0, 1), t.setHours(0, 0, 0, 0);
	}, (t, n) => {
		t.setFullYear(t.getFullYear() + n * e);
	}), yd.range, bd = Fu((e) => {
		e.setUTCMonth(0, 1), e.setUTCHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setUTCFullYear(e.getUTCFullYear() + t);
	}, (e, t) => t.getUTCFullYear() - e.getUTCFullYear(), (e) => e.getUTCFullYear()), bd.every = (e) => !isFinite(e = Math.floor(e)) || !(e > 0) ? null : Fu((t) => {
		t.setUTCFullYear(Math.floor(t.getUTCFullYear() / e) * e), t.setUTCMonth(0, 1), t.setUTCHours(0, 0, 0, 0);
	}, (t, n) => {
		t.setUTCFullYear(t.getUTCFullYear() + n * e);
	}), bd.range, [xd, Sd] = Ru(bd, vd, ud, nd, $u, Zu), [Cd, wd] = Ru(yd, _d, rd, ed, Qu, Xu);
}));
// node_modules/d3-time-format/dist/d3-time-format.mjs
function Ed(e) {
	if (0 <= e.y && e.y < 100) {
		var t = new Date(-1, e.m, e.d, e.H, e.M, e.S, e.L);
		return t.setFullYear(e.y), t;
	}
	return new Date(e.y, e.m, e.d, e.H, e.M, e.S, e.L);
}
function Dd(e) {
	if (0 <= e.y && e.y < 100) {
		var t = new Date(Date.UTC(-1, e.m, e.d, e.H, e.M, e.S, e.L));
		return t.setUTCFullYear(e.y), t;
	}
	return new Date(Date.UTC(e.y, e.m, e.d, e.H, e.M, e.S, e.L));
}
function Od(e, t, n) {
	return {
		y: e,
		m: t,
		d: n,
		H: 0,
		M: 0,
		S: 0,
		L: 0
	};
}
function kd(e) {
	var t = e.dateTime, n = e.date, r = e.time, i = e.periods, a = e.days, o = e.shortDays, s = e.months, c = e.shortMonths, l = Md(i), u = Nd(i), d = Md(a), f = Nd(a), p = Md(o), m = Nd(o), h = Md(s), g = Nd(s), _ = Md(c), v = Nd(c), y = {
		a: ie,
		A: ae,
		b: oe,
		B: se,
		c: null,
		d: ef,
		e: ef,
		f: of,
		g: _f,
		G: yf,
		H: tf,
		I: nf,
		j: rf,
		L: af,
		m: sf,
		M: cf,
		p: ce,
		q: le,
		Q: Hf,
		s: Uf,
		S: lf,
		u: uf,
		U: df,
		V: pf,
		w: mf,
		W: hf,
		x: null,
		X: null,
		y: gf,
		Y: vf,
		Z: bf,
		"%": Vf
	}, b = {
		a: ue,
		A: de,
		b: fe,
		B: pe,
		c: null,
		d: xf,
		e: xf,
		f: Ef,
		g: Lf,
		G: zf,
		H: Sf,
		I: Cf,
		j: wf,
		L: Tf,
		m: Df,
		M: Of,
		p: me,
		q: he,
		Q: Hf,
		s: Uf,
		S: kf,
		u: Af,
		U: jf,
		V: Nf,
		w: Pf,
		W: Ff,
		x: null,
		X: null,
		y: If,
		Y: Rf,
		Z: Bf,
		"%": Vf
	}, x = {
		a: ee,
		A: E,
		b: D,
		B: O,
		c: te,
		d: Wd,
		e: Wd,
		f: Xd,
		g: Bd,
		G: zd,
		H: Kd,
		I: Kd,
		j: Gd,
		L: Yd,
		m: Ud,
		M: qd,
		p: T,
		q: Hd,
		Q: Qd,
		s: $d,
		S: Jd,
		u: Fd,
		U: Id,
		V: Ld,
		w: Pd,
		W: Rd,
		x: ne,
		X: re,
		y: Bd,
		Y: zd,
		Z: Vd,
		"%": Zd
	};
	y.x = S(n, y), y.X = S(r, y), y.c = S(t, y), b.x = S(n, b), b.X = S(r, b), b.c = S(t, b);
	function S(e, t) {
		return function(n) {
			var r = [], i = -1, a = 0, o = e.length, s, c, l;
			for (n instanceof Date || (n = /* @__PURE__ */ new Date(+n)); ++i < o;) e.charCodeAt(i) === 37 && (r.push(e.slice(a, i)), (c = Gf[s = e.charAt(++i)]) == null ? c = s === "e" ? " " : "0" : s = e.charAt(++i), (l = t[s]) && (s = l(n, c)), r.push(s), a = i + 1);
			return r.push(e.slice(a, i)), r.join("");
		};
	}
	function C(e, t) {
		return function(n) {
			var r = Od(1900, void 0, 1), i = w(r, e, n += "", 0), a, o;
			if (i != n.length) return null;
			if ("Q" in r) return new Date(r.Q);
			if ("s" in r) return new Date(r.s * 1e3 + ("L" in r ? r.L : 0));
			if (t && !("Z" in r) && (r.Z = 0), "p" in r && (r.H = r.H % 12 + r.p * 12), r.m === void 0 && (r.m = "q" in r ? r.q : 0), "V" in r) {
				if (r.V < 1 || r.V > 53) return null;
				"w" in r || (r.w = 1), "Z" in r ? (a = Dd(Od(r.y, 0, 1)), o = a.getUTCDay(), a = o > 4 || o === 0 ? dd.ceil(a) : dd(a), a = td.offset(a, (r.V - 1) * 7), r.y = a.getUTCFullYear(), r.m = a.getUTCMonth(), r.d = a.getUTCDate() + (r.w + 6) % 7) : (a = Ed(Od(r.y, 0, 1)), o = a.getDay(), a = o > 4 || o === 0 ? id.ceil(a) : id(a), a = ed.offset(a, (r.V - 1) * 7), r.y = a.getFullYear(), r.m = a.getMonth(), r.d = a.getDate() + (r.w + 6) % 7);
			} else ("W" in r || "U" in r) && ("w" in r || (r.w = "u" in r ? r.u % 7 : +("W" in r)), o = "Z" in r ? Dd(Od(r.y, 0, 1)).getUTCDay() : Ed(Od(r.y, 0, 1)).getDay(), r.m = 0, r.d = "W" in r ? (r.w + 6) % 7 + r.W * 7 - (o + 5) % 7 : r.w + r.U * 7 - (o + 6) % 7);
			return "Z" in r ? (r.H += r.Z / 100 | 0, r.M += r.Z % 100, Dd(r)) : Ed(r);
		};
	}
	function w(e, t, n, r) {
		for (var i = 0, a = t.length, o = n.length, s, c; i < a;) {
			if (r >= o) return -1;
			if (s = t.charCodeAt(i++), s === 37) {
				if (s = t.charAt(i++), c = x[s in Gf ? t.charAt(i++) : s], !c || (r = c(e, n, r)) < 0) return -1;
			} else if (s != n.charCodeAt(r++)) return -1;
		}
		return r;
	}
	function T(e, t, n) {
		var r = l.exec(t.slice(n));
		return r ? (e.p = u.get(r[0].toLowerCase()), n + r[0].length) : -1;
	}
	function ee(e, t, n) {
		var r = p.exec(t.slice(n));
		return r ? (e.w = m.get(r[0].toLowerCase()), n + r[0].length) : -1;
	}
	function E(e, t, n) {
		var r = d.exec(t.slice(n));
		return r ? (e.w = f.get(r[0].toLowerCase()), n + r[0].length) : -1;
	}
	function D(e, t, n) {
		var r = _.exec(t.slice(n));
		return r ? (e.m = v.get(r[0].toLowerCase()), n + r[0].length) : -1;
	}
	function O(e, t, n) {
		var r = h.exec(t.slice(n));
		return r ? (e.m = g.get(r[0].toLowerCase()), n + r[0].length) : -1;
	}
	function te(e, n, r) {
		return w(e, t, n, r);
	}
	function ne(e, t, r) {
		return w(e, n, t, r);
	}
	function re(e, t, n) {
		return w(e, r, t, n);
	}
	function ie(e) {
		return o[e.getDay()];
	}
	function ae(e) {
		return a[e.getDay()];
	}
	function oe(e) {
		return c[e.getMonth()];
	}
	function se(e) {
		return s[e.getMonth()];
	}
	function ce(e) {
		return i[+(e.getHours() >= 12)];
	}
	function le(e) {
		return 1 + ~~(e.getMonth() / 3);
	}
	function ue(e) {
		return o[e.getUTCDay()];
	}
	function de(e) {
		return a[e.getUTCDay()];
	}
	function fe(e) {
		return c[e.getUTCMonth()];
	}
	function pe(e) {
		return s[e.getUTCMonth()];
	}
	function me(e) {
		return i[+(e.getUTCHours() >= 12)];
	}
	function he(e) {
		return 1 + ~~(e.getUTCMonth() / 3);
	}
	return {
		format: function(e) {
			var t = S(e += "", y);
			return t.toString = function() {
				return e;
			}, t;
		},
		parse: function(e) {
			var t = C(e += "", !1);
			return t.toString = function() {
				return e;
			}, t;
		},
		utcFormat: function(e) {
			var t = S(e += "", b);
			return t.toString = function() {
				return e;
			}, t;
		},
		utcParse: function(e) {
			var t = C(e += "", !0);
			return t.toString = function() {
				return e;
			}, t;
		}
	};
}
function Ad(e, t, n) {
	var r = e < 0 ? "-" : "", i = (r ? -e : e) + "", a = i.length;
	return r + (a < n ? Array(n - a + 1).join(t) + i : i);
}
function jd(e) {
	return e.replace(Jf, "\\$&");
}
function Md(e) {
	return RegExp("^(?:" + e.map(jd).join("|") + ")", "i");
}
function Nd(e) {
	return new Map(e.map((e, t) => [e.toLowerCase(), t]));
}
function Pd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 1));
	return r ? (e.w = +r[0], n + r[0].length) : -1;
}
function Fd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 1));
	return r ? (e.u = +r[0], n + r[0].length) : -1;
}
function Id(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 2));
	return r ? (e.U = +r[0], n + r[0].length) : -1;
}
function Ld(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 2));
	return r ? (e.V = +r[0], n + r[0].length) : -1;
}
function Rd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 2));
	return r ? (e.W = +r[0], n + r[0].length) : -1;
}
function zd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 4));
	return r ? (e.y = +r[0], n + r[0].length) : -1;
}
function Bd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 2));
	return r ? (e.y = +r[0] + (+r[0] > 68 ? 1900 : 2e3), n + r[0].length) : -1;
}
function Vd(e, t, n) {
	var r = /^(Z)|([+-]\d\d)(?::?(\d\d))?/.exec(t.slice(n, n + 6));
	return r ? (e.Z = r[1] ? 0 : -(r[2] + (r[3] || "00")), n + r[0].length) : -1;
}
function Hd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 1));
	return r ? (e.q = r[0] * 3 - 3, n + r[0].length) : -1;
}
function Ud(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 2));
	return r ? (e.m = r[0] - 1, n + r[0].length) : -1;
}
function Wd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 2));
	return r ? (e.d = +r[0], n + r[0].length) : -1;
}
function Gd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 3));
	return r ? (e.m = 0, e.d = +r[0], n + r[0].length) : -1;
}
function Kd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 2));
	return r ? (e.H = +r[0], n + r[0].length) : -1;
}
function qd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 2));
	return r ? (e.M = +r[0], n + r[0].length) : -1;
}
function Jd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 2));
	return r ? (e.S = +r[0], n + r[0].length) : -1;
}
function Yd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 3));
	return r ? (e.L = +r[0], n + r[0].length) : -1;
}
function Xd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 6));
	return r ? (e.L = Math.floor(r[0] / 1e3), n + r[0].length) : -1;
}
function Zd(e, t, n) {
	var r = qf.exec(t.slice(n, n + 1));
	return r ? n + r[0].length : -1;
}
function Qd(e, t, n) {
	var r = Kf.exec(t.slice(n));
	return r ? (e.Q = +r[0], n + r[0].length) : -1;
}
function $d(e, t, n) {
	var r = Kf.exec(t.slice(n));
	return r ? (e.s = +r[0], n + r[0].length) : -1;
}
function ef(e, t) {
	return Ad(e.getDate(), t, 2);
}
function tf(e, t) {
	return Ad(e.getHours(), t, 2);
}
function nf(e, t) {
	return Ad(e.getHours() % 12 || 12, t, 2);
}
function rf(e, t) {
	return Ad(1 + ed.count(yd(e), e), t, 3);
}
function af(e, t) {
	return Ad(e.getMilliseconds(), t, 3);
}
function of(e, t) {
	return af(e, t) + "000";
}
function sf(e, t) {
	return Ad(e.getMonth() + 1, t, 2);
}
function cf(e, t) {
	return Ad(e.getMinutes(), t, 2);
}
function lf(e, t) {
	return Ad(e.getSeconds(), t, 2);
}
function uf(e) {
	var t = e.getDay();
	return t === 0 ? 7 : t;
}
function df(e, t) {
	return Ad(rd.count(yd(e) - 1, e), t, 2);
}
function ff(e) {
	var t = e.getDay();
	return t >= 4 || t === 0 ? sd(e) : sd.ceil(e);
}
function pf(e, t) {
	return e = ff(e), Ad(sd.count(yd(e), e) + (yd(e).getDay() === 4), t, 2);
}
function mf(e) {
	return e.getDay();
}
function hf(e, t) {
	return Ad(id.count(yd(e) - 1, e), t, 2);
}
function gf(e, t) {
	return Ad(e.getFullYear() % 100, t, 2);
}
function _f(e, t) {
	return e = ff(e), Ad(e.getFullYear() % 100, t, 2);
}
function vf(e, t) {
	return Ad(e.getFullYear() % 1e4, t, 4);
}
function yf(e, t) {
	var n = e.getDay();
	return e = n >= 4 || n === 0 ? sd(e) : sd.ceil(e), Ad(e.getFullYear() % 1e4, t, 4);
}
function bf(e) {
	var t = e.getTimezoneOffset();
	return (t > 0 ? "-" : (t *= -1, "+")) + Ad(t / 60 | 0, "0", 2) + Ad(t % 60, "0", 2);
}
function xf(e, t) {
	return Ad(e.getUTCDate(), t, 2);
}
function Sf(e, t) {
	return Ad(e.getUTCHours(), t, 2);
}
function Cf(e, t) {
	return Ad(e.getUTCHours() % 12 || 12, t, 2);
}
function wf(e, t) {
	return Ad(1 + td.count(bd(e), e), t, 3);
}
function Tf(e, t) {
	return Ad(e.getUTCMilliseconds(), t, 3);
}
function Ef(e, t) {
	return Tf(e, t) + "000";
}
function Df(e, t) {
	return Ad(e.getUTCMonth() + 1, t, 2);
}
function Of(e, t) {
	return Ad(e.getUTCMinutes(), t, 2);
}
function kf(e, t) {
	return Ad(e.getUTCSeconds(), t, 2);
}
function Af(e) {
	var t = e.getUTCDay();
	return t === 0 ? 7 : t;
}
function jf(e, t) {
	return Ad(ud.count(bd(e) - 1, e), t, 2);
}
function Mf(e) {
	var t = e.getUTCDay();
	return t >= 4 || t === 0 ? md(e) : md.ceil(e);
}
function Nf(e, t) {
	return e = Mf(e), Ad(md.count(bd(e), e) + (bd(e).getUTCDay() === 4), t, 2);
}
function Pf(e) {
	return e.getUTCDay();
}
function Ff(e, t) {
	return Ad(dd.count(bd(e) - 1, e), t, 2);
}
function If(e, t) {
	return Ad(e.getUTCFullYear() % 100, t, 2);
}
function Lf(e, t) {
	return e = Mf(e), Ad(e.getUTCFullYear() % 100, t, 2);
}
function Rf(e, t) {
	return Ad(e.getUTCFullYear() % 1e4, t, 4);
}
function zf(e, t) {
	var n = e.getUTCDay();
	return e = n >= 4 || n === 0 ? md(e) : md.ceil(e), Ad(e.getUTCFullYear() % 1e4, t, 4);
}
function Bf() {
	return "+0000";
}
function Vf() {
	return "%";
}
function Hf(e) {
	return +e;
}
function Uf(e) {
	return Math.floor(e / 1e3);
}
function Wf(e) {
	return Yf = kd(e), Xf = Yf.format, Zf = Yf.parse, Qf = Yf.utcFormat, $f = Yf.utcParse, Yf;
}
var Gf, Kf, qf, Jf, Yf, Xf, Zf, Qf, $f, ep, tp = t((() => {
	Td(), Gf = {
		"-": "",
		_: " ",
		0: "0"
	}, Kf = /^\s*\d+/, qf = /^%/, Jf = /[\\^$*+?|[\]().{}]/g, Wf({
		dateTime: "%x, %X",
		date: "%-m/%-d/%Y",
		time: "%-I:%M:%S %p",
		periods: ["AM", "PM"],
		days: [
			"Sunday",
			"Monday",
			"Tuesday",
			"Wednesday",
			"Thursday",
			"Friday",
			"Saturday"
		],
		shortDays: [
			"Sun",
			"Mon",
			"Tue",
			"Wed",
			"Thu",
			"Fri",
			"Sat"
		],
		months: [
			"January",
			"February",
			"March",
			"April",
			"May",
			"June",
			"July",
			"August",
			"September",
			"October",
			"November",
			"December"
		],
		shortMonths: [
			"Jan",
			"Feb",
			"Mar",
			"Apr",
			"May",
			"Jun",
			"Jul",
			"Aug",
			"Sep",
			"Oct",
			"Nov",
			"Dec"
		]
	}), ep = "%Y-%m-%dT%H:%M:%S.%LZ", Date.prototype.toISOString || Qf(ep), +/* @__PURE__ */ new Date("2000-01-01T00:00:00.000Z") || $f(ep);
}));
// node_modules/@layerstack/utils/dist/typeGuards.js
function np(e) {
	return e != null;
}
function rp(e) {
	return !!e && (e instanceof SVGElement || "ownerSVGElement" in e);
}
function ip(e) {
	return !!e && "createSVGPoint" in e;
}
function ap(e) {
	return !!e && "getScreenCTM" in e;
}
function op(e) {
	return !!e && "changedTouches" in e;
}
var X, sp, cp, Z, lp = t((() => {
	(function(e) {
		e[e.Custom = 1] = "Custom", e[e.Day = 10] = "Day", e[e.DayTime = 11] = "DayTime", e[e.TimeOnly = 15] = "TimeOnly", e[e.Hour = 16] = "Hour", e[e.Minute = 17] = "Minute", e[e.Second = 18] = "Second", e[e.Millisecond = 19] = "Millisecond", e[e.Week = 20] = "Week", e[e.WeekSun = 21] = "WeekSun", e[e.WeekMon = 22] = "WeekMon", e[e.WeekTue = 23] = "WeekTue", e[e.WeekWed = 24] = "WeekWed", e[e.WeekThu = 25] = "WeekThu", e[e.WeekFri = 26] = "WeekFri", e[e.WeekSat = 27] = "WeekSat", e[e.Month = 30] = "Month", e[e.MonthYear = 31] = "MonthYear", e[e.Quarter = 40] = "Quarter", e[e.CalendarYear = 50] = "CalendarYear", e[e.FiscalYearOctober = 60] = "FiscalYearOctober", e[e.BiWeek1 = 70] = "BiWeek1", e[e.BiWeek1Sun = 71] = "BiWeek1Sun", e[e.BiWeek1Mon = 72] = "BiWeek1Mon", e[e.BiWeek1Tue = 73] = "BiWeek1Tue", e[e.BiWeek1Wed = 74] = "BiWeek1Wed", e[e.BiWeek1Thu = 75] = "BiWeek1Thu", e[e.BiWeek1Fri = 76] = "BiWeek1Fri", e[e.BiWeek1Sat = 77] = "BiWeek1Sat", e[e.BiWeek2 = 80] = "BiWeek2", e[e.BiWeek2Sun = 81] = "BiWeek2Sun", e[e.BiWeek2Mon = 82] = "BiWeek2Mon", e[e.BiWeek2Tue = 83] = "BiWeek2Tue", e[e.BiWeek2Wed = 84] = "BiWeek2Wed", e[e.BiWeek2Thu = 85] = "BiWeek2Thu", e[e.BiWeek2Fri = 86] = "BiWeek2Fri", e[e.BiWeek2Sat = 87] = "BiWeek2Sat";
	})(X ||= {}), sp = {
		[X.Custom]: "custom",
		[X.Day]: "day",
		[X.DayTime]: "daytime",
		[X.TimeOnly]: "time",
		[X.Hour]: "hour",
		[X.Minute]: "minute",
		[X.Second]: "second",
		[X.Millisecond]: "millisecond",
		[X.WeekSun]: "week-sun",
		[X.WeekMon]: "week-mon",
		[X.WeekTue]: "week-tue",
		[X.WeekWed]: "week-wed",
		[X.WeekThu]: "week-thu",
		[X.WeekFri]: "week-fri",
		[X.WeekSat]: "week-sat",
		[X.Week]: "week",
		[X.Month]: "month",
		[X.MonthYear]: "month-year",
		[X.Quarter]: "quarter",
		[X.CalendarYear]: "year",
		[X.FiscalYearOctober]: "fiscal-year-october",
		[X.BiWeek1Sun]: "biweek1-sun",
		[X.BiWeek1Mon]: "biweek1-mon",
		[X.BiWeek1Tue]: "biweek1-tue",
		[X.BiWeek1Wed]: "biweek1-wed",
		[X.BiWeek1Thu]: "biweek1-thu",
		[X.BiWeek1Fri]: "biweek1-fri",
		[X.BiWeek1Sat]: "biweek1-sat",
		[X.BiWeek1]: "biweek1",
		[X.BiWeek2Sun]: "biweek2-sun",
		[X.BiWeek2Mon]: "biweek2-mon",
		[X.BiWeek2Tue]: "biweek2-tue",
		[X.BiWeek2Wed]: "biweek2-wed",
		[X.BiWeek2Thu]: "biweek2-thu",
		[X.BiWeek2Fri]: "biweek2-fri",
		[X.BiWeek2Sat]: "biweek2-sat",
		[X.BiWeek2]: "biweek2"
	}, (function(e) {
		e[e.Sunday = 0] = "Sunday", e[e.Monday = 1] = "Monday", e[e.Tuesday = 2] = "Tuesday", e[e.Wednesday = 3] = "Wednesday", e[e.Thursday = 4] = "Thursday", e[e.Friday = 5] = "Friday", e[e.Saturday = 6] = "Saturday";
	})(cp ||= {}), (function(e) {
		e.Year_numeric = "yyy", e.Year_2Digit = "yy", e.Month_long = "MMMM", e.Month_short = "MMM", e.Month_2Digit = "MM", e.Month_numeric = "M", e.Hour_numeric = "h", e.Hour_2Digit = "hh", e.Hour_wAMPM = "a", e.Hour_woAMPM = "aaaaaa", e.Minute_numeric = "m", e.Minute_2Digit = "mm", e.Second_numeric = "s", e.Second_2Digit = "ss", e.MiliSecond_3 = "SSS", e.DayOfMonth_numeric = "d", e.DayOfMonth_2Digit = "dd", e.DayOfMonth_withOrdinal = "do", e.DayOfWeek_narrow = "eeeee", e.DayOfWeek_long = "eeee", e.DayOfWeek_short = "eee";
	})(Z ||= {});
})), up = t((() => {
	Mr(), ul(), Mo(), Wi();
}));
// node_modules/@layerstack/utils/dist/dateInternal.js
function dp(e) {
	if (!e) return cp.Sunday;
	let t = new Intl.Locale(e);
	return ((t.weekInfo ?? t.getWeekInfo?.())?.firstDay ?? 0) % 7;
}
function fp(e) {
	let t = "", n = 0, r = [];
	for (; n < e.length;) {
		let i = !1;
		for (let a = Math.min(5, e.length - n); a >= 1; a--) {
			let o = e.substring(n, n + a);
			if (o in pp) {
				let e = pp[o];
				e === null ? (r.push(o), t += o) : t += e, n += a, i = !0;
				break;
			}
		}
		i || (t += e[n], n++);
	}
	return r.length > 0 && console.warn("Unsupported patterns:", [...new Set(r)]), t;
}
var pp, mp = t((() => {
	lp(), pp = {
		y: "%y",
		yy: "%y",
		yyyy: "%Y",
		Y: "%Y",
		M: "%m",
		MM: "%m",
		MMM: "%b",
		MMMM: "%B",
		L: "%m",
		LL: "%m",
		LLL: "%b",
		LLLL: "%B",
		w: null,
		ww: null,
		W: "%W",
		d: "%d",
		dd: "%d",
		D: "%j",
		DD: "%j",
		DDD: "%j",
		E: "%a",
		EE: "%a",
		EEE: "%a",
		EEEE: "%A",
		EEEEE: null,
		EEEEEE: null,
		e: "%u",
		ee: "%u",
		eee: "%a",
		eeee: "%A",
		c: "%u",
		cc: "%u",
		ccc: "%a",
		cccc: "%A",
		a: "%p",
		aa: "%p",
		aaa: "%p",
		aaaa: "%p",
		aaaaa: null,
		h: "%I",
		hh: "%I",
		H: "%H",
		HH: "%H",
		K: null,
		KK: null,
		k: null,
		kk: null,
		m: "%M",
		mm: "%M",
		s: "%S",
		ss: "%S",
		S: null,
		SS: null,
		SSS: null,
		A: null,
		z: "%Z",
		zz: "%Z",
		zzz: "%Z",
		zzzz: "%Z",
		Z: "%z",
		ZZ: "%z",
		ZZZ: "%z",
		ZZZZ: null,
		ZZZZZ: null,
		O: null,
		OOOO: null,
		v: null,
		vvvv: null,
		V: null,
		VV: null,
		VVV: null,
		VVVV: null,
		X: null,
		XX: null,
		XXX: null,
		XXXX: null,
		XXXXX: null,
		x: null,
		xx: null,
		xxx: null,
		xxxx: null,
		xxxxx: null,
		Q: null,
		QQ: null,
		QQQ: null,
		QQQQ: null,
		QQQQQ: null,
		q: null,
		qq: null,
		qqq: null,
		qqqq: null,
		qqqqq: null,
		G: null,
		GG: null,
		GGG: null,
		GGGG: null,
		GGGGG: null
	};
}));
// node_modules/@layerstack/utils/dist/locale.js
function hp(e, t = gp) {
	return e.formats?.dates?.ordinalSuffixes && (e.formats.dates.ordinalSuffixes = {
		one: "",
		two: "",
		few: "",
		other: "",
		zero: "",
		many: "",
		...e.formats.dates.ordinalSuffixes
	}), e.formats?.dates?.weekStartsOn === void 0 && (e = yu(e, { formats: { dates: { weekStartsOn: dp(e.locale) } } })), yu(e, t);
}
var gp, _p, vp = t((() => {
	up(), lp(), mp(), gp = {
		locale: "en",
		dictionary: {
			Ok: "Ok",
			Cancel: "Cancel",
			Date: {
				Start: "Start",
				End: "End",
				Empty: "Empty",
				Day: "Day",
				DayTime: "Day Time",
				Time: "Time",
				Hour: "Hour",
				Minute: "Minute",
				Second: "Second",
				Millisecond: "Millisecond",
				Week: "Week",
				BiWeek: "Bi-Week",
				Month: "Month",
				Quarter: "Quarter",
				CalendarYear: "Calendar Year",
				FiscalYearOct: "Fiscal Year (Oct)",
				PeriodDay: {
					Current: "Today",
					Last: "Yesterday",
					LastX: "Last {0} days"
				},
				PeriodWeek: {
					Current: "This week",
					Last: "Last week",
					LastX: "Last {0} weeks"
				},
				PeriodBiWeek: {
					Current: "This bi-week",
					Last: "Last bi-week",
					LastX: "Last {0} bi-weeks"
				},
				PeriodMonth: {
					Current: "This month",
					Last: "Last month",
					LastX: "Last {0} months"
				},
				PeriodQuarter: {
					Current: "This quarter",
					Last: "Last quarter",
					LastX: "Last {0} quarters"
				},
				PeriodQuarterSameLastyear: "Same quarter last year",
				PeriodYear: {
					Current: "This year",
					Last: "Last year",
					LastX: "Last {0} years"
				},
				PeriodFiscalYear: {
					Current: "This fiscal year",
					Last: "Last fiscal year",
					LastX: "Last {0} fiscal years"
				}
			}
		},
		formats: {
			numbers: { defaults: {
				currency: "USD",
				fractionDigits: 2,
				currencyDisplay: "symbol"
			} },
			dates: {
				baseParsing: "MM/dd/yyyy",
				weekStartsOn: cp.Sunday,
				ordinalSuffixes: {
					one: "st",
					two: "nd",
					few: "rd",
					other: "th"
				},
				presets: {
					day: {
						short: [Z.DayOfMonth_numeric, Z.Month_numeric],
						default: [
							Z.DayOfMonth_numeric,
							Z.Month_numeric,
							Z.Year_numeric
						],
						long: [
							Z.DayOfMonth_numeric,
							Z.Month_short,
							Z.Year_numeric
						]
					},
					dayTime: {
						short: [
							Z.DayOfMonth_numeric,
							Z.Month_numeric,
							Z.Year_numeric,
							Z.Hour_numeric,
							Z.Minute_numeric
						],
						default: [
							Z.DayOfMonth_numeric,
							Z.Month_numeric,
							Z.Year_numeric,
							Z.Hour_2Digit,
							Z.Minute_2Digit
						],
						long: [
							Z.DayOfMonth_numeric,
							Z.Month_numeric,
							Z.Year_numeric,
							Z.Hour_2Digit,
							Z.Minute_2Digit,
							Z.Second_2Digit
						]
					},
					timeOnly: {
						short: [Z.Hour_numeric, Z.Minute_numeric],
						default: [
							Z.Hour_2Digit,
							Z.Minute_2Digit,
							Z.Second_2Digit
						],
						long: [
							Z.Hour_2Digit,
							Z.Minute_2Digit,
							Z.Second_2Digit,
							Z.MiliSecond_3
						]
					},
					hour: {
						short: [Z.Hour_numeric],
						default: [Z.Hour_numeric],
						long: [Z.Hour_2Digit]
					},
					minute: {
						short: [Z.Hour_numeric, Z.Minute_numeric],
						default: [Z.Hour_numeric, Z.Minute_numeric],
						long: [Z.Hour_2Digit, Z.Minute_2Digit]
					},
					second: {
						short: [
							Z.Hour_numeric,
							Z.Minute_numeric,
							Z.Second_numeric
						],
						default: [
							Z.Hour_numeric,
							Z.Minute_numeric,
							Z.Second_numeric
						],
						long: [
							Z.Hour_2Digit,
							Z.Minute_2Digit,
							Z.Second_2Digit
						]
					},
					millisecond: {
						short: [
							Z.Hour_numeric,
							Z.Minute_numeric,
							Z.Second_numeric,
							Z.MiliSecond_3
						],
						default: [
							Z.Hour_numeric,
							Z.Minute_numeric,
							Z.Second_numeric,
							Z.MiliSecond_3
						],
						long: [
							Z.Hour_2Digit,
							Z.Minute_2Digit,
							Z.Second_2Digit,
							Z.MiliSecond_3
						]
					},
					week: {
						short: [Z.DayOfMonth_numeric, Z.Month_numeric],
						default: [
							Z.DayOfMonth_numeric,
							Z.Month_numeric,
							Z.Year_numeric
						],
						long: [
							Z.DayOfMonth_numeric,
							Z.Month_numeric,
							Z.Year_numeric
						]
					},
					month: {
						short: Z.Month_short,
						default: Z.Month_long,
						long: [Z.Month_long, Z.Year_numeric]
					},
					monthsYear: {
						short: [Z.Month_short, Z.Year_2Digit],
						default: [Z.Month_long, Z.Year_numeric],
						long: [Z.Month_long, Z.Year_numeric]
					},
					year: {
						short: Z.Year_2Digit,
						default: Z.Year_numeric,
						long: Z.Year_numeric
					}
				}
			}
		}
	}, _p = hp({ locale: "en" });
}));
// node_modules/@layerstack/utils/dist/date.js
function yp(e) {
	let t = xu(sp).find((t) => t[1] === e);
	return parseInt(String(t?.[0] ?? "0"));
}
function bp(e = /* @__PURE__ */ new Date(), t) {
	if (e === null) return NaN;
	let n = t && t.startMonth || 10, r = t?.utc ? e.getUTCMonth() : e.getMonth(), i = t?.utc ? e.getUTCFullYear() : e.getFullYear();
	return r >= n - 1 ? i + 1 : i;
}
function xp(e, t, n, r) {
	let i = r?.utc ? "utcDay" : "day", a = Lp(i, (r?.utc ? Bp : zp)[t - 1], n);
	return Lp(i, a, Math.floor(Rp(i, a, e) / 14) * 14);
}
function Sp(e, t, n, r) {
	return Lp(r?.utc ? "utcDay" : "day", xp(e, t, n, r), 13);
}
function Cp(e, t = !1) {
	switch (e) {
		case cp.Sunday: return t ? ud : rd;
		case cp.Monday: return t ? dd : id;
		case cp.Tuesday: return t ? fd : ad;
		case cp.Wednesday: return t ? pd : od;
		case cp.Thursday: return t ? md : sd;
		case cp.Friday: return t ? hd : cd;
		case cp.Saturday: return t ? gd : ld;
	}
}
function wp(e, t, n) {
	return Fp(Cp(t, n?.utc), e);
}
function Tp(e, t, n) {
	return Ip(Cp(t, n?.utc), e);
}
function Ep(e, t, n, r) {
	let { locale: i, formats: { dates: { ordinalSuffixes: a } } } = e, o = r?.utc ? "UTC" : void 0;
	function s(e, n = !1) {
		if (n) {
			let n = new Intl.PluralRules(i, { type: "ordinal" });
			return e.formatToParts(t).map((e) => {
				if (e.type === "day") {
					let t = n.select(parseInt(e.value, 10)), r = a[t];
					return `${e.value}${r}`;
				}
				return e.value;
			}).join("");
		}
		return e.format(t);
	}
	if (typeof n != "string" && !Array.isArray(n)) return s(new Intl.DateTimeFormat(i, {
		timeZone: o,
		...n
	}), n.withOrdinal);
	let c = Array.isArray(n) ? n.join("") : n;
	return s(new Intl.DateTimeFormat(i, {
		timeZone: o,
		year: c.includes(Z.Year_numeric) ? "numeric" : c.includes(Z.Year_2Digit) ? "2-digit" : void 0,
		month: c.includes(Z.Month_long) ? "long" : c.includes(Z.Month_short) ? "short" : c.includes(Z.Month_2Digit) ? "2-digit" : c.includes(Z.Month_numeric) ? "numeric" : void 0,
		day: c.includes(Z.DayOfMonth_2Digit) ? "2-digit" : c.includes(Z.DayOfMonth_numeric) ? "numeric" : void 0,
		hour: c.includes(Z.Hour_2Digit) ? "2-digit" : c.includes(Z.Hour_numeric) ? "numeric" : void 0,
		hour12: c.includes(Z.Hour_woAMPM) ? !1 : c.includes(Z.Hour_wAMPM) ? !0 : void 0,
		minute: c.includes(Z.Minute_2Digit) ? "2-digit" : c.includes(Z.Minute_numeric) ? "numeric" : void 0,
		second: c.includes(Z.Second_2Digit) ? "2-digit" : c.includes(Z.Second_numeric) ? "numeric" : void 0,
		fractionalSecondDigits: c.includes(Z.MiliSecond_3) ? 3 : void 0,
		weekday: c.includes(Z.DayOfWeek_narrow) ? "narrow" : c.includes(Z.DayOfWeek_long) ? "long" : c.includes(Z.DayOfWeek_short) ? "short" : void 0
	}), c.includes(Z.DayOfMonth_withOrdinal));
}
function Dp(e, t, n, r, i = void 0, a) {
	let o = i === void 0 ? wp(t, n, a) : xp(t, i, n, a), s = i === void 0 ? Tp(t, n, a) : Sp(t, i, n, a);
	return Ep(e, o, r, a) + " - " + Ep(e, s, r, a);
}
function Op(e, t) {
	return t === X.Week ? t = [
		X.WeekSun,
		X.WeekMon,
		X.WeekTue,
		X.WeekWed,
		X.WeekThu,
		X.WeekFri,
		X.WeekSat
	][e] : t === X.BiWeek1 ? t = [
		X.BiWeek1Sun,
		X.BiWeek1Mon,
		X.BiWeek1Tue,
		X.BiWeek1Wed,
		X.BiWeek1Thu,
		X.BiWeek1Fri,
		X.BiWeek1Sat
	][e] : t === X.BiWeek2 && (t = [
		X.BiWeek2Sun,
		X.BiWeek2Mon,
		X.BiWeek2Tue,
		X.BiWeek2Wed,
		X.BiWeek2Thu,
		X.BiWeek2Fri,
		X.BiWeek2Sat
	][e]), t;
}
function kp(e, t, n, r = {}) {
	if (typeof t == "string" && (t = Np(t)), t == null || isNaN(t)) return "";
	let i = r.weekStartsOn ?? e.formats.dates.weekStartsOn, { day: a, dayTime: o, timeOnly: s, hour: c, minute: l, second: u, millisecond: d, week: f, month: p, monthsYear: m, year: h } = e.formats.dates.presets;
	n = typeof n == "string" ? yp(n) : n ?? X.Day, n = Op(i, n) ?? n;
	function g(e) {
		return r.variant === "custom" ? r.custom ?? e.default : r.custom && !r.variant ? r.custom : e[r.variant ?? "default"];
	}
	let _ = t, v = { utc: r.utc }, y = (t, n) => Ep(e, t, n, v), b = (t, n, r) => Dp(e, _, t, n, r, v);
	switch (n) {
		case X.Custom: return y(t, r.custom);
		case X.Day: return y(t, g(a));
		case X.DayTime: return y(t, g(o));
		case X.TimeOnly: return y(t, g(s));
		case X.Hour: return y(t, g(c));
		case X.Minute: return y(t, g(l));
		case X.Second: return y(t, g(u));
		case X.Millisecond: return y(t, g(d));
		case X.Week:
		case X.WeekSun: return b(0, g(f));
		case X.WeekMon: return b(1, g(f));
		case X.WeekTue: return b(2, g(f));
		case X.WeekWed: return b(3, g(f));
		case X.WeekThu: return b(4, g(f));
		case X.WeekFri: return b(5, g(f));
		case X.WeekSat: return b(6, g(f));
		case X.Month: return y(t, g(p));
		case X.MonthYear: return y(t, g(m));
		case X.Quarter: return [y(Fp(r.utc ? "utcQuarter" : "quarter", t), g(p)), y(Ip(r.utc ? "utcQuarter" : "quarter", t), g(m))].join(" - ");
		case X.CalendarYear: return y(t, g(h));
		case X.FiscalYearOctober:
			let e = bp(t, v);
			return y(r.utc ? new Date(Date.UTC(e, 0, 1)) : new Date(e, 0, 1), g(h));
		case X.BiWeek1:
		case X.BiWeek1Sun: return b(0, g(f), 1);
		case X.BiWeek1Mon: return b(1, g(f), 1);
		case X.BiWeek1Tue: return b(2, g(f), 1);
		case X.BiWeek1Wed: return b(3, g(f), 1);
		case X.BiWeek1Thu: return b(4, g(f), 1);
		case X.BiWeek1Fri: return b(5, g(f), 1);
		case X.BiWeek1Sat: return b(6, g(f), 1);
		case X.BiWeek2:
		case X.BiWeek2Sun: return b(0, g(f), 2);
		case X.BiWeek2Mon: return b(1, g(f), 2);
		case X.BiWeek2Tue: return b(2, g(f), 2);
		case X.BiWeek2Wed: return b(3, g(f), 2);
		case X.BiWeek2Thu: return b(4, g(f), 2);
		case X.BiWeek2Fri: return b(5, g(f), 2);
		case X.BiWeek2Sat: return b(6, g(f), 2);
		default: return t.toISOString();
	}
}
function Ap(e) {
	e = e instanceof Date ? e : typeof e == "string" ? new Date(e) : /* @__PURE__ */ new Date();
	let t = new Date(e.getUTCFullYear(), e.getUTCMonth(), e.getUTCDate(), e.getUTCHours(), e.getUTCMinutes(), e.getUTCSeconds(), e.getUTCMilliseconds());
	return t.setFullYear(e.getUTCFullYear()), t;
}
function jp(e) {
	return Vp.test(e);
}
function Mp(e) {
	return jp(e) && e.includes("T");
}
function Np(e, t) {
	if (t) {
		let n = t;
		return t.includes("%") || (n = fp(t)), Zf(n)(e) ?? /* @__PURE__ */ new Date("Invalid Date");
	}
	if (!jp(e)) return /* @__PURE__ */ new Date("Invalid Date");
	if (Mp(e)) return new Date(e);
	let [n, r] = e.split("T"), [i, a, o] = n.split("-").map(Number);
	if (r) {
		let [e, t, n] = r.split(":").map(Number);
		return new Date(i, a - 1, o, e, t, n);
	}
	return new Date(i, a - 1, o);
}
function Pp(e) {
	switch (e) {
		case "millisecond": return Vu;
		case "second": return Yu;
		case "minute": return Xu;
		case "hour": return Qu;
		case "day": return ed;
		case "week": return rd;
		case "month": return _d;
		case "quarter": return Hp;
		case "year": return yd;
		case "utcMillisecond": return Vu;
		case "utcSecond": return Yu;
		case "utcMinute": return Zu;
		case "utcHour": return $u;
		case "utcDay": return td;
		case "utcWeek": return ud;
		case "utcMonth": return vd;
		case "utcQuarter": return Up;
		case "utcYear": return bd;
	}
}
function Fp(e, t) {
	return e = typeof e == "string" ? Pp(e) : e, t === void 0 ? (t) => new Date(e.floor(t)) : new Date(e.floor(t));
}
function Ip(e, t) {
	return e = typeof e == "string" ? Pp(e) : e, t === void 0 ? (t) => /* @__PURE__ */ new Date(e.offset(e.floor(t), 1).getTime() - 1) : /* @__PURE__ */ new Date(e.offset(e.floor(t), 1).getTime() - 1);
}
function Lp(e, t, n) {
	return e = typeof e == "string" ? Pp(e) : e, e.offset(t, n);
}
function Rp(e, t, n) {
	return e = typeof e == "string" ? Pp(e) : e, t === void 0 || n === void 0 ? (t, n) => e.count(t, n) : e.count(t, n);
}
var zp, Bp, Vp, Hp, Up, Wp = t((() => {
	Td(), tp(), Pu(), lp(), vp(), mp(), lp(), zp = [/* @__PURE__ */ new Date("1799-12-22T00:00"), /* @__PURE__ */ new Date("1799-12-15T00:00")], Bp = [new Date(Date.UTC(1799, 11, 22)), new Date(Date.UTC(1799, 11, 15))], Vp = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+|)?(Z|(-|\+)\d{2}:\d{2}?)?)?)?$/, Hp = Fu((e) => {
		e.setMonth(e.getMonth() - e.getMonth() % 3, 1), e.setHours(0, 0, 0, 0);
	}, (e, t) => e.setMonth(e.getMonth() + t * 3, 1), (e, t) => (t.getTime() - e.getTime()) / 7776e6, (e) => e.getMonth()), Up = Fu((e) => {
		e.setUTCMonth(e.getUTCMonth() - e.getUTCMonth() % 3, 1), e.setUTCHours(0, 0, 0, 0);
	}, (e, t) => e.setUTCMonth(e.getUTCMonth() + t * 3, 1), (e, t) => (t.getTime() - e.getTime()) / 7776e6, (e) => e.getUTCMonth());
}));
// node_modules/@layerstack/utils/dist/dom.js
function Gp(e, t) {
	if (t ||= e.currentTarget ?? e.target, !t || !e) return {
		x: 0,
		y: 0
	};
	let n = Kp(e), r = rp(t) ? t.ownerSVGElement : t, i = ap(r) ? r.getScreenCTM() : null;
	if (ip(r) && i) {
		let e = r.createSVGPoint();
		return e.x = n.x, e.y = n.y, e = e.matrixTransform(i.inverse()), {
			x: e.x,
			y: e.y
		};
	}
	let a = t.getBoundingClientRect();
	return {
		x: n.x - a.left - t.clientLeft,
		y: n.y - a.top - t.clientTop
	};
}
function Kp(e) {
	return e ? op(e) ? e.changedTouches.length > 0 ? {
		x: e.changedTouches[0].clientX,
		y: e.changedTouches[0].clientY
	} : {
		x: 0,
		y: 0
	} : {
		x: e.clientX,
		y: e.clientY
	} : {
		x: 0,
		y: 0
	};
}
var qp = t((() => {}));
// node_modules/@layerstack/utils/dist/number.js
function Jp(e, t) {
	let { numbers: n } = e.formats, r = t && t != "none" ? n[t] : {};
	return {
		...n.defaults,
		...r
	};
}
function Yp(e, t, n, r = {}) {
	if (t == null) return "";
	if (n === "none") return `${t}`;
	n ??= Number.isInteger(t) ? "integer" : "decimal";
	let i = Jp(e, n), a = Intl.NumberFormat(e.locale, {
		...i,
		...n !== "default" && { style: n },
		minimumFractionDigits: r.fractionDigits ?? i.fractionDigits,
		maximumFractionDigits: r.fractionDigits ?? i.fractionDigits,
		...Ou(r),
		...n === "currencyRound" && {
			style: "currency",
			minimumFractionDigits: 0,
			maximumFractionDigits: 0
		},
		...n === "percentRound" && {
			style: "percent",
			minimumFractionDigits: 0,
			maximumFractionDigits: 0
		},
		...n === "metric" && {
			style: "decimal",
			notation: "compact",
			minimumFractionDigits: 0
		},
		...n === "integer" && {
			style: "decimal",
			minimumFractionDigits: 0,
			maximumFractionDigits: 0
		}
	}).format(t), o = r.suffix ?? "";
	return o && Math.abs(t) >= 2 && r.suffixExtraIfMany !== "" && (o += r.suffixExtraIfMany ?? "s"), `${a}${o}`;
}
function Xp(e, t, n) {
	return e < t ? t : e > n ? n : e;
}
function Zp(e, t) {
	return Number(e.toFixed(t));
}
var Qp = t((() => {
	vp(), ju();
})), $p, em, tm = t((() => {
	Wp(), Qp(), (function(e) {
		e[e.Year = 0] = "Year", e[e.Day = 1] = "Day", e[e.Hour = 2] = "Hour", e[e.Minute = 3] = "Minute", e[e.Second = 4] = "Second", e[e.Millisecond = 5] = "Millisecond";
	})($p ||= {}), em = class {
		#e = 0;
		#t = 0;
		#n = 0;
		#r = 0;
		#i = 0;
		#a = 0;
		constructor(e = {}) {
			let t = typeof e.start == "string" ? Np(e.start) : e.start, n = typeof e.end == "string" ? Np(e.end) : e.end, r = t ? Math.abs(Number(n || /* @__PURE__ */ new Date()) - Number(t)) : void 0;
			if (Number.isFinite(r) || e.duration != null) {
				if (this.#e = e.duration?.milliseconds ?? r ?? 0, this.#t = e.duration?.seconds ?? 0, this.#n = e.duration?.minutes ?? 0, this.#r = e.duration?.hours ?? 0, this.#i = e.duration?.days ?? 0, this.#a = e.duration?.years ?? 0, this.#e >= 1e3) {
					let e = (this.#e - this.#e % 1e3) / 1e3;
					this.#t += e, this.#e -= e * 1e3;
				}
				if (this.#t >= 60) {
					let e = (this.#t - this.#t % 60) / 60;
					this.#n += e, this.#t -= e * 60;
				}
				if (this.#n >= 60) {
					let e = (this.#n - this.#n % 60) / 60;
					this.#r += e, this.#n -= e * 60;
				}
				if (this.#r >= 24) {
					let e = (this.#r - this.#r % 24) / 24;
					this.#i += e, this.#r -= e * 24;
				}
				if (this.#i >= 365) {
					let e = (this.#i - this.#i % 365) / 365;
					this.#a += e, this.#i -= e * 365;
				}
			}
		}
		get years() {
			return this.#a;
		}
		get days() {
			return this.#i;
		}
		get hours() {
			return this.#r;
		}
		get minutes() {
			return this.#n;
		}
		get seconds() {
			return this.#t;
		}
		get milliseconds() {
			return this.#e;
		}
		valueOf() {
			return this.#e + this.#t * 1e3 + this.#n * 60 * 1e3 + this.#r * 60 * 60 * 1e3 + this.#i * 24 * 60 * 60 * 1e3 + this.#a * 365 * 24 * 60 * 60 * 1e3;
		}
		toJSON() {
			return {
				years: this.#a,
				days: this.#i,
				hours: this.#r,
				minutes: this.#n,
				seconds: this.#t,
				milliseconds: this.#e
			};
		}
		format(e = {}) {
			let { minUnits: t = 99, totalUnits: n = 99, fractional: r = !1, variant: i = "short" } = e, a = [], o = i === "short" ? [
				"y",
				"d",
				"h",
				"m",
				"s",
				"ms"
			] : [
				"years",
				"days",
				"hours",
				"minutes",
				"seconds",
				"milliseconds"
			], s = [
				this.years,
				this.days,
				this.hours,
				this.minutes,
				this.seconds,
				this.milliseconds
			].filter((e, n) => n <= t);
			for (let [e, t] of s.entries()) {
				if (a.length >= n) break;
				let c = o[e], l = e === s.length - 1 || t !== 0 && a.length + 1 >= n;
				if (r && l) switch (e) {
					case $p.Millisecond: break;
					case $p.Second:
						t += Zp(this.milliseconds / 1e3, 2);
						break;
					case $p.Minute:
						t += Zp(this.seconds / 60, 2);
						break;
					case $p.Hour:
						t += Zp(this.minutes / 60, 2);
						break;
					case $p.Day:
						t += Zp(this.hours / 24, 2);
						break;
					case $p.Year: t += Zp(this.days / 365, 2);
				}
				if (t !== 0 || a.length === 0 && l) switch (i) {
					case "short":
						a.push(t + c);
						break;
					case "long": t === 1 && (c = c.slice(0, -1)), a.push(t + " " + c);
				}
			}
			return a.join(i === "long" ? " and " : " ");
		}
		toString() {
			return this.format();
		}
		toISOString() {
			let e = "P";
			return this.#a && (e += this.#a + "Y"), this.#i && (e += this.#i + "D"), (this.#r || this.#n || this.#t || this.#e) && (e += "T"), this.#r && (e += this.#r + "H"), this.#n && (e += this.#n + "M"), (this.#t || this.#e) && (e += this.#t, this.#e && (e += "." + this.#e), e += "S"), e === "P" && (e = "PT0S"), e;
		}
	};
}));
// node_modules/@layerstack/utils/dist/format.js
function nm(e, t, n) {
	return typeof t == "object" ? rm(t.locale ? hp({ locale: t.locale }) : _p, e, t.type, t.options) : rm(_p, e, t, n);
}
function rm(e, t, n, r) {
	let i = n && typeof n == "object" && "type" in n ? n.type : n, a = n && typeof n == "object" && "type" in n && "options" in n ? n.options : r;
	return typeof i == "function" ? i(t) : t instanceof Date || jp(t) || i && (i in X || Object.values(sp).includes(i)) ? kp(e, t, i, a) : typeof t == "number" ? Yp(e, t, i, a) : typeof t == "string" ? t : t == null ? "" : `${t}`;
}
var im = t((() => {
	Wp(), Qp(), vp(), lp();
})), am = t((() => {
	Wp();
})), om, sm = t((() => {
	om = typeof window < "u";
})), cm, lm, um = t((() => {
	sm(), cm = [
		"TRACE",
		"DEBUG",
		"INFO",
		"WARN",
		"ERROR"
	], lm = class {
		name;
		constructor(e) {
			this.name = e;
		}
		trace(...e) {
			this.log("TRACE", ...e);
		}
		debug(...e) {
			this.log("DEBUG", ...e);
		}
		info(...e) {
			this.log("INFO", ...e);
		}
		warn(...e) {
			this.log("WARN", ...e);
		}
		error(...e) {
			this.log("ERROR", ...e);
		}
		log(e, ...t) {
			let n = (om ? localStorage.getItem("logger")?.split(",").map((e) => e.split(":")) ?? [] : []).find((e) => e[0] === this.name);
			if (n != null && cm.indexOf(e) >= cm.indexOf(n[1] ?? "DEBUG")) switch (e) {
				case "TRACE":
					console.trace(`%c${this.name} %c${e}`, "color: hsl(200deg, 10%, 50%)", "color: hsl(200deg, 40%, 50%)", ...t);
					break;
				case "DEBUG":
					console.log(`%c${this.name} %c${e}`, "color: hsl(200deg, 10%, 50%)", "color: hsl(200deg, 40%, 50%)", ...t);
					break;
				case "INFO":
					console.log(`%c${this.name} %c${e}`, "color: hsl(200deg, 10%, 50%)", "color: hsl(60deg, 100%, 50%)", ...t);
					break;
				case "WARN":
					console.warn(`%c${this.name} %c${e}`, "color: hsl(200deg, 10%, 50%)", "color: hsl(30deg, 100%, 50%)", ...t);
					break;
				case "ERROR": console.warn(`%c${this.name} %c${e}`, "color: hsl(200deg, 10%, 50%)", "color: hsl(0deg, 100%, 50%)", ...t);
			}
		}
	};
}));
// node_modules/@layerstack/utils/dist/sort.js
function dm(e, t = "asc") {
	let n = t === "asc" ? 1 : -1;
	return (t, r) => {
		let i = Eu(e), a = i(t), o = i(r);
		return a == null || o == null ? a == null && o != null ? -n : a != null && o == null ? n : 0 : a < o ? -n : a > o ? n : 0;
	};
}
var fm = t((() => {
	ju();
})), pm = t((() => {
	Wp(), lp();
})), mm = t((() => {
	am(), ju();
})), hm = t((() => {
	wu();
})), gm = t((() => {
	Pu(), Wp(), lp(), lp(), qp(), tm(), im(), am(), um(), Qp(), ju(), fm(), wu(), pm(), sm(), vp(), du(), mm(), hm();
}));
// node_modules/d3-color/dist/d3-color.mjs
function _m(e, t, n) {
	e.prototype = t.prototype = n, n.constructor = e;
}
function vm(e, t) {
	var n = Object.create(e.prototype);
	for (var r in t) n[r] = t[r];
	return n;
}
function ym() {}
function bm() {
	return this.rgb().formatHex();
}
function xm() {
	return this.rgb().formatHex8();
}
function Sm() {
	return Lm(this).formatHsl();
}
function Cm() {
	return this.rgb().formatRgb();
}
function wm(e) {
	var t, n;
	return e = (e + "").trim().toLowerCase(), (t = ch.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? Tm(t) : n === 3 ? new km(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? Em(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? Em(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = lh.exec(e)) ? new km(t[1], t[2], t[3], 1) : (t = uh.exec(e)) ? new km(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = dh.exec(e)) ? Em(t[1], t[2], t[3], t[4]) : (t = fh.exec(e)) ? Em(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = ph.exec(e)) ? Im(t[1], t[2] / 100, t[3] / 100, 1) : (t = mh.exec(e)) ? Im(t[1], t[2] / 100, t[3] / 100, t[4]) : hh.hasOwnProperty(e) ? Tm(hh[e]) : e === "transparent" ? new km(NaN, NaN, NaN, 0) : null;
}
function Tm(e) {
	return new km(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function Em(e, t, n, r) {
	return r <= 0 && (e = t = n = NaN), new km(e, t, n, r);
}
function Dm(e) {
	return e instanceof ym || (e = wm(e)), e ? (e = e.rgb(), new km(e.r, e.g, e.b, e.opacity)) : new km();
}
function Om(e, t, n, r) {
	return arguments.length === 1 ? Dm(e) : new km(e, t, n, r ?? 1);
}
function km(e, t, n, r) {
	this.r = +e, this.g = +t, this.b = +n, this.opacity = +r;
}
function Am() {
	return `#${Fm(this.r)}${Fm(this.g)}${Fm(this.b)}`;
}
function jm() {
	return `#${Fm(this.r)}${Fm(this.g)}${Fm(this.b)}${Fm((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function Mm() {
	let e = Nm(this.opacity);
	return `${e === 1 ? "rgb(" : "rgba("}${Pm(this.r)}, ${Pm(this.g)}, ${Pm(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function Nm(e) {
	return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function Pm(e) {
	return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function Fm(e) {
	return e = Pm(e), (e < 16 ? "0" : "") + e.toString(16);
}
function Im(e, t, n, r) {
	return r <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new zm(e, t, n, r);
}
function Lm(e) {
	if (e instanceof zm) return new zm(e.h, e.s, e.l, e.opacity);
	if (e instanceof ym || (e = wm(e)), !e) return new zm();
	if (e instanceof zm) return e;
	e = e.rgb();
	var t = e.r / 255, n = e.g / 255, r = e.b / 255, i = Math.min(t, n, r), a = Math.max(t, n, r), o = NaN, s = a - i, c = (a + i) / 2;
	return s ? (o = t === a ? (n - r) / s + (n < r) * 6 : n === a ? (r - t) / s + 2 : (t - n) / s + 4, s /= c < .5 ? a + i : 2 - a - i, o *= 60) : s = c > 0 && c < 1 ? 0 : o, new zm(o, s, c, e.opacity);
}
function Rm(e, t, n, r) {
	return arguments.length === 1 ? Lm(e) : new zm(e, t, n, r ?? 1);
}
function zm(e, t, n, r) {
	this.h = +e, this.s = +t, this.l = +n, this.opacity = +r;
}
function Bm(e) {
	return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function Vm(e) {
	return Math.max(0, Math.min(1, e || 0));
}
function Hm(e, t, n) {
	return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
function Um(e) {
	if (e instanceof Gm) return new Gm(e.l, e.a, e.b, e.opacity);
	if (e instanceof Qm) return $m(e);
	e instanceof km || (e = Dm(e));
	var t = Ym(e.r), n = Ym(e.g), r = Ym(e.b), i = Km((.2225045 * t + .7168786 * n + .0606169 * r) / bh), a, o;
	return t === n && n === r ? a = o = i : (a = Km((.4360747 * t + .3850649 * n + .1430804 * r) / yh), o = Km((.0139322 * t + .0971045 * n + .7141733 * r) / xh)), new Gm(116 * i - 16, 500 * (a - i), 200 * (i - o), e.opacity);
}
function Wm(e, t, n, r) {
	return arguments.length === 1 ? Um(e) : new Gm(e, t, n, r ?? 1);
}
function Gm(e, t, n, r) {
	this.l = +e, this.a = +t, this.b = +n, this.opacity = +r;
}
function Km(e) {
	return e > Th ? e ** (1 / 3) : e / wh + Sh;
}
function qm(e) {
	return e > Ch ? e * e * e : wh * (e - Sh);
}
function Jm(e) {
	return 255 * (e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - .055);
}
function Ym(e) {
	return (e /= 255) <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
function Xm(e) {
	if (e instanceof Qm) return new Qm(e.h, e.c, e.l, e.opacity);
	if (e instanceof Gm || (e = Um(e)), e.a === 0 && e.b === 0) return new Qm(NaN, 0 < e.l && e.l < 100 ? 0 : NaN, e.l, e.opacity);
	var t = Math.atan2(e.b, e.a) * _h;
	return new Qm(t < 0 ? t + 360 : t, Math.sqrt(e.a * e.a + e.b * e.b), e.l, e.opacity);
}
function Zm(e, t, n, r) {
	return arguments.length === 1 ? Xm(e) : new Qm(e, t, n, r ?? 1);
}
function Qm(e, t, n, r) {
	this.h = +e, this.c = +t, this.l = +n, this.opacity = +r;
}
function $m(e) {
	if (isNaN(e.h)) return new Gm(e.l, 0, 0, e.opacity);
	var t = e.h * gh;
	return new Gm(e.l, Math.cos(t) * e.c, Math.sin(t) * e.c, e.opacity);
}
function eh(e) {
	if (e instanceof nh) return new nh(e.h, e.s, e.l, e.opacity);
	e instanceof km || (e = Dm(e));
	var t = e.r / 255, n = e.g / 255, r = e.b / 255, i = (Nh * r + jh * t - Mh * n) / (Nh + jh - Mh), a = r - i, o = (Ah * (n - i) - Oh * a) / kh, s = Math.sqrt(o * o + a * a) / (Ah * i * (1 - i)), c = s ? Math.atan2(o, a) * _h - 120 : NaN;
	return new nh(c < 0 ? c + 360 : c, s, i, e.opacity);
}
function th(e, t, n, r) {
	return arguments.length === 1 ? eh(e) : new nh(e, t, n, r ?? 1);
}
function nh(e, t, n, r) {
	this.h = +e, this.s = +t, this.l = +n, this.opacity = +r;
}
var rh, ih, ah, oh, sh, ch, lh, uh, dh, fh, ph, mh, hh, gh, _h, vh, yh, bh, xh, Sh, Ch, wh, Th, Eh, Dh, Oh, kh, Ah, jh, Mh, Nh, Ph = t((() => {
	rh = .7, ih = 1 / rh, ah = "\\s*([+-]?\\d+)\\s*", oh = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", sh = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", ch = /^#([0-9a-f]{3,8})$/, lh = RegExp(`^rgb\\(${ah},${ah},${ah}\\)$`), uh = RegExp(`^rgb\\(${sh},${sh},${sh}\\)$`), dh = RegExp(`^rgba\\(${ah},${ah},${ah},${oh}\\)$`), fh = RegExp(`^rgba\\(${sh},${sh},${sh},${oh}\\)$`), ph = RegExp(`^hsl\\(${oh},${sh},${sh}\\)$`), mh = RegExp(`^hsla\\(${oh},${sh},${sh},${oh}\\)$`), hh = {
		aliceblue: 0xf0f8ff,
		antiquewhite: 0xfaebd7,
		aqua: 65535,
		aquamarine: 8388564,
		azure: 0xf0ffff,
		beige: 0xf5f5dc,
		bisque: 0xffe4c4,
		black: 0,
		blanchedalmond: 0xffebcd,
		blue: 255,
		blueviolet: 9055202,
		brown: 0xa52a2a,
		burlywood: 0xdeb887,
		cadetblue: 6266528,
		chartreuse: 8388352,
		chocolate: 0xd2691e,
		coral: 0xff7f50,
		cornflowerblue: 6591981,
		cornsilk: 0xfff8dc,
		crimson: 0xdc143c,
		cyan: 65535,
		darkblue: 139,
		darkcyan: 35723,
		darkgoldenrod: 0xb8860b,
		darkgray: 0xa9a9a9,
		darkgreen: 25600,
		darkgrey: 0xa9a9a9,
		darkkhaki: 0xbdb76b,
		darkmagenta: 9109643,
		darkolivegreen: 5597999,
		darkorange: 0xff8c00,
		darkorchid: 0x9932cc,
		darkred: 9109504,
		darksalmon: 0xe9967a,
		darkseagreen: 9419919,
		darkslateblue: 4734347,
		darkslategray: 3100495,
		darkslategrey: 3100495,
		darkturquoise: 52945,
		darkviolet: 9699539,
		deeppink: 0xff1493,
		deepskyblue: 49151,
		dimgray: 6908265,
		dimgrey: 6908265,
		dodgerblue: 2003199,
		firebrick: 0xb22222,
		floralwhite: 0xfffaf0,
		forestgreen: 2263842,
		fuchsia: 0xff00ff,
		gainsboro: 0xdcdcdc,
		ghostwhite: 0xf8f8ff,
		gold: 0xffd700,
		goldenrod: 0xdaa520,
		gray: 8421504,
		green: 32768,
		greenyellow: 0xadff2f,
		grey: 8421504,
		honeydew: 0xf0fff0,
		hotpink: 0xff69b4,
		indianred: 0xcd5c5c,
		indigo: 4915330,
		ivory: 0xfffff0,
		khaki: 0xf0e68c,
		lavender: 0xe6e6fa,
		lavenderblush: 0xfff0f5,
		lawngreen: 8190976,
		lemonchiffon: 0xfffacd,
		lightblue: 0xadd8e6,
		lightcoral: 0xf08080,
		lightcyan: 0xe0ffff,
		lightgoldenrodyellow: 0xfafad2,
		lightgray: 0xd3d3d3,
		lightgreen: 9498256,
		lightgrey: 0xd3d3d3,
		lightpink: 0xffb6c1,
		lightsalmon: 0xffa07a,
		lightseagreen: 2142890,
		lightskyblue: 8900346,
		lightslategray: 7833753,
		lightslategrey: 7833753,
		lightsteelblue: 0xb0c4de,
		lightyellow: 0xffffe0,
		lime: 65280,
		limegreen: 3329330,
		linen: 0xfaf0e6,
		magenta: 0xff00ff,
		maroon: 8388608,
		mediumaquamarine: 6737322,
		mediumblue: 205,
		mediumorchid: 0xba55d3,
		mediumpurple: 9662683,
		mediumseagreen: 3978097,
		mediumslateblue: 8087790,
		mediumspringgreen: 64154,
		mediumturquoise: 4772300,
		mediumvioletred: 0xc71585,
		midnightblue: 1644912,
		mintcream: 0xf5fffa,
		mistyrose: 0xffe4e1,
		moccasin: 0xffe4b5,
		navajowhite: 0xffdead,
		navy: 128,
		oldlace: 0xfdf5e6,
		olive: 8421376,
		olivedrab: 7048739,
		orange: 0xffa500,
		orangered: 0xff4500,
		orchid: 0xda70d6,
		palegoldenrod: 0xeee8aa,
		palegreen: 0x98fb98,
		paleturquoise: 0xafeeee,
		palevioletred: 0xdb7093,
		papayawhip: 0xffefd5,
		peachpuff: 0xffdab9,
		peru: 0xcd853f,
		pink: 0xffc0cb,
		plum: 0xdda0dd,
		powderblue: 0xb0e0e6,
		purple: 8388736,
		rebeccapurple: 6697881,
		red: 0xff0000,
		rosybrown: 0xbc8f8f,
		royalblue: 4286945,
		saddlebrown: 9127187,
		salmon: 0xfa8072,
		sandybrown: 0xf4a460,
		seagreen: 3050327,
		seashell: 0xfff5ee,
		sienna: 0xa0522d,
		silver: 0xc0c0c0,
		skyblue: 8900331,
		slateblue: 6970061,
		slategray: 7372944,
		slategrey: 7372944,
		snow: 0xfffafa,
		springgreen: 65407,
		steelblue: 4620980,
		tan: 0xd2b48c,
		teal: 32896,
		thistle: 0xd8bfd8,
		tomato: 0xff6347,
		turquoise: 4251856,
		violet: 0xee82ee,
		wheat: 0xf5deb3,
		white: 0xffffff,
		whitesmoke: 0xf5f5f5,
		yellow: 0xffff00,
		yellowgreen: 0x9acd32
	}, _m(ym, wm, {
		copy(e) {
			return Object.assign(new this.constructor(), this, e);
		},
		displayable() {
			return this.rgb().displayable();
		},
		hex: bm,
		formatHex: bm,
		formatHex8: xm,
		formatHsl: Sm,
		formatRgb: Cm,
		toString: Cm
	}), _m(km, Om, vm(ym, {
		brighter(e) {
			return e = e == null ? ih : ih ** +e, new km(this.r * e, this.g * e, this.b * e, this.opacity);
		},
		darker(e) {
			return e = e == null ? rh : rh ** +e, new km(this.r * e, this.g * e, this.b * e, this.opacity);
		},
		rgb() {
			return this;
		},
		clamp() {
			return new km(Pm(this.r), Pm(this.g), Pm(this.b), Nm(this.opacity));
		},
		displayable() {
			return -.5 <= this.r && this.r < 255.5 && -.5 <= this.g && this.g < 255.5 && -.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
		},
		hex: Am,
		formatHex: Am,
		formatHex8: jm,
		formatRgb: Mm,
		toString: Mm
	})), _m(zm, Rm, vm(ym, {
		brighter(e) {
			return e = e == null ? ih : ih ** +e, new zm(this.h, this.s, this.l * e, this.opacity);
		},
		darker(e) {
			return e = e == null ? rh : rh ** +e, new zm(this.h, this.s, this.l * e, this.opacity);
		},
		rgb() {
			var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, r = n + (n < .5 ? n : 1 - n) * t, i = 2 * n - r;
			return new km(Hm(e >= 240 ? e - 240 : e + 120, i, r), Hm(e, i, r), Hm(e < 120 ? e + 240 : e - 120, i, r), this.opacity);
		},
		clamp() {
			return new zm(Bm(this.h), Vm(this.s), Vm(this.l), Nm(this.opacity));
		},
		displayable() {
			return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
		},
		formatHsl() {
			let e = Nm(this.opacity);
			return `${e === 1 ? "hsl(" : "hsla("}${Bm(this.h)}, ${Vm(this.s) * 100}%, ${Vm(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
		}
	})), gh = Math.PI / 180, _h = 180 / Math.PI, vh = 18, yh = .96422, bh = 1, xh = .82521, Sh = 4 / 29, Ch = 6 / 29, wh = 3 * Ch * Ch, Th = Ch * Ch * Ch, _m(Gm, Wm, vm(ym, {
		brighter(e) {
			return new Gm(this.l + vh * (e ?? 1), this.a, this.b, this.opacity);
		},
		darker(e) {
			return new Gm(this.l - vh * (e ?? 1), this.a, this.b, this.opacity);
		},
		rgb() {
			var e = (this.l + 16) / 116, t = isNaN(this.a) ? e : e + this.a / 500, n = isNaN(this.b) ? e : e - this.b / 200;
			return t = yh * qm(t), e = bh * qm(e), n = xh * qm(n), new km(Jm(3.1338561 * t - 1.6168667 * e - .4906146 * n), Jm(-.9787684 * t + 1.9161415 * e + .033454 * n), Jm(.0719453 * t - .2289914 * e + 1.4052427 * n), this.opacity);
		}
	})), _m(Qm, Zm, vm(ym, {
		brighter(e) {
			return new Qm(this.h, this.c, this.l + vh * (e ?? 1), this.opacity);
		},
		darker(e) {
			return new Qm(this.h, this.c, this.l - vh * (e ?? 1), this.opacity);
		},
		rgb() {
			return $m(this).rgb();
		}
	})), Eh = -.14861, Dh = 1.78277, Oh = -.29227, kh = -.90649, Ah = 1.97294, jh = Ah * kh, Mh = Ah * Dh, Nh = Dh * Oh - kh * Eh, _m(nh, th, vm(ym, {
		brighter(e) {
			return e = e == null ? ih : ih ** +e, new nh(this.h, this.s, this.l * e, this.opacity);
		},
		darker(e) {
			return e = e == null ? rh : rh ** +e, new nh(this.h, this.s, this.l * e, this.opacity);
		},
		rgb() {
			var e = isNaN(this.h) ? 0 : (this.h + 120) * gh, t = +this.l, n = isNaN(this.s) ? 0 : this.s * t * (1 - t), r = Math.cos(e), i = Math.sin(e);
			return new km(255 * (t + n * (Eh * r + Dh * i)), 255 * (t + n * (Oh * r + kh * i)), 255 * (t + Ah * r * n), this.opacity);
		}
	}));
}));
function Fh(e, t) {
	return function(n) {
		return e + n * t;
	};
}
function Ih(e, t, n) {
	return e **= +n, t = t ** +n - e, n = 1 / n, function(r) {
		return (e + r * t) ** +n;
	};
}
function Lh(e, t) {
	var n = t - e;
	return n ? Fh(e, n > 180 || n < -180 ? n - 360 * Math.round(n / 360) : n) : ng(isNaN(e) ? t : e);
}
function Rh(e) {
	return (e = +e) == 1 ? zh : function(t, n) {
		return n - t ? Ih(t, n, e) : ng(isNaN(t) ? n : t);
	};
}
function zh(e, t) {
	var n = t - e;
	return n ? Fh(e, n) : ng(isNaN(e) ? t : e);
}
function Bh(e, t) {
	t ||= [];
	var n = e ? Math.min(t.length, e.length) : 0, r = t.slice(), i;
	return function(a) {
		for (i = 0; i < n; ++i) r[i] = e[i] * (1 - a) + t[i] * a;
		return r;
	};
}
function Vh(e) {
	return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function Hh(e, t) {
	for (var n = t ? t.length : 0, r = e ? Math.min(n, e.length) : 0, i = Array(r), a = Array(n), o = 0; o < r; ++o) i[o] = Yh(e[o], t[o]);
	for (; o < n; ++o) a[o] = t[o];
	return function(e) {
		for (o = 0; o < r; ++o) a[o] = i[o](e);
		return a;
	};
}
function Uh(e, t) {
	var n = /* @__PURE__ */ new Date();
	return e = +e, t = +t, function(r) {
		return n.setTime(e * (1 - r) + t * r), n;
	};
}
function Wh(e, t) {
	return e = +e, t = +t, function(n) {
		return e * (1 - n) + t * n;
	};
}
function Gh(e, t) {
	var n = {}, r = {}, i;
	for (i in typeof e == "object" && e || (e = {}), typeof t == "object" && t || (t = {}), t) i in e ? n[i] = Yh(e[i], t[i]) : r[i] = t[i];
	return function(e) {
		for (i in n) r[i] = n[i](e);
		return r;
	};
}
function Kh(e) {
	return function() {
		return e;
	};
}
function qh(e) {
	return function(t) {
		return e(t) + "";
	};
}
function Jh(e, t) {
	var n = ig.lastIndex = ag.lastIndex = 0, r, i, a, o = -1, s = [], c = [];
	for (e += "", t += ""; (r = ig.exec(e)) && (i = ag.exec(t));) (a = i.index) > n && (a = t.slice(n, a), s[o] ? s[o] += a : s[++o] = a), (r = r[0]) === (i = i[0]) ? s[o] ? s[o] += i : s[++o] = i : (s[++o] = null, c.push({
		i: o,
		x: Wh(r, i)
	})), n = ag.lastIndex;
	return n < t.length && (a = t.slice(n), s[o] ? s[o] += a : s[++o] = a), s.length < 2 ? c[0] ? qh(c[0].x) : Kh(t) : (t = c.length, function(e) {
		for (var n = 0, r; n < t; ++n) s[(r = c[n]).i] = r.x(e);
		return s.join("");
	});
}
function Yh(e, t) {
	var n = typeof t, r;
	return t == null || n === "boolean" ? ng(t) : (n === "number" ? Wh : n === "string" ? (r = wm(t)) ? (t = r, rg) : Jh : t instanceof wm ? rg : t instanceof Date ? Uh : Vh(t) ? Bh : Array.isArray(t) ? Hh : typeof t.valueOf != "function" && typeof t.toString != "function" || isNaN(t) ? Gh : Wh)(e, t);
}
function Xh(e, t) {
	return e = +e, t = +t, function(n) {
		return Math.round(e * (1 - n) + t * n);
	};
}
function Zh(e) {
	return ((e = Math.exp(e)) + 1 / e) / 2;
}
function Qh(e) {
	return ((e = Math.exp(e)) - 1 / e) / 2;
}
function $h(e) {
	return ((e = Math.exp(2 * e)) - 1) / (e + 1);
}
function eg(e) {
	return (function t(n) {
		n = +n;
		function r(t, r) {
			var i = e((t = th(t)).h, (r = th(r)).h), a = zh(t.s, r.s), o = zh(t.l, r.l), s = zh(t.opacity, r.opacity);
			return function(e) {
				return t.h = i(e), t.s = a(e), t.l = o(e ** +n), t.opacity = s(e), t + "";
			};
		}
		return r.gamma = t, r;
	})(1);
}
function tg(e, t) {
	for (var n = Array(t), r = 0; r < t; ++r) n[r] = e(r / (t - 1));
	return n;
}
var ng, rg, ig, ag, og, sg = t((() => {
	Ph(), ng = (e) => () => e, rg = (function e(t) {
		var n = Rh(t);
		function r(e, t) {
			var r = n((e = Om(e)).r, (t = Om(t)).r), i = n(e.g, t.g), a = n(e.b, t.b), o = zh(e.opacity, t.opacity);
			return function(t) {
				return e.r = r(t), e.g = i(t), e.b = a(t), e.opacity = o(t), e + "";
			};
		}
		return r.gamma = e, r;
	})(1), ig = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g, ag = new RegExp(ig.source, "g"), og = 1e-12, (function e(t, n, r) {
		function i(e, i) {
			var a = e[0], o = e[1], s = e[2], c = i[0], l = i[1], u = i[2], d = c - a, f = l - o, p = d * d + f * f, m, h;
			if (p < og) h = Math.log(u / s) / t, m = function(e) {
				return [
					a + e * d,
					o + e * f,
					s * Math.exp(t * e * h)
				];
			};
			else {
				var g = Math.sqrt(p), _ = (u * u - s * s + r * p) / (2 * s * n * g), v = (u * u - s * s - r * p) / (2 * u * n * g), y = Math.log(Math.sqrt(_ * _ + 1) - _);
				h = (Math.log(Math.sqrt(v * v + 1) - v) - y) / t, m = function(e) {
					var r = e * h, i = Zh(y), c = s / (n * g) * (i * $h(t * r + y) - Qh(y));
					return [
						a + c * d,
						o + c * f,
						s * i / Zh(t * r + y)
					];
				};
			}
			return m.duration = Math.abs(h) * 1e3 * t / Math.SQRT2, m;
		}
		return i.rho = function(t) {
			var n = Math.max(.001, +t), r = n * n;
			return e(n, r, r * r);
		}, i;
	})(Math.SQRT2, 2, 4), eg(Lh), eg(zh);
}));
// node_modules/d3-format/dist/d3-format.mjs
function cg(e) {
	return Math.abs(e = Math.round(e)) >= 1e21 ? e.toLocaleString("en").replace(/,/g, "") : e.toString(10);
}
function lg(e, t) {
	if (!isFinite(e) || e === 0) return null;
	var n = (e = t ? e.toExponential(t - 1) : e.toExponential()).indexOf("e"), r = e.slice(0, n);
	return [r.length > 1 ? r[0] + r.slice(2) : r, +e.slice(n + 1)];
}
function ug(e) {
	return e = lg(Math.abs(e)), e ? e[1] : NaN;
}
function dg(e, t) {
	return function(n, r) {
		for (var i = n.length, a = [], o = 0, s = e[0], c = 0; i > 0 && s > 0 && (c + s + 1 > r && (s = Math.max(1, r - c)), a.push(n.substring(i -= s, i + s)), !((c += s + 1) > r));) s = e[o = (o + 1) % e.length];
		return a.reverse().join(t);
	};
}
function fg(e) {
	return function(t) {
		return t.replace(/[0-9]/g, function(t) {
			return e[+t];
		});
	};
}
function pg(e) {
	if (!(t = wg.exec(e))) throw Error("invalid format: " + e);
	var t;
	return new mg({
		fill: t[1],
		align: t[2],
		sign: t[3],
		symbol: t[4],
		zero: t[5],
		width: t[6],
		comma: t[7],
		precision: t[8] && t[8].slice(1),
		trim: t[9],
		type: t[10]
	});
}
function mg(e) {
	this.fill = e.fill === void 0 ? " " : e.fill + "", this.align = e.align === void 0 ? ">" : e.align + "", this.sign = e.sign === void 0 ? "-" : e.sign + "", this.symbol = e.symbol === void 0 ? "" : e.symbol + "", this.zero = !!e.zero, this.width = e.width === void 0 ? void 0 : +e.width, this.comma = !!e.comma, this.precision = e.precision === void 0 ? void 0 : +e.precision, this.trim = !!e.trim, this.type = e.type === void 0 ? "" : e.type + "";
}
function hg(e) {
	e: for (var t = e.length, n = 1, r = -1, i; n < t; ++n) switch (e[n]) {
		case ".":
			r = i = n;
			break;
		case "0":
			r === 0 && (r = n), i = n;
			break;
		default:
			if (!+e[n]) break e;
			r > 0 && (r = 0);
	}
	return r > 0 ? e.slice(0, r) + e.slice(i + 1) : e;
}
function gg(e, t) {
	var n = lg(e, t);
	if (!n) return Tg = void 0, e.toPrecision(t);
	var r = n[0], i = n[1], a = i - (Tg = Math.max(-8, Math.min(8, Math.floor(i / 3))) * 3) + 1, o = r.length;
	return a === o ? r : a > o ? r + Array(a - o + 1).join("0") : a > 0 ? r.slice(0, a) + "." + r.slice(a) : "0." + Array(1 - a).join("0") + lg(e, Math.max(0, t + a - 1))[0];
}
function _g(e, t) {
	var n = lg(e, t);
	if (!n) return e + "";
	var r = n[0], i = n[1];
	return i < 0 ? "0." + Array(-i).join("0") + r : r.length > i + 1 ? r.slice(0, i + 1) + "." + r.slice(i + 1) : r + Array(i - r.length + 2).join("0");
}
function vg(e) {
	return e;
}
function yg(e) {
	var t = e.grouping === void 0 || e.thousands === void 0 ? vg : dg(Dg.call(e.grouping, Number), e.thousands + ""), n = e.currency === void 0 ? "" : e.currency[0] + "", r = e.currency === void 0 ? "" : e.currency[1] + "", i = e.decimal === void 0 ? "." : e.decimal + "", a = e.numerals === void 0 ? vg : fg(Dg.call(e.numerals, String)), o = e.percent === void 0 ? "%" : e.percent + "", s = e.minus === void 0 ? "−" : e.minus + "", c = e.nan === void 0 ? "NaN" : e.nan + "";
	function l(e, l) {
		e = pg(e);
		var u = e.fill, d = e.align, f = e.sign, p = e.symbol, m = e.zero, h = e.width, g = e.comma, _ = e.precision, v = e.trim, y = e.type;
		y === "n" ? (g = !0, y = "g") : Eg[y] || (_ === void 0 && (_ = 12), v = !0, y = "g"), (m || u === "0" && d === "=") && (m = !0, u = "0", d = "=");
		var b = (l && l.prefix !== void 0 ? l.prefix : "") + (p === "$" ? n : p === "#" && /[boxX]/.test(y) ? "0" + y.toLowerCase() : ""), x = (p === "$" ? r : /[%p]/.test(y) ? o : "") + (l && l.suffix !== void 0 ? l.suffix : ""), S = Eg[y], C = /[defgprs%]/.test(y);
		_ = _ === void 0 ? 6 : /[gprs]/.test(y) ? Math.max(1, Math.min(21, _)) : Math.max(0, Math.min(20, _));
		function w(e) {
			var n = b, r = x, o, l, p;
			if (y === "c") r = S(e) + r, e = "";
			else {
				e = +e;
				var w = e < 0 || 1 / e < 0;
				if (e = isNaN(e) ? c : S(Math.abs(e), _), v && (e = hg(e)), w && +e == 0 && f !== "+" && (w = !1), n = (w ? f === "(" ? f : s : f === "-" || f === "(" ? "" : f) + n, r = (y === "s" && !isNaN(e) && Tg !== void 0 ? Og[8 + Tg / 3] : "") + r + (w && f === "(" ? ")" : ""), C) {
					for (o = -1, l = e.length; ++o < l;) if (p = e.charCodeAt(o), 48 > p || p > 57) {
						r = (p === 46 ? i + e.slice(o + 1) : e.slice(o)) + r, e = e.slice(0, o);
						break;
					}
				}
			}
			g && !m && (e = t(e, 1e400));
			var T = n.length + e.length + r.length, ee = T < h ? Array(h - T + 1).join(u) : "";
			switch (g && m && (e = t(ee + e, ee.length ? h - r.length : 1e400), ee = ""), d) {
				case "<":
					e = n + e + r + ee;
					break;
				case "=":
					e = n + ee + e + r;
					break;
				case "^":
					e = ee.slice(0, T = ee.length >> 1) + n + e + r + ee.slice(T);
					break;
				default: e = ee + n + e + r;
			}
			return a(e);
		}
		return w.toString = function() {
			return e + "";
		}, w;
	}
	function u(e, t) {
		var n = Math.max(-8, Math.min(8, Math.floor(ug(t) / 3))) * 3, r = 10 ** -n, i = l((e = pg(e), e.type = "f", e), { suffix: Og[8 + n / 3] });
		return function(e) {
			return i(r * e);
		};
	}
	return {
		format: l,
		formatPrefix: u
	};
}
function bg(e) {
	return kg = yg(e), Ag = kg.format, jg = kg.formatPrefix, kg;
}
function xg(e) {
	return Math.max(0, -ug(Math.abs(e)));
}
function Sg(e, t) {
	return Math.max(0, Math.max(-8, Math.min(8, Math.floor(ug(t) / 3))) * 3 - ug(Math.abs(e)));
}
function Cg(e, t) {
	return e = Math.abs(e), t = Math.abs(t) - e, Math.max(0, ug(t) - ug(e)) + 1;
}
var wg, Tg, Eg, Dg, Og, kg, Ag, jg, Mg = t((() => {
	wg = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i, pg.prototype = mg.prototype, mg.prototype.toString = function() {
		return this.fill + this.align + this.sign + this.symbol + (this.zero ? "0" : "") + (this.width === void 0 ? "" : Math.max(1, this.width | 0)) + (this.comma ? "," : "") + (this.precision === void 0 ? "" : "." + Math.max(0, this.precision | 0)) + (this.trim ? "~" : "") + this.type;
	}, Eg = {
		"%": (e, t) => (e * 100).toFixed(t),
		b: (e) => Math.round(e).toString(2),
		c: (e) => e + "",
		d: cg,
		e: (e, t) => e.toExponential(t),
		f: (e, t) => e.toFixed(t),
		g: (e, t) => e.toPrecision(t),
		o: (e) => Math.round(e).toString(8),
		p: (e, t) => _g(e * 100, t),
		r: _g,
		s: gg,
		X: (e) => Math.round(e).toString(16).toUpperCase(),
		x: (e) => Math.round(e).toString(16)
	}, Dg = Array.prototype.map, Og = [
		"y",
		"z",
		"a",
		"f",
		"p",
		"n",
		"µ",
		"m",
		"",
		"k",
		"M",
		"G",
		"T",
		"P",
		"E",
		"Z",
		"Y"
	], bg({
		thousands: ",",
		grouping: [3],
		currency: ["$", ""]
	});
}));
// node_modules/d3-scale/dist/d3-scale.mjs
function Ng(e, t) {
	switch (arguments.length) {
		case 0: break;
		case 1:
			this.range(e);
			break;
		default: this.range(t).domain(e);
	}
	return this;
}
function Pg() {
	var e = new ou(), t = [], n = [], r = o_;
	function i(i) {
		let a = e.get(i);
		if (a === void 0) {
			if (r !== o_) return r;
			e.set(i, a = t.push(i) - 1);
		}
		return n[a % n.length];
	}
	return i.domain = function(n) {
		if (!arguments.length) return t.slice();
		t = [], e = new ou();
		for (let r of n) e.has(r) || e.set(r, t.push(r) - 1);
		return i;
	}, i.range = function(e) {
		return arguments.length ? (n = Array.from(e), i) : n.slice();
	}, i.unknown = function(e) {
		return arguments.length ? (r = e, i) : r;
	}, i.copy = function() {
		return Pg(t, n).unknown(r);
	}, Ng.apply(i, arguments), i;
}
function Fg() {
	var e = Pg().unknown(void 0), t = e.domain, n = e.range, r = 0, i = 1, a, o, s = !1, c = 0, l = 0, u = .5;
	delete e.unknown;
	function d() {
		var e = t().length, d = i < r, f = d ? i : r, p = d ? r : i;
		a = (p - f) / Math.max(1, e - c + l * 2), s && (a = Math.floor(a)), f += (p - f - a * (e - c)) * u, o = a * (1 - c), s && (f = Math.round(f), o = Math.round(o));
		var m = tu(e).map(function(e) {
			return f + a * e;
		});
		return n(d ? m.reverse() : m);
	}
	return e.domain = function(e) {
		return arguments.length ? (t(e), d()) : t();
	}, e.range = function(e) {
		return arguments.length ? ([r, i] = e, r = +r, i = +i, d()) : [r, i];
	}, e.rangeRound = function(e) {
		return [r, i] = e, r = +r, i = +i, s = !0, d();
	}, e.bandwidth = function() {
		return o;
	}, e.step = function() {
		return a;
	}, e.round = function(e) {
		return arguments.length ? (s = !!e, d()) : s;
	}, e.padding = function(e) {
		return arguments.length ? (c = Math.min(1, l = +e), d()) : c;
	}, e.paddingInner = function(e) {
		return arguments.length ? (c = Math.min(1, e), d()) : c;
	}, e.paddingOuter = function(e) {
		return arguments.length ? (l = +e, d()) : l;
	}, e.align = function(e) {
		return arguments.length ? (u = Math.max(0, Math.min(1, e)), d()) : u;
	}, e.copy = function() {
		return Fg(t(), [r, i]).round(s).paddingInner(c).paddingOuter(l).align(u);
	}, Ng.apply(d(), arguments);
}
function Ig(e) {
	return function() {
		return e;
	};
}
function Lg(e) {
	return +e;
}
function Rg(e) {
	return e;
}
function zg(e, t) {
	return (t -= e = +e) ? function(n) {
		return (n - e) / t;
	} : Ig(isNaN(t) ? NaN : .5);
}
function Bg(e, t) {
	var n;
	return e > t && (n = e, e = t, t = n), function(n) {
		return Math.max(e, Math.min(t, n));
	};
}
function Vg(e, t, n) {
	var r = e[0], i = e[1], a = t[0], o = t[1];
	return i < r ? (r = zg(i, r), a = n(o, a)) : (r = zg(r, i), a = n(a, o)), function(e) {
		return a(r(e));
	};
}
function Hg(e, t, n) {
	var r = Math.min(e.length, t.length) - 1, i = Array(r), a = Array(r), o = -1;
	for (e[r] < e[0] && (e = e.slice().reverse(), t = t.slice().reverse()); ++o < r;) i[o] = zg(e[o], e[o + 1]), a[o] = n(t[o], t[o + 1]);
	return function(t) {
		var n = iu(e, t, 1, r) - 1;
		return a[n](i[n](t));
	};
}
function Ug(e, t) {
	return t.domain(e.domain()).range(e.range()).interpolate(e.interpolate()).clamp(e.clamp()).unknown(e.unknown());
}
function Wg() {
	var e = s_, t = s_, n = Yh, r, i, a, o = Rg, s, c, l;
	function u() {
		var n = Math.min(e.length, t.length);
		return o !== Rg && (o = Bg(e[0], e[n - 1])), s = n > 2 ? Hg : Vg, c = l = null, d;
	}
	function d(i) {
		return i == null || isNaN(i = +i) ? a : (c ||= s(e.map(r), t, n))(r(o(i)));
	}
	return d.invert = function(n) {
		return o(i((l ||= s(t, e.map(r), Wh))(n)));
	}, d.domain = function(t) {
		return arguments.length ? (e = Array.from(t, Lg), u()) : e.slice();
	}, d.range = function(e) {
		return arguments.length ? (t = Array.from(e), u()) : t.slice();
	}, d.rangeRound = function(e) {
		return t = Array.from(e), n = Xh, u();
	}, d.clamp = function(e) {
		return arguments.length ? (o = e ? !0 : Rg, u()) : o !== Rg;
	}, d.interpolate = function(e) {
		return arguments.length ? (n = e, u()) : n;
	}, d.unknown = function(e) {
		return arguments.length ? (a = e, d) : a;
	}, function(e, t) {
		return r = e, i = t, u();
	};
}
function Gg() {
	return Wg()(Rg, Rg);
}
function Kg(e, t, n, r) {
	var i = Kl(e, t, n), a;
	switch (r = pg(r ?? ",f"), r.type) {
		case "s":
			var o = Math.max(Math.abs(e), Math.abs(t));
			return r.precision == null && !isNaN(a = Sg(i, o)) && (r.precision = a), jg(r, o);
		case "":
		case "e":
		case "g":
		case "p":
		case "r":
			r.precision == null && !isNaN(a = Cg(i, Math.max(Math.abs(e), Math.abs(t)))) && (r.precision = a - (r.type === "e"));
			break;
		case "f":
		case "%": r.precision == null && !isNaN(a = xg(i)) && (r.precision = a - (r.type === "%") * 2);
	}
	return Ag(r);
}
function qg(e) {
	var t = e.domain;
	return e.ticks = function(e) {
		var n = t();
		return Wl(n[0], n[n.length - 1], e ?? 10);
	}, e.tickFormat = function(e, n) {
		var r = t();
		return Kg(r[0], r[r.length - 1], e ?? 10, n);
	}, e.nice = function(n) {
		n ??= 10;
		var r = t(), i = 0, a = r.length - 1, o = r[i], s = r[a], c, l, u = 10;
		for (s < o && (l = o, o = s, s = l, l = i, i = a, a = l); u-- > 0;) {
			if (l = Gl(o, s, n), l === c) return r[i] = o, r[a] = s, t(r);
			if (l > 0) o = Math.floor(o / l) * l, s = Math.ceil(s / l) * l;
			else if (l < 0) o = Math.ceil(o * l) / l, s = Math.floor(s * l) / l;
			else break;
			c = l;
		}
		return e;
	}, e;
}
function Jg() {
	var e = Gg();
	return e.copy = function() {
		return Ug(e, Jg());
	}, Ng.apply(e, arguments), qg(e);
}
function Yg(e, t) {
	e = e.slice();
	var n = 0, r = e.length - 1, i = e[n], a = e[r], o;
	return a < i && (o = n, n = r, r = o, o = i, i = a, a = o), e[n] = t.floor(i), e[r] = t.ceil(a), e;
}
function Xg(e) {
	return function(t) {
		return t < 0 ? -((-t) ** +e) : t ** +e;
	};
}
function Zg(e) {
	return e < 0 ? -Math.sqrt(-e) : Math.sqrt(e);
}
function Qg(e) {
	return e < 0 ? -e * e : e * e;
}
function $g(e) {
	var t = e(Rg, Rg), n = 1;
	function r() {
		return n === 1 ? e(Rg, Rg) : n === .5 ? e(Zg, Qg) : e(Xg(n), Xg(1 / n));
	}
	return t.exponent = function(e) {
		return arguments.length ? (n = +e, r()) : n;
	}, qg(t);
}
function e_() {
	var e = $g(Wg());
	return e.copy = function() {
		return Ug(e, e_()).exponent(e.exponent());
	}, Ng.apply(e, arguments), e;
}
function t_() {
	return e_.apply(null, arguments).exponent(.5);
}
function n_(e) {
	return new Date(e);
}
function r_(e) {
	return e instanceof Date ? +e : Math.round(e);
}
function i_(e, t, n, r, i, a, o, s, c, l) {
	var u = Gg(), d = u.invert, f = u.domain, p = l(".%L"), m = l(":%S"), h = l("%I:%M"), g = l("%I %p"), _ = l("%a %d"), v = l("%b %d"), y = l("%B"), b = l("%Y");
	function x(e) {
		return (c(e) < e ? p : s(e) < e ? m : o(e) < e ? h : a(e) < e ? g : r(e) < e ? i(e) < e ? _ : v : n(e) < e ? y : b)(e);
	}
	return u.invert = function(e) {
		return new Date(Math.round(d(e)));
	}, u.domain = function(e) {
		return arguments.length ? f(Array.from(e, r_)) : f().map(n_);
	}, u.ticks = function(t) {
		var n = f();
		return e(n[0], n[n.length - 1], t ?? 10);
	}, u.tickFormat = function(e, t) {
		return t == null ? x : l(t);
	}, u.nice = function(e) {
		var n = f();
		return e && typeof e.range == "function" || (e = t(n[0], n[n.length - 1], e ?? 10)), e ? f(Yg(n, e)) : u;
	}, u.copy = function() {
		return Ug(u, i_(e, t, n, r, i, a, o, s, c, l));
	}, u;
}
function a_() {
	return Ng.apply(i_(Cd, wd, yd, _d, rd, ed, Qu, Xu, Yu, Xf).domain([new Date(2e3, 0, 1), new Date(2e3, 0, 2)]), arguments);
}
var o_, s_, c_ = t((() => {
	du(), sg(), Mg(), Td(), tp(), o_ = Symbol("implicit"), s_ = [0, 1];
})), l_ = t((() => {
	Y(), Sn(), un(), Wi();
})), u_, d_, f_, p_, m_ = t((() => {
	le(), Sn(), un(), Wi(), u_ = [
		"forEach",
		"isDisjointFrom",
		"isSubsetOf",
		"isSupersetOf"
	], d_ = [
		"difference",
		"intersection",
		"symmetricDifference",
		"union"
	], f_ = !1, p_ = class e extends Set {
		#e = /* @__PURE__ */ new Map();
		#t = /* @__PURE__ */ N(0);
		#n = /* @__PURE__ */ N(0);
		#r = Hi || -1;
		constructor(e) {
			if (super(), e) {
				for (var t of e) super.add(t);
				this.#n.v = super.size;
			}
			f_ || this.#a();
		}
		#i(e) {
			return Hi === this.#r ? /* @__PURE__ */ N(e) : dn(e);
		}
		#a() {
			f_ = !0;
			var t = e.prototype, n = Set.prototype;
			for (let e of u_) t[e] = function(...t) {
				return F(this.#t), n[e].apply(this, t);
			};
			for (let r of d_) t[r] = function(...t) {
				F(this.#t);
				var i = n[r].apply(this, t);
				return new e(i);
			};
		}
		has(e) {
			var t = super.has(e), n = this.#e, r = n.get(e);
			if (r === void 0) {
				if (!t) return F(this.#t), !1;
				r = this.#i(!0), n.set(e, r);
			}
			return F(r), t;
		}
		add(e) {
			return pn(this.#t), super.has(e) || (super.add(e), mn(this.#n, super.size), yn(this.#t)), this;
		}
		delete(e) {
			var t = this.#e, n = t.get(e);
			pn(this.#t);
			var r = super.delete(e);
			return n !== void 0 && (t.delete(e), mn(n, !1)), r && (mn(this.#n, super.size), yn(this.#t)), r;
		}
		clear() {
			if (pn(this.#t), super.size !== 0) {
				super.clear();
				var e = this.#e;
				for (var t of e.values()) mn(t, !1);
				e.clear(), mn(this.#n, 0), yn(this.#t);
			}
		}
		keys() {
			return this.values();
		}
		values() {
			return F(this.#t), super.values();
		}
		entries() {
			return F(this.#t), super.entries();
		}
		[Symbol.iterator]() {
			return this.keys();
		}
		get size() {
			return F(this.#n);
		}
	};
})), h_ = t((() => {
	Sn(), un(), Wi();
})), g_ = t((() => {
	Sn(), un(), Wi(), __();
})), __ = t((() => {
	Sn(), un(), Wi(), g_();
})), v_ = t((() => {
	yo();
})), y_, b_ = t((() => {
	Mo(), y_ = class {
		#e;
		#t;
		constructor(e, t) {
			this.#e = e, this.#t = jo(t);
		}
		get current() {
			return this.#t(), this.#e();
		}
	};
})), x_, S_, C_, w_ = t((() => {
	v_(), b_(), x_ = /\(.+\)/, S_ = /* @__PURE__ */ new Set([
		"all",
		"print",
		"screen",
		"and",
		"or",
		"not",
		"only"
	]), C_ = class extends y_ {
		constructor(e, t) {
			let n = x_.test(e) || e.split(/[\s,]+/).some((e) => S_.has(e.trim())) ? e : `(${e})`, r = window.matchMedia(n);
			super(() => r.matches, (e) => ao(r, "change", e));
		}
	};
})), T_ = t((() => {
	l_(), m_(), h_(), __(), g_(), w_(), Mo();
}));
// node_modules/svelte/src/motion/utils.js
function E_(e) {
	return Object.prototype.toString.call(e) === "[object Date]";
}
// node_modules/svelte/src/motion/spring.js
function D_(e, t, n, r) {
	if (typeof n == "number" || E_(n)) {
		let i = r - n, a = (n - t) / (e.dt || 1 / 60), o = (a + (e.opts.stiffness * i - e.opts.damping * a) * e.inv_mass) * e.dt;
		return Math.abs(o) < e.opts.precision && Math.abs(i) < e.opts.precision ? r : (e.settled = !1, E_(n) ? new Date(n.getTime() + o) : n + o);
	}
	if (Array.isArray(n)) return n.map((i, a) => D_(e, t[a], n[a], r[a]));
	if (typeof n == "object") {
		let i = {};
		for (let a in n) i[a] = D_(e, t[a], n[a], r[a]);
		return i;
	}
	throw Error(`Cannot spring ${typeof n} values`);
}
function O_(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
var k_, A_ = t((() => {
	ul(), Qs(), Ys(), Sn(), Mr(), un(), Wi(), We(), le(), k_ = class e {
		#e = /* @__PURE__ */ N(.15);
		#t = /* @__PURE__ */ N(.8);
		#n = /* @__PURE__ */ N(.01);
		#r;
		#i;
		#a = void 0;
		#o = 0;
		#s = 1;
		#c = 0;
		#l = null;
		#u = null;
		constructor(e, t = {}) {
			this.#r = /* @__PURE__ */ N(e), this.#i = /* @__PURE__ */ N(e), typeof t.stiffness == "number" && (this.#e.v = O_(t.stiffness, 0, 1)), typeof t.damping == "number" && (this.#t.v = O_(t.damping, 0, 1)), typeof t.precision == "number" && (this.#n.v = t.precision);
		}
		static of(t, n) {
			let r = new e(t(), n);
			return gr(() => {
				r.set(t());
			}), r;
		}
		#d(e) {
			if (P(this.#i, e), this.#r.v ??= e, this.#a ??= this.#r.v, !this.#l) {
				this.#o = Js.now();
				var t = 1e3 / (this.#c * 60);
				this.#l ??= Zs((e) => {
					this.#s = Math.min(this.#s + t, 1);
					let n = Math.min(e - this.#o, 1e3 / 30), r = {
						inv_mass: this.#s,
						opts: {
							stiffness: this.#e.v,
							damping: this.#t.v,
							precision: this.#n.v
						},
						settled: !0,
						dt: n * 60 / 1e3
					};
					var i = D_(r, this.#a, this.#r.v, this.#i.v);
					return this.#a = this.#r.v, this.#o = e, P(this.#r, i), r.settled && (this.#l = null), !r.settled;
				});
			}
			return this.#l.promise;
		}
		set(e, t) {
			if (this.#u?.reject(/* @__PURE__ */ Error("Aborted")), t?.instant || this.#r.v === void 0) return this.#l?.abort(), this.#l = null, P(this.#r, P(this.#i, e)), this.#a = e, Promise.resolve();
			t?.preserveMomentum && (this.#s = 0, this.#c = t.preserveMomentum);
			var n = this.#u = Oe();
			return n.promise.catch(Ue), this.#d(e).then(() => {
				n === this.#u && n.resolve(void 0);
			}), n.promise;
		}
		get current() {
			return F(this.#r);
		}
		get damping() {
			return F(this.#t);
		}
		set damping(e) {
			P(this.#t, O_(e, 0, 1));
		}
		get precision() {
			return F(this.#n);
		}
		set precision(e) {
			P(this.#n, e);
		}
		get stiffness() {
			return F(this.#e);
		}
		set stiffness(e) {
			P(this.#e, O_(e, 0, 1));
		}
		get target() {
			return F(this.#i);
		}
		set target(e) {
			this.set(e);
		}
	};
}));
// node_modules/svelte/src/easing/index.js
function j_(e) {
	return e;
}
function M_(e) {
	return e < .5 ? 4 * e * e * e : .5 * (2 * e - 2) ** 3 + 1;
}
function N_(e) {
	return e * e * e;
}
// node_modules/svelte/src/motion/tweened.js
function P_(e, t) {
	if (e === t || e !== e) return () => e;
	let n = typeof e;
	if (n !== typeof t || Array.isArray(e) !== Array.isArray(t)) throw Error("Cannot interpolate values of different type");
	if (Array.isArray(e)) {
		let n = t.map((t, n) => P_(e[n], t));
		return (e) => n.map((t) => t(e));
	}
	if (n === "object") {
		if (!e || !t) throw Error("Object cannot be null");
		if (E_(e) && E_(t)) {
			let n = e.getTime(), r = t.getTime() - n;
			return (e) => new Date(n + e * r);
		}
		let n = Object.keys(t), r = {};
		return n.forEach((n) => {
			r[n] = P_(e[n], t[n]);
		}), (e) => {
			let t = {};
			return n.forEach((n) => {
				t[n] = r[n](e);
			}), t;
		};
	}
	if (n === "number") {
		let n = t - e;
		return (t) => e + t * n;
	}
	return () => t;
}
var F_, I_ = t((() => {
	ul(), Ys(), Qs(), Sn(), un(), Y(), le(), F_ = class e {
		#e;
		#t;
		#n;
		#r = null;
		constructor(e, t = {}) {
			this.#e = /* @__PURE__ */ N(e), this.#t = /* @__PURE__ */ N(e), this.#n = t;
		}
		static of(t, n) {
			let r = new e(t(), n);
			return gr(() => {
				r.set(t());
			}), r;
		}
		set(e, t) {
			P(this.#t, e);
			let { delay: n = 0, duration: r = 400, easing: i = j_, interpolate: a = P_ } = {
				...this.#n,
				...t
			};
			if (r === 0) return this.#r?.abort(), P(this.#e, e), Promise.resolve();
			let o = Js.now() + n, s, c = !1, l = this.#r;
			return this.#r = Zs((t) => {
				if (t < o) return !0;
				if (!c) {
					c = !0;
					let t = this.#e.v;
					s = a(t, e), typeof r == "function" && (r = r(t, e)), l?.abort(), l = null;
				}
				let n = t - o;
				return n > r ? (P(this.#e, e), !1) : (P(this.#e, s(i(n / r))), !0);
			}), this.#r.promise;
		}
		get current() {
			return F(this.#e);
		}
		get target() {
			return F(this.#t);
		}
		set target(e) {
			this.set(e);
		}
	};
})), L_ = t((() => {
	T_(), A_(), I_();
}));
// node_modules/layerchart/dist/utils/motion.svelte.js
function R_(e, t, n) {
	if (!n.controlled) {
		if (typeof window > "u") try {
			let n = t();
			n != null && e.set(n, { instant: !0 });
		} catch {}
		else lr(() => {
			let r = t();
			r != null && Di(() => {
				n.instant?.() ? e.set(r, e.type === "tween" ? { duration: 0 } : { instant: !0 }) : e.set(r, { instant: e.target == null });
			});
		});
	}
}
function z_(e, t, n, r = {}) {
	if (n === void 0) return {
		type: "none",
		get current() {
			return t();
		},
		get target() {
			return t();
		},
		set target(e) {},
		set(e, t) {
			return Promise.resolve();
		}
	};
	let i = G_(n), a = i.type === "spring" ? new K_(e, i.options) : i.type === "tween" ? new q_(e, i.options) : new J_(e);
	return R_(a, t, r), a;
}
function B_(e, t) {
	return z_(e, () => e, t, { controlled: !0 });
}
function V_() {
	let e = 0, t = /* @__PURE__ */ N(!1);
	function n(n) {
		if (e += 1, !n) {
			P(t, !1);
			return;
		}
		let r = e;
		P(t, !0), n.then(() => {
			r === e && P(t, !1);
		}).catch(() => {});
	}
	return {
		handle: n,
		get current() {
			return F(t);
		}
	};
}
function H_(e) {
	if (e === void 0) return null;
	let t = G_(e);
	if (t.type === "none") return null;
	let n = /* @__PURE__ */ new Map();
	function r(e) {
		return t.type === "spring" ? new K_(e, t.options) : new q_(e, t.options);
	}
	return {
		update(e, t) {
			let i = n.get(e);
			i || (i = /* @__PURE__ */ new Map(), n.set(e, i));
			for (let [e, n] of Object.entries(t)) {
				let t = i.get(e);
				t ? t.set(n) : (t = r(n), i.set(e, t));
			}
		},
		get(e) {
			let t = n.get(e);
			if (!t) return null;
			let r = {};
			for (let [e, n] of t) r[e] = n.current;
			return r;
		},
		cleanup(e) {
			for (let t of n.keys()) e.has(t) || n.delete(t);
		}
	};
}
function U_(e, t) {
	let n = W_(e);
	if (!n) return null;
	let r = /* @__PURE__ */ new Map();
	return {
		update(e, i, a, o = !1) {
			let s = r.get(e);
			s || (s = new q_(a?.() ?? i, {
				interpolate: t,
				...n.options
			}), r.set(e, s)), s.set(i, o ? { duration: 0 } : void 0);
		},
		get(e) {
			return r.get(e)?.current ?? null;
		},
		cleanup(e) {
			for (let t of r.keys()) e.has(t) || r.delete(t);
		}
	};
}
function W_(e) {
	let t = G_(e);
	if (t.type === "tween") return t;
}
function G_(e, t) {
	if (typeof e == "object" && "type" in e && "options" in e) return typeof e.options == "object" ? e : {
		type: e.type,
		options: {}
	};
	if (e === void 0) return {
		type: "none",
		options: {}
	};
	if (typeof e == "string") return e === "spring" ? {
		type: "spring",
		options: {}
	} : e === "tween" ? {
		type: "tween",
		options: {}
	} : {
		type: "none",
		options: {}
	};
	if (typeof e == "object" && "type" in e) {
		if (e.type === "spring") {
			let { type: t, ...n } = e;
			return {
				type: "spring",
				options: n
			};
		}
		if (e.type === "tween") {
			let { type: t, ...n } = e;
			return {
				type: "tween",
				options: n
			};
		}
		return {
			type: "none",
			options: {}
		};
	}
	if (t) {
		let n = e[t];
		if (n !== void 0) return G_(n);
	}
	return {
		type: "none",
		options: {}
	};
}
var K_, q_, J_, Y_ = t((() => {
	Y(), es(), L_(), K_ = class extends k_ {
		type = "spring";
		constructor(e, t) {
			super(e, t);
		}
	}, q_ = class extends F_ {
		type = "tween";
		constructor(e, t) {
			super(e, t);
		}
	}, J_ = class {
		type = "none";
		#e = /* @__PURE__ */ N(null);
		#t = /* @__PURE__ */ N(null);
		constructor(e, t = {}) {
			P(this.#e, e, !0), P(this.#t, e, !0);
		}
		set(e, t = {}) {
			return P(this.#e, e, !0), P(this.#t, e, !0), Promise.resolve();
		}
		get current() {
			return F(this.#e);
		}
		get target() {
			return F(this.#t);
		}
		set target(e) {
			this.set(e);
		}
	};
}));
// node_modules/layerchart/dist/utils/common.js
function X_(e) {
	return Array.isArray(e) ? (t) => e.map((e) => X_(e)(t)) : typeof e == "function" ? e : typeof e == "string" || typeof e == "number" ? typeof e == "number" || !e.includes(".") && !e.includes("[") ? (t) => t?.[e] : (t) => pu(t, e) : (e) => e;
}
function Z_(e) {
	return e == null ? [] : Array.isArray(e) ? e : "nodes" in e ? e.nodes : "descendants" in e ? e.descendants() : [];
}
function Q_(e = {}) {
	let { axis: t = !0, legend: n = !1, top: r, left: i, bottom: a, right: o } = e;
	if (t !== !1) return {
		top: r ?? (t === !0 || t === "y" ? 4 : 0),
		left: i ?? (t === !0 || t === "y" ? 20 : 0),
		bottom: (a ?? (t === !0 || t === "x" ? 20 : 0)) + (n ? 32 : 0),
		right: o ?? (t === !0 || t === "x" ? 4 : 0)
	};
}
function $_(e, t) {
	return e?.valueOf() === t?.valueOf();
}
function e1(e, t, n, r) {
	if (e.includes(t)) return t;
	let i = n(t);
	return e.find((e) => $_(n(e), i) && (!r || r(e)));
}
function t1(e) {
	if (typeof e == "object") return e;
	if (e !== void 0) return null;
}
function n1(e, ...t) {
	return typeof e == "function" ? e(...t) : e;
}
var r1 = t((() => {
	gm();
}));
// node_modules/layerchart/dist/utils/scales.svelte.js
function i1(e) {
	return typeof e == "function" && typeof e.range == "function";
}
function Q(e) {
	return typeof e.bandwidth == "function";
}
function a1(e) {
	let t = e.domain();
	return t[0] instanceof Date || t[1] instanceof Date;
}
function o1(e) {
	if (!a1(e) || typeof e.ticks != "function" || typeof e.copy != "function") return !1;
	let t = e.copy().domain([new Date(Date.UTC(2024, 0, 1)), new Date(Date.UTC(2024, 0, 4))]).ticks(3);
	return t.length > 0 && t.every((e) => e.getUTCHours() === 0 && e.getUTCMinutes() === 0 && e.getUTCSeconds() === 0);
}
function s1(e) {
	let t = e;
	return typeof t.invert == "function" && typeof t.interpolate == "function" && !("base" in t) && !("exponent" in t) && !("constant" in t) && !(typeof t.clamp == "function" && t.clamp());
}
function c1(e) {
	let t = e.domain();
	return typeof t[0] == "number" || typeof t[1] == "number";
}
function l1(e) {
	return i1(e) ? e.range() : (console.error("[LayerChart] Your scale doesn't have a `.range` method?"), []);
}
function u1(e) {
	let t = e.domain(), n = e.step(), r = e.range()[0], i = e.paddingOuter?.() ?? e.padding();
	return function(e) {
		let a = Math.floor((e - r) / n - i);
		return t[Math.max(0, Math.min(a, t.length - 1))];
	};
}
function d1(e, t) {
	return Q(e) ? u1(e)(t) : e.invert?.(t);
}
function f1(e, t, n, r) {
	let i = e.copy();
	return t && i.domain(t), n != null && (typeof n == "function" ? i.range(n(r)) : i.range(n)), i;
}
function p1(e, t, n) {
	let r = null;
	if (e && e.length > 0 && e.some((e) => e != null)) r = e.filter((e) => e != null);
	else if (t && t.length > 0 && n) {
		let e = X_(n)(t[0]);
		r = Array.isArray(e) ? e : [e];
	}
	if (r) {
		if (r.some((e) => e instanceof Date)) return a_();
		if (r.some((e) => typeof e == "number")) return Jg();
		if (r.some((e) => typeof e == "string")) return Fg();
	}
	return Jg();
}
function m1(e) {
	return e === 0 || e;
}
function h1(e) {
	return m1(e) ? Array.isArray(e) ? (t) => e.map((e) => typeof e == "function" ? e(t) : t[e]) : typeof e == "function" ? e : (t) => t[e] : null;
}
var g1 = t((() => {
	Y(), gm(), c_(), L_(), r1();
}));
// node_modules/layerchart/dist/attachments/brushable.js
function _1(e) {
	let t = v1(e);
	return (e) => {
		let n = (n) => t(n, e);
		return e.addEventListener("pointerdown", n), () => e.removeEventListener("pointerdown", n);
	};
}
function v1(e) {
	return function(t, n) {
		t.stopPropagation();
		let r = n ?? t.currentTarget;
		if (!r) return;
		let { state: i, edgeSize: a = 6, clearThreshold: o = 2, onChange: s } = e, c = e.axis ?? i.axis, l = i.ctx;
		if (!l) return;
		let u = e.bounds?.(r) ?? r.getBoundingClientRect(), d = e.toPlot ?? ((e) => e), f = (e) => d({
			x: e.clientX - u.left,
			y: e.clientY - u.top
		}), p = f(t), m = e.origin ? e.origin(p) : {
			x: 0,
			y: 0
		};
		if (!m) return;
		let h = (e) => {
			let t = f(e);
			return {
				x: d1(l.xScale, t.x - m.x),
				y: d1(l.yScale, t.y - m.y)
			};
		}, g = i.range, _ = (e, t) => Math.abs(e - t) < a, v = e.mode ?? "create";
		if (!e.mode && i.active) {
			let e = p.y > g.y && p.y < g.y + g.height, t = p.x > g.x && p.x < g.x + g.width;
			c !== "x" && _(p.y, g.y) ? v = "top" : c !== "x" && _(p.y, g.y + g.height) ? v = "bottom" : c !== "y" && _(p.x, g.x) ? v = "left" : c !== "y" && _(p.x, g.x + g.width) ? v = "right" : t && e && (v = "move");
		}
		let y = {
			x: [i.x[0] ?? i.xDomainMin, i.x[1] ?? i.xDomainMax],
			y: [i.y[0] ?? i.yDomainMin, i.y[1] ?? i.yDomainMax],
			value: h(t)
		};
		try {
			r.setPointerCapture(t.pointerId);
		} catch {}
		s?.({
			state: i,
			phase: "start"
		});
		let b = !1;
		function x(e) {
			Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY) >= o && (b = !0);
			let n = h(e);
			v === "create" ? i.setRange(y.value, n) : v === "move" ? i.moveRange(y, n) : i.adjustEdge(v, y, n), s?.({
				state: i,
				phase: "brush"
			});
		}
		function S() {
			o > 0 && !b && v === "create" && (i.reset(), s?.({
				state: i,
				phase: "brush"
			})), window.removeEventListener("pointermove", x), s?.({
				state: i,
				phase: "end"
			});
		}
		window.addEventListener("pointermove", x), window.addEventListener("pointerup", S, { once: !0 });
	};
}
var y1 = t((() => {
	g1();
}));
// node_modules/layerchart/dist/utils/types.js
function b1(e) {
	return e;
}
// node_modules/layerchart/dist/contexts/chart.js
function x1() {
	return T1() ? C1() : E1;
}
function S1(e) {
	return w1(e);
}
var C1, w1, T1, E1, D1 = t((() => {
	es(), [C1, w1, T1] = gt(), E1 = {
		id: Symbol("FallbackChart"),
		registerMark: () => () => {},
		registerComponent: (e) => ({
			id: Symbol("noop"),
			kind: "mark",
			name: "noop",
			parent: null,
			children: [],
			insideCompositeMark: !1
		}),
		series: {
			series: [],
			visibleSeries: [],
			highlightKey: null,
			isVisible: () => !0,
			isHighlighted: () => !1,
			isDefaultSeries: !0,
			allSeriesData: [],
			allSeriesColors: [],
			selectedKeys: {
				isEmpty: () => !0,
				isSelected: () => !1
			}
		},
		tooltip: {
			x: 0,
			y: 0,
			data: null,
			series: [],
			config: {},
			isHoveringTooltipArea: !1,
			isHoveringTooltipContent: !1,
			mode: "manual",
			source: null,
			suppressed: !1,
			show: () => {},
			hide: () => {}
		}
	};
}));
// node_modules/layerchart/dist/contexts/geo.js
function O1() {
	return M1() ? A1() : { projection: void 0 };
}
function k1(e) {
	return j1(e);
}
var A1, j1, M1, N1 = t((() => {
	es(), [A1, j1, M1] = gt();
}));
// node_modules/layerchart/dist/contexts/layer.js
function P1() {
	return I1();
}
function F1(e) {
	return L1(e);
}
var I1, L1, R1 = t((() => {
	es(), [I1, L1] = gt();
}));
// node_modules/layerchart/dist/utils/dataProp.js
function z1(e) {
	return typeof e == "string" || typeof e == "function";
}
function B1(...e) {
	return e.some((e) => e !== void 0 && z1(e));
}
function V1(e, t, n, r = 0) {
	if (e == null) return r;
	if (typeof e == "number") return e;
	let i;
	if (typeof e == "string") i = pu(t, e);
	else if (typeof e == "function") i = e(t);
	else return r;
	if (n) {
		let e = n(i);
		return typeof e == "number" && isFinite(e) ? e : r;
	}
	return typeof i == "number" ? i : r;
}
function H1(e, t) {
	if (e != null) {
		if (typeof e == "number") return e;
		if (typeof e == "string") return pu(t, e);
		if (typeof e == "function") return e(t);
	}
}
function U1(e, t, n, r, i = [0, 0]) {
	let a = H1(e, n), o = H1(t, n);
	return a == null || o == null ? i : r([a, o]) ?? i;
}
function W1(e) {
	return e.startsWith("#") || e.includes("(");
}
function G1(e, t) {
	if (!(typeof e != "string" || W1(e))) return t != null && pu(t, e) !== void 0 ? e : void 0;
}
function K1(e, t) {
	let n = G1(e, t);
	if (n == null) return;
	let r = pu(t, n);
	return typeof r == "string" || typeof r == "boolean" ? n : void 0;
}
function q1(e, t, n, ...r) {
	if (e != null) {
		if (typeof e == "function") {
			let i = e(t, ...r);
			return i == null ? void 0 : typeof i == "string" && W1(i) ? i : J1(i, n);
		}
		if (typeof e == "string") {
			if (W1(e)) return e;
			let r = pu(t, e);
			return r === void 0 ? e : J1(r, n);
		}
	}
}
function J1(e, t) {
	let n = t ? t(e) : void 0;
	return String(n ?? e);
}
function Y1(e, t, ...n) {
	if (e !== void 0) return typeof e == "function" ? e(t, ...n) : e;
}
var X1 = t((() => {
	gm();
}));
// node_modules/svelte/src/transition/index.js
function Z1(e) {
	return e < .5 ? 4 * e * e * e : .5 * (2 * e - 2) ** 3 + 1;
}
function Q1(e, { delay: t = 0, duration: n = 400, easing: r = e0 } = {}) {
	let i = +getComputedStyle(e).opacity;
	return {
		delay: t,
		duration: n,
		easing: r,
		css: (e) => `opacity: ${e * i}`
	};
}
function $1(e, { delay: t = 0, speed: n, duration: r, easing: i = Z1 } = {}) {
	let a = e.getTotalLength(), o = getComputedStyle(e);
	return o.strokeLinecap !== "butt" && (a += parseInt(o.strokeWidth)), r === void 0 ? r = n === void 0 ? 800 : a / n : typeof r == "function" && (r = r(a)), {
		delay: t,
		duration: r,
		easing: i,
		css: (e, t) => `
			stroke-dasharray: ${a};
			stroke-dashoffset: ${t * a};
		`
	};
}
var e0, t0 = t((() => {
	e0 = (e) => e;
}));
// node_modules/layerchart/dist/contexts/facet.js
function n0() {
	return s0() ? a0() : void 0;
}
function r0(e) {
	return o0(e);
}
function i0() {
	let e = x1(), t = n0();
	return (n, r) => {
		if (n != null) return Z_(n);
		let i = t?.();
		return r == null ? Z_(i?.data ?? e.data) : i ? r.filter((e) => i.has(e)) : r;
	};
}
var a0, o0, s0, c0 = t((() => {
	es(), r1(), D1(), [a0, o0, s0] = gt();
}));
// node_modules/layerchart/dist/contexts/isometric.js
function l0() {
	return p0() ? d0() : () => null;
}
function u0(e) {
	return f0(e);
}
var d0, f0, p0, m0 = t((() => {
	es(), [d0, f0, p0] = gt();
}));
// node_modules/layerchart/dist/utils/path.js
function h0(e, t, n, r, [i, a, o, s]) {
	let c = n - i - a, l = r - a - o, u = n - o - s, d = r - s - i;
	return [
		`M${e + i},${t}`,
		`h${c}`,
		a > 0 ? `a${a},${a} 0 0 1 ${a},${a}` : "",
		`v${l}`,
		o > 0 ? `a${o},${o} 0 0 1 ${-o},${o}` : "",
		`h${-u}`,
		s > 0 ? `a${s},${s} 0 0 1 ${-s},${-s}` : "",
		`v${-d}`,
		i > 0 ? `a${i},${i} 0 0 1 ${i},${-i}` : "",
		"z"
	].filter(Boolean).join(" ");
}
function g0(e) {
	if (e == null || e === "" || e === "none") return null;
	let t;
	return t = typeof e == "number" ? [e, e] : Array.isArray(e) ? e.filter((e) => Number.isFinite(e)) : e.split(/[\s,]+/).filter((e) => e.length > 0).map((e) => Number(e.replace("px", ""))).filter((e) => Number.isFinite(e)), t.length === 0 || t.every((e) => e === 0) ? null : (t.length % 2 == 1 && (t = [...t, ...t]), t);
}
function _0(e, t, n = "to right") {
	let r = [], i = 0;
	for (let n = 0; n < e.length; n++) {
		let a = e[n], o = n % 2 == 0 ? t : "transparent";
		r.push(`${o} ${i}px ${i + a}px`), i += a;
	}
	return `repeating-linear-gradient(${n}, ${r.join(", ")})`;
}
function v0(e, t = 0) {
	let n = e;
	return n = n.replace(/([MLTQCSAZ])(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (e, n, r, i) => `${n}${r},${t}`), n = n.replace(/([v])(-?\d*\.?\d+)/g, (e, t, n) => `${t}0`), n = n.replace(/a(-?\d*\.?\d+),(-?\d*\.?\d+) (\d+) (\d+) (\d+) (-?\d*\.?\d+),(-?\d*\.?\d+)/g, (e, t, n, r, i, a, o, s) => `a${t},0 ${r} ${i} ${a} ${o},0`), n;
}
var y0 = t((() => {}));
// node_modules/layerchart/dist/utils/isometric.js
function b0(e, t) {
	return {
		x: e.a * t.x + e.c * t.y + e.e,
		y: e.b * t.x + e.d * t.y + e.f
	};
}
function x0(e) {
	let t = e.a * e.d - e.b * e.c;
	return t === 0 ? null : {
		a: e.d / t,
		b: -e.b / t,
		c: -e.c / t,
		d: e.a / t,
		e: (e.c * e.f - e.d * e.e) / t,
		f: (e.b * e.e - e.a * e.f) / t
	};
}
function S0(e, t) {
	return {
		a: e.a * t.a + e.c * t.b,
		b: e.b * t.a + e.d * t.b,
		c: e.a * t.c + e.c * t.d,
		d: e.b * t.c + e.d * t.d,
		e: e.a * t.e + e.c * t.f + e.e,
		f: e.b * t.e + e.d * t.f + e.f
	};
}
function C0(e) {
	return `matrix(${e.a},${e.b},${e.c},${e.d},${e.e},${e.f})`;
}
function w0(e) {
	return e ? x0({
		...e,
		e: 0,
		f: 0
	}) : null;
}
function T0(e) {
	let t;
	return () => {
		let n = Di(e), r = t !== void 0 && (n?.x !== t?.x || n?.y !== t?.y);
		return t = n, r;
	};
}
function E0(e, t, n, r, i = !0) {
	if (!(r ? n != null || i && e.props.z != null : typeof n == "number") || !t()) return null;
	let a = e.isometricLift;
	return a && (a.x !== 0 || a.y !== 0) ? a : null;
}
function D0(e, [t, n], r, i, a) {
	let o = new Map(e.map((e) => [e, r.b * e[t] + r.d * e[n]]));
	for (let r of e) {
		let e = a(r);
		r[t] += i.x * e, r[n] += i.y * e;
	}
	return e.sort((e, t) => o.get(e) - o.get(t));
}
var O0, k0 = t((() => {
	es(), O0 = Math.acos(Math.tan(Math.PI / 6)) * 180 / Math.PI;
})), A0, j0, M0 = t((() => {
	Y(), es(), X1(), Y_(), t0(), D1(), c0(), N1(), m0(), k0(), A0 = (e, t) => t, j0 = class {
		#e = () => ({});
		#t = /* @__PURE__ */ M(() => this.#e());
		chartCtx = x1();
		markData = i0();
		geo = O1();
		#n = l0();
		#r = /* @__PURE__ */ M(() => B1(F(this.#t).x, F(this.#t).y));
		get dataMode() {
			return F(this.#r);
		}
		set dataMode(e) {
			P(this.#r, e);
		}
		#i = /* @__PURE__ */ M(() => this.dataMode ? this.markData(F(this.#t).data) : []);
		#a = /* @__PURE__ */ M(() => E0(this.chartCtx, this.#n, F(this.#t).z, this.dataMode, !1));
		#o = /* @__PURE__ */ M(() => {
			if (!this.dataMode) return [];
			let e = F(this.#t), t = e.key ?? A0, n = F(this.#i).map((e, n) => {
				let r = t(e, n), i = this.#s(e), a = this.#m?.get(r);
				return {
					d: e,
					key: r,
					x: a?.x ?? i.x,
					y: a?.y ?? i.y
				};
			}), r = this.#n(), i = F(this.#a);
			return !r || !i ? n : D0(n, ["x", "y"], r, i, (t) => this.chartCtx.heightOf(t.d, e.z)[1]);
		});
		get resolvedItems() {
			return F(this.#o);
		}
		set resolvedItems(e) {
			P(this.#o, e);
		}
		#s(e) {
			let t = F(this.#t);
			if (this.geo.projection) {
				let [n, r] = U1(t.x, t.y, e, this.geo.projection);
				return {
					x: n,
					y: r
				};
			}
			return {
				x: V1(t.x, e, this.chartCtx.xScale, 0),
				y: V1(t.y, e, this.chartCtx.yScale, 0)
			};
		}
		#c = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			return typeof e.x == "number" ? e.x : e.x == null && (e.center === "x" || e.center === !0) ? this.chartCtx.width / 2 : 0;
		});
		get trueX() {
			return F(this.#c);
		}
		set trueX(e) {
			P(this.#c, e);
		}
		#l = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			return typeof e.y == "number" ? e.y : e.y == null && (e.center === "y" || e.center === !0) ? this.chartCtx.height / 2 : 0;
		});
		get trueY() {
			return F(this.#l);
		}
		set trueY(e) {
			P(this.#l, e);
		}
		#u = /* @__PURE__ */ M(() => {
			let e = F(this.#t).seriesKey;
			if (e != null) return this.chartCtx.series.series.find((t) => t.key === e);
		});
		get series() {
			return F(this.#u);
		}
		set series(e) {
			P(this.#u, e);
		}
		#d = /* @__PURE__ */ M(() => this.series != null && !this.chartCtx.series.isVisible(this.series.key));
		get hidden() {
			return F(this.#d);
		}
		set hidden(e) {
			P(this.#d, e);
		}
		#f = /* @__PURE__ */ M(() => this.series?.key == null || this.chartCtx.series.visibleSeries.length <= 1 || this.chartCtx.series.isHighlighted(this.series.key, !0) ? 1 : .1);
		get seriesOpacity() {
			return F(this.#f);
		}
		set seriesOpacity(e) {
			P(this.#f, e);
		}
		#p = /* @__PURE__ */ M(() => {
			let e = F(this.#t).opacity;
			return this.seriesOpacity === 1 ? e : (e ?? 1) * this.seriesOpacity;
		});
		get opacity() {
			return F(this.#p);
		}
		set opacity(e) {
			P(this.#p, e);
		}
		#m = null;
		#h;
		#g;
		#_(e, t) {
			let n = F(this.#t).z;
			return !F(this.#a) || typeof n != "number" ? e : (e ?? 0) + F(this.#a)[t] * n;
		}
		get motionX() {
			return this.#_(this.#h.current, "x");
		}
		get motionY() {
			return this.#_(this.#g.current, "y");
		}
		#v = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			if (e.center || e.x != null || e.y != null || F(this.#a)) return `translate(${this.motionX}px, ${this.motionY}px)`;
		});
		get transform() {
			return F(this.#v);
		}
		set transform(e) {
			P(this.#v, e);
		}
		#y = /* @__PURE__ */ M(() => W_(F(this.#t).motion)?.options ? Q1 : () => ({}));
		get defaultTransitionIn() {
			return F(this.#y);
		}
		set defaultTransitionIn(e) {
			P(this.#y, e);
		}
		defaultTransitionInParams = { easing: N_ };
		constructor(e) {
			this.#e = e;
			let t = e(), n = t.initialX ?? (typeof t.x == "number" ? t.x : void 0), r = t.initialY ?? (typeof t.y == "number" ? t.y : void 0);
			if (this.#h = z_(n, () => this.trueX, t.motion), this.#g = z_(r, () => this.trueY, t.motion), this.#m = H_(t.motion), this.#m) {
				let e = this.#m;
				lr(() => {
					if (!this.dataMode) return;
					let t = F(this.#t).key ?? A0, n = /* @__PURE__ */ new Set();
					for (let r = 0; r < F(this.#i).length; r++) {
						let i = F(this.#i)[r], a = t(i, r);
						n.add(a);
						let o = this.#s(i);
						Di(() => e.update(a, o));
					}
					Di(() => e.cleanup(n));
				});
			}
		}
	};
}));
// node_modules/layerchart/dist/components/Group/Group.svg.svelte
function N0(e, t) {
	k(t, !0);
	let n = J(t, "preventTouchMove", 3, !1), r = J(t, "ref", 15), i = /* @__PURE__ */ K(t, P0), a = new j0(() => ({
		preventTouchMove: n(),
		transitionIn: t.transitionIn,
		transitionInParams: t.transitionInParams,
		class: t.class,
		children: t.children,
		x: t.x,
		y: t.y,
		initialX: t.initialX,
		initialY: t.initialY,
		z: t.z,
		data: t.data,
		key: t.key,
		center: t.center,
		motion: t.motion,
		seriesKey: t.seriesKey,
		opacity: t.opacity,
		...i
	})), o = /* @__PURE__ */ N(void 0);
	dr(() => {
		r(F(o));
	});
	let s = /* @__PURE__ */ M(() => t.transitionIn ?? a.defaultTransitionIn), c = /* @__PURE__ */ M(() => t.transitionInParams ?? a.defaultTransitionInParams), l = (e) => {
		n() && e.preventDefault(), t.ontouchmove?.(e);
	};
	var u = B(), d = I(u), f = (e) => {}, p = (e) => {
		var n = B();
		Fs(I(n), 17, () => a.resolvedItems, (e) => e.key, (e, n) => {
			var r = F0();
			Ac(r, () => ({
				class: ["lc-group-g", t.class],
				...i,
				opacity: a.opacity,
				ontouchmove: l,
				[Pc]: { transform: `translate(${F(n).x ?? ""}px, ${F(n).y ?? ""}px)` }
			})), H(na(r), () => t.children ?? Ue), ve(r), V(e, r);
		}), V(e, n);
	}, m = (e) => {
		var n = F0();
		Ac(n, () => ({
			class: ["lc-group-g", t.class],
			...i,
			opacity: a.opacity,
			ontouchmove: l,
			[Pc]: { transform: a.transform }
		})), H(na(n), () => t.children ?? Ue), ve(n), nl(n, (e) => P(o, e), () => F(o)), nc(1, n, () => F(s), () => F(c)), V(e, n);
	};
	U(d, (e) => {
		a.hidden ? e(f) : a.dataMode ? e(p, 1) : e(m, -1);
	}), V(e, u), A();
}
var P0, F0, I0 = t((() => {
	R(), z(), Y(), M0(), P0 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"preventTouchMove",
		"transitionIn",
		"transitionInParams",
		"class",
		"children",
		"ref",
		"x",
		"y",
		"initialX",
		"initialY",
		"z",
		"data",
		"key",
		"center",
		"motion",
		"seriesKey",
		"opacity"
	]), F0 = /* @__PURE__ */ Do("<g><!></g>");
}));
// node_modules/layerchart/dist/components/Group/Group.canvas.svelte
function L0(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, R0), r = new j0(() => ({
		children: t.children,
		...n
	}));
	r.chartCtx.registerComponent({
		name: "Group",
		kind: "group",
		canvasRender: {
			render: (e) => {
				e.translate(r.motionX ?? 0, r.motionY ?? 0), r.opacity != null && (e.globalAlpha *= r.opacity);
			},
			events: {
				click: t.onclick,
				dblclick: t.ondblclick,
				pointerenter: t.onpointerenter,
				pointermove: t.onpointermove,
				pointerleave: t.onpointerleave,
				pointerdown: t.onpointerdown
			},
			deps: () => [
				r.motionX,
				r.motionY,
				r.opacity
			]
		}
	});
	var i = B(), a = I(i), o = (e) => {
		var n = B();
		H(I(n), () => t.children ?? Ue), V(e, n);
	};
	U(a, (e) => {
		r.hidden || e(o);
	}), V(e, i), A();
}
var R0, z0 = t((() => {
	R(), z(), Y(), M0(), R0 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"children"
	]);
}));
// node_modules/layerchart/dist/components/Group/Group.html.svelte
function B0(e, t) {
	k(t, !0);
	let n = J(t, "preventTouchMove", 3, !1), r = J(t, "ref", 15), i = /* @__PURE__ */ K(t, V0), a = new j0(() => ({
		preventTouchMove: n(),
		transitionIn: t.transitionIn,
		transitionInParams: t.transitionInParams,
		class: t.class,
		children: t.children,
		x: t.x,
		y: t.y,
		initialX: t.initialX,
		initialY: t.initialY,
		z: t.z,
		data: t.data,
		key: t.key,
		center: t.center,
		motion: t.motion,
		seriesKey: t.seriesKey,
		opacity: t.opacity,
		...i
	})), o = /* @__PURE__ */ N(void 0);
	dr(() => {
		r(F(o));
	});
	let s = /* @__PURE__ */ M(() => t.transitionIn ?? a.defaultTransitionIn), c = /* @__PURE__ */ M(() => t.transitionInParams ?? a.defaultTransitionInParams), l = (e) => {
		n() && e.preventDefault(), t.ontouchmove?.(e);
	};
	var u = B(), d = I(u), f = (e) => {}, p = (e) => {
		var n = B();
		Fs(I(n), 17, () => a.resolvedItems, (e) => e.key, (e, n) => {
			var r = H0();
			Ac(r, () => ({
				...i,
				class: ["lc-group-div", t.class],
				ontouchmove: l,
				[Pc]: {
					transform: `translate(${F(n).x ?? ""}px, ${F(n).y ?? ""}px)`,
					opacity: a.opacity
				}
			}), void 0, void 0, void 0, "svelte-ytw4hl"), H(na(r), () => t.children ?? Ue), ve(r), V(e, r);
		}), V(e, n);
	}, m = (e) => {
		var n = H0();
		Ac(n, () => ({
			...i,
			class: ["lc-group-div", t.class],
			ontouchmove: l,
			[Pc]: {
				transform: a.transform,
				opacity: a.opacity
			}
		}), void 0, void 0, void 0, "svelte-ytw4hl"), H(na(n), () => t.children ?? Ue), ve(n), nl(n, (e) => P(o, e), () => F(o)), nc(1, n, () => F(s), () => F(c)), V(e, n);
	};
	U(d, (e) => {
		a.hidden ? e(f) : a.dataMode ? e(p, 1) : e(m, -1);
	}), V(e, u), A();
}
var V0, H0, U0 = t((() => {
	R(), z(), Y(), M0(), V0 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"preventTouchMove",
		"transitionIn",
		"transitionInParams",
		"class",
		"children",
		"ref",
		"x",
		"y",
		"initialX",
		"initialY",
		"z",
		"data",
		"key",
		"center",
		"motion",
		"seriesKey",
		"opacity"
	]), H0 = /* @__PURE__ */ To("<div><!></div>");
}));
// node_modules/layerchart/dist/components/Group/Group.svelte
function W0(e, t) {
	k(t, !0);
	let n = P1(), r = J(t, "ref", 15), i = /* @__PURE__ */ K(t, G0);
	var a = B(), o = I(a), s = (e) => {
		N0(e, q(() => i, {
			get ref() {
				return r();
			},
			set ref(e) {
				r(e);
			}
		}));
	}, c = (e) => {
		L0(e, q(() => i));
	}, l = (e) => {
		B0(e, q(() => i, {
			get ref() {
				return r();
			},
			set ref(e) {
				r(e);
			}
		}));
	};
	U(o, (e) => {
		n === "svg" ? e(s) : n === "canvas" ? e(c, 1) : n === "html" && e(l, 2);
	}), V(e, a), A();
}
var G0, K0 = t((() => {
	R(), z(), Y(), R1(), I0(), z0(), U0(), G0 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref"
	]);
}));
R(), z(), Y(), K0(), c0();
function q0(e, t) {
	k(t, !0), r0(() => t.facet), W0(e, {
		get x() {
			return t.facet.x;
		},
		get y() {
			return t.facet.y;
		},
		children: (e, n) => {
			var r = B();
			H(I(r), () => t.children ?? Ue, () => ({ facet: t.facet })), V(e, r);
		},
		$$slots: { default: !0 }
	}), A();
}
R(), z(), Y(), D1();
function J0(e, t) {
	k(t, !0);
	let n = x1();
	var r = B(), i = I(r), a = (e) => {
		var r = B();
		Fs(I(r), 17, () => n.facet.panels, (e) => e.key, (e, n) => {
			q0(e, {
				get facet() {
					return F(n);
				},
				get children() {
					return t.children;
				}
			});
		}), V(e, r);
	}, o = (e) => {
		var r = B();
		H(I(r), () => t.children ?? Ue, () => ({ facet: n.facet.panels[0] })), V(e, r);
	};
	U(i, (e) => {
		n.facet.enabled ? e(a) : e(o, -1);
	}), V(e, r), A();
}
// node_modules/layerchart/dist/views/view.js
function Y0(e) {
	return e == null ? null : typeof e == "function" ? e() : e;
}
function X0(e) {
	$0 || ($0 = !0, console.warn(`LayerChart: this chart's \`isometric\` can't draw height in a ${e} layer, so it lies flat. Import \`isometric\` from 'layerchart' or 'layerchart/${e}'.`));
}
function Z0(e) {
	return e == null || e.type === "isometric";
}
function Q0(e, t) {
	ev || (ev = !0, console.warn(`LayerChart: a ${e} layer can't draw through a \`${t.type}\` view, so it's drawn flat. Use a 3D layer (\`WebGL\` from '@layerchart/webgl'), or set \`ignoreTransform\` on the layer to draw it over the scene.`));
}
var $0, ev, tv = t((() => {
	$0 = !1, ev = !1;
}));
R(), z(), Y(), D1(), R1(), m0(), tv(), k0();
var nv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"ref",
	"innerRef",
	"zIndex",
	"pointerEvents",
	"viewBox",
	"ignoreTransform",
	"center",
	"clip",
	"class",
	"title",
	"defs",
	"children"
]), rv = /* @__PURE__ */ Do("<title class=\"lc-layout-svg-title\"> </title>"), iv = /* @__PURE__ */ Do("<svg><!><defs><!></defs><g class=\"lc-layout-svg-g\"><g class=\"lc-layout-svg-g-transform\"><!></g></g></svg>");
function av(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = J(t, "innerRef", 15), i = J(t, "zIndex", 3, 0), a = J(t, "ignoreTransform", 3, !1), o = J(t, "center", 3, !1), s = /* @__PURE__ */ K(t, nv), c = /* @__PURE__ */ N(void 0), l = /* @__PURE__ */ N(void 0);
	dr(() => {
		n(F(c));
	}), dr(() => {
		r(F(l));
	});
	let u = x1(), d = /* @__PURE__ */ M(() => u.layerMatrix({
		ignoreTransform: a(),
		center: o()
	}));
	F1("svg"), u0(() => a() ? null : u.isometricMatrix), lr(() => {
		!a() && !Z0(u.view) && Q0("svg", u.view);
	});
	let f = /* @__PURE__ */ M(() => t.clip ?? (u.props.transform?.mode ?? "none") !== "none");
	var p = iv();
	Ac(p, () => ({
		viewBox: t.viewBox,
		width: u.containerWidth,
		height: u.containerHeight,
		class: ["lc-layout-svg", t.class],
		role: "figure",
		...s,
		[Nc]: {
			disablePointerEvents: t.pointerEvents === !1,
			clip: F(f)
		},
		[Pc]: { "z-index": i() }
	}), void 0, void 0, void 0, "svelte-6boec");
	var m = na(p), h = (e) => {
		var n = B();
		H(I(n), () => t.title), V(e, n);
	}, g = (e) => {
		var n = rv(), r = ra(n, !0);
		_r(() => Lo(r, t.title)), V(e, n);
	};
	U(m, (e) => {
		typeof t.title == "function" ? e(h) : t.title && e(g, 1);
	});
	var _ = L(m);
	H(na(_), () => t.defs ?? Ue), ve(_);
	var v = L(_), y = na(v);
	J0(na(y), {
		children: (e, n) => {
			let r = () => (n?.()).facet;
			var i = B();
			H(I(i), () => t.children ?? Ue, () => ({
				ref: F(c),
				facet: r()
			})), V(e, i);
		},
		$$slots: { default: !0 }
	}), ve(y), ve(v), nl(v, (e) => P(l, e), () => F(l)), ve(p), nl(p, (e) => P(c, e), () => F(c)), _r((e) => {
		Oc(v, "transform", `translate(${u.padding.left ?? ""}, ${u.padding.top ?? ""})`), Oc(y, "transform", e);
	}, [() => F(d) ? C0(F(d)) : void 0]), V(e, p), A();
}
// node_modules/layerchart/dist/utils/attributes.js
function ov(e) {
	return typeof e == "object" && !!e && typeof e != "function";
}
function sv(e, t, ...n) {
	return ov(e) ? {
		...e,
		class: W(t, ...n, e.class)
	} : { class: W(t, ...n) };
}
var cv = t((() => {
	bs();
}));
R(), z(), Y(), D1(), cv();
var lv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"RectClipPath",
	"full",
	"disabled"
]);
function uv(e, t) {
	k(t, !0);
	let n = J(t, "full", 3, !1), r = J(t, "disabled", 3, !1), i = /* @__PURE__ */ K(t, lv), a = x1();
	var o = B(), s = I(o);
	{
		let e = /* @__PURE__ */ M(() => n() && a.padding.left ? -a.padding.left : 0), o = /* @__PURE__ */ M(() => n() && a.padding.top ? -a.padding.top : 0), c = /* @__PURE__ */ M(() => a.height + (n() ? (a.padding?.top ?? 0) + (a.padding?.bottom ?? 0) : 0)), l = /* @__PURE__ */ M(() => a.width + (n() ? (a.padding?.left ?? 0) + (a.padding?.right ?? 0) : 0)), u = /* @__PURE__ */ M(() => sv(i, "lc-chart-clip-path"));
		G(s, () => t.RectClipPath, (t, n) => {
			n(t, q({
				get x() {
					return F(e);
				},
				get y() {
					return F(o);
				},
				get disabled() {
					return r();
				},
				get height() {
					return F(c);
				},
				get width() {
					return F(l);
				}
			}, () => F(u)));
		});
	}
	V(e, o), A();
}
// node_modules/layerchart/dist/utils/createId.js
function dv(e, t) {
	return `${e}-${t}`;
}
R(), z(), Y(), Y_();
function fv(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "id", 19, () => dv("clipPath-", n)), i = J(t, "x", 3, 0), a = J(t, "y", 3, 0), o = J(t, "disabled", 3, !1), s = J(t, "invert", 3, !1), c = z_(t.initialX ?? i(), () => i(), t.motion && G_(t.motion, "x")), l = z_(t.initialY ?? a(), () => a(), t.motion && G_(t.motion, "y")), u = z_(t.initialWidth ?? t.width, () => t.width, t.motion && G_(t.motion, "width")), d = z_(t.initialHeight ?? t.height, () => t.height, t.motion && G_(t.motion, "height")), f = /* @__PURE__ */ M(() => `M${c.current},${l.current} h${u.current} v${d.current} h${-u.current} Z`);
	var p = B(), m = I(p);
	{
		let e = (e, n) => {
			let i = () => (n?.()).url;
			var a = B();
			H(I(a), () => t.children ?? Ue, () => ({
				id: r(),
				url: i()
			})), V(e, a);
		};
		G(m, () => t.ClipPath, (t, n) => {
			n(t, {
				get id() {
					return r();
				},
				get disabled() {
					return o();
				},
				get invert() {
					return s();
				},
				get path() {
					return F(f);
				},
				children: e,
				$$slots: { default: !0 }
			});
		});
	}
	V(e, p), A();
}
// node_modules/layerchart/dist/components/ClipPath/ClipPath.shared.svelte.js
var pv, mv = t((() => {
	Y(), D1(), pv = class {
		#e = () => ({});
		chartCtx = x1();
		#t = /* @__PURE__ */ M(() => `M0,0 H${this.chartCtx.width} V${this.chartCtx.height} H0 Z`);
		get outerRect() {
			return F(this.#t);
		}
		set outerRect(e) {
			P(this.#t, e);
		}
		#n = /* @__PURE__ */ M(() => {
			let e = this.#e();
			return e.invert && e.path ? `${this.outerRect} ${e.path}` : e.path;
		});
		get effectivePath() {
			return F(this.#n);
		}
		set effectivePath(e) {
			P(this.#n, e);
		}
		constructor(e) {
			this.#e = e;
		}
	};
}));
// node_modules/layerchart/dist/components/ClipPath/ClipPath.svg.svelte
function hv(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "id", 19, () => dv("clipPath-", n)), i = J(t, "disabled", 3, !1), a = /* @__PURE__ */ K(t, gv), o = new pv(() => ({
		id: r(),
		useId: t.useId,
		disabled: i(),
		children: t.children,
		clip: t.clip,
		...a
	})), s = /* @__PURE__ */ M(() => `url(#${r()})`);
	var c = bv(), l = I(c), u = na(l);
	Ac(u, () => ({
		id: r(),
		...a
	}));
	var d = na(u), f = (e) => {
		var n = B();
		H(I(n), () => t.clip, () => ({ id: r() })), V(e, n);
	}, p = (e) => {
		var n = _v();
		_r(() => {
			Oc(n, "d", o.effectivePath), Oc(n, "clip-rule", t.invert ? "evenodd" : void 0);
		}), V(e, n);
	};
	U(d, (e) => {
		t.clip ? e(f) : o.effectivePath && e(p, 1);
	});
	var m = L(d), h = (e) => {
		var n = vv();
		_r(() => Oc(n, "href", `#${t.useId ?? ""}`)), V(e, n);
	};
	U(m, (e) => {
		t.useId && e(h);
	}), ve(u), ve(l);
	var g = L(l), _ = (e) => {
		var n = B(), a = I(n), o = (e) => {
			var n = B();
			H(I(n), () => t.children, () => ({
				id: r(),
				url: F(s),
				useId: t.useId
			})), V(e, n);
		}, c = (e) => {
			var n = yv();
			let i;
			H(na(n), () => t.children, () => ({
				id: r(),
				url: F(s),
				useId: t.useId
			})), ve(n), _r(() => i = _c(n, "", i, { "clip-path": F(s) })), V(e, n);
		};
		U(a, (e) => {
			i() ? e(o) : e(c, -1);
		}), V(e, n);
	};
	U(g, (e) => {
		t.children && e(_);
	}), V(e, c), A();
}
var gv, _v, vv, yv, bv, xv = t((() => {
	R(), z(), Y(), mv(), gv = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"id",
		"useId",
		"disabled",
		"children",
		"clip"
	]), _v = /* @__PURE__ */ Do("<path></path>"), vv = /* @__PURE__ */ Do("<use></use>"), yv = /* @__PURE__ */ Do("<g class=\"lc-clip-path-g\"><!></g>"), bv = /* @__PURE__ */ Do("<defs><clipPath><!><!></clipPath></defs><!>", 1);
}));
R(), z(), Y(), xv();
var Sv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Cv(e, t) {
	let n = /* @__PURE__ */ K(t, Sv);
	fv(e, q({ get ClipPath() {
		return hv;
	} }, () => n));
}
R(), z(), Y();
var wv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Tv(e, t) {
	let n = /* @__PURE__ */ K(t, wv);
	uv(e, q({ get RectClipPath() {
		return Cv;
	} }, () => n));
}
// node_modules/layerchart/dist/components/ClipPath/ClipPath.canvas.svelte
function Ev(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "id", 19, () => dv("clipPath-", n)), i = J(t, "disabled", 3, !1), a = J(t, "invert", 3, !1), o = /* @__PURE__ */ K(t, Dv), s = new pv(() => ({
		id: r(),
		useId: t.useId,
		disabled: i(),
		invert: a(),
		children: t.children,
		...o
	})), c = /* @__PURE__ */ M(() => `url(#${r()})`), l = /* @__PURE__ */ M(() => s.effectivePath ? new Path2D(s.effectivePath) : void 0);
	s.chartCtx.registerComponent({
		name: "ClipPath",
		kind: "group",
		canvasRender: {
			render: (e) => {
				!i() && F(l) && e.clip(F(l), a() ? "evenodd" : "nonzero");
			},
			deps: () => [
				i(),
				F(l),
				a()
			]
		}
	});
	var u = B(), d = I(u), f = (e) => {
		var n = B();
		H(I(n), () => t.children, () => ({
			id: r(),
			url: F(c),
			useId: t.useId
		})), V(e, n);
	};
	U(d, (e) => {
		t.children && e(f);
	}), V(e, u), A();
}
var Dv, Ov = t((() => {
	R(), z(), Y(), mv(), Dv = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"id",
		"useId",
		"disabled",
		"invert",
		"children"
	]);
}));
R(), z(), Y(), Ov();
var kv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Av(e, t) {
	let n = /* @__PURE__ */ K(t, kv);
	fv(e, q({ get ClipPath() {
		return Ev;
	} }, () => n));
}
R(), z(), Y();
var jv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Mv(e, t) {
	let n = /* @__PURE__ */ K(t, jv);
	uv(e, q({ get RectClipPath() {
		return Av;
	} }, () => n));
}
R(), z(), Y(), mv();
var Nv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"id",
	"useId",
	"disabled",
	"invert",
	"children"
]), Pv = /* @__PURE__ */ To("<div class=\"lc-clip-path-div\"><!></div>");
function Fv(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "id", 19, () => dv("clipPath-", n)), i = J(t, "disabled", 3, !1), a = J(t, "invert", 3, !1), o = /* @__PURE__ */ K(t, Nv), s = new pv(() => ({
		id: r(),
		useId: t.useId,
		disabled: i(),
		invert: a(),
		children: t.children,
		...o
	})), c = /* @__PURE__ */ M(() => `url(#${r()})`);
	var l = B(), u = I(l), d = (e) => {
		var n = B(), o = I(n), l = (e) => {
			var n = B();
			H(I(n), () => t.children, () => ({
				id: r(),
				url: F(c),
				useId: t.useId
			})), V(e, n);
		}, u = (e) => {
			var n = Pv();
			let i;
			H(na(n), () => t.children, () => ({
				id: r(),
				url: F(c),
				useId: t.useId
			})), ve(n), _r(() => i = _c(n, "", i, {
				position: "absolute",
				inset: "0",
				"clip-path": a() ? `path(evenodd, "${s.effectivePath}")` : `path("${s.effectivePath}")`
			})), V(e, n);
		};
		U(o, (e) => {
			i() || !s.effectivePath ? e(l) : e(u, -1);
		}), V(e, n);
	};
	U(u, (e) => {
		t.children && e(d);
	}), V(e, l), A();
}
R(), z(), Y();
var Iv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Lv(e, t) {
	let n = /* @__PURE__ */ K(t, Iv);
	fv(e, q({ get ClipPath() {
		return Fv;
	} }, () => n));
}
R(), z(), Y();
var Rv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function zv(e, t) {
	let n = /* @__PURE__ */ K(t, Rv);
	uv(e, q({ get RectClipPath() {
		return Lv;
	} }, () => n));
}
R(), z(), Y(), R1();
var Bv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Vv(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, Bv);
	var i = B(), a = I(i), o = (e) => {
		Tv(e, q(() => r));
	}, s = (e) => {
		Mv(e, q(() => r));
	}, c = (e) => {
		zv(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
// node_modules/layerchart/dist/utils/math.js
function Hv(e) {
	return e * Math.PI / 180;
}
function Uv(e) {
	return 180 / Math.PI * e;
}
function Wv(e, t) {
	let n = Math.atan2(t, e);
	return n += Math.PI / 2, n < 0 && (n += 2 * Math.PI), {
		radius: Math.sqrt(e ** 2 + t ** 2),
		radians: n
	};
}
function Gv(e, t) {
	let n = t.x - e.x, r = t.y - e.y, i = Math.atan2(r, n), a = Math.sqrt(n * n + r * r);
	return {
		radians: i,
		angle: Uv(i),
		length: a
	};
}
function Kv(e) {
	return typeof e == "number" ? e : Number(e.replace("%", "")) / 100;
}
function qv(e, t) {
	return e instanceof Date ? new Date(e.getTime() + t) : e + t;
}
// node_modules/layerchart/dist/utils/quadtree.js
function Jv(e, t = !0) {
	let n = [];
	return e.visit((e, r, i, a, o) => {
		(t || Array.isArray(e)) && n.push({
			x: r,
			y: i,
			width: a - r,
			height: o - i
		});
	}), n;
}
// node_modules/layerchart/dist/utils/array.js
function Yv(e, t) {
	return e.length === t.length && e.every((e) => t.includes(e));
}
// node_modules/mimic-function/index.js
function Xv(e, t, { ignoreNonConfigurable: n = !1 } = {}) {
	let { name: r } = e;
	for (let r of Reflect.ownKeys(t)) Zv(e, t, r, n);
	return $v(e, t), ry(e, t, r), e;
}
var Zv, Qv, $v, ey, ty, ny, ry, iy = t((() => {
	Zv = (e, t, n, r) => {
		if (n === "length" || n === "prototype" || n === "arguments" || n === "caller") return;
		let i = Object.getOwnPropertyDescriptor(e, n), a = Object.getOwnPropertyDescriptor(t, n);
		(Qv(i, a) || !r) && Object.defineProperty(e, n, a);
	}, Qv = function(e, t) {
		return e === void 0 || e.configurable || e.writable === t.writable && e.enumerable === t.enumerable && e.configurable === t.configurable && (e.writable || e.value === t.value);
	}, $v = (e, t) => {
		let n = Object.getPrototypeOf(t);
		n !== Object.getPrototypeOf(e) && Object.setPrototypeOf(e, n);
	}, ey = (e, t) => `/* Wrapped ${e}*/\n${t}`, ty = Object.getOwnPropertyDescriptor(Function.prototype, "toString"), ny = Object.getOwnPropertyDescriptor(Function.prototype.toString, "name"), ry = (e, t, n) => {
		let r = n === "" ? "" : `with ${n.trim()}() `, i = ey.bind(null, r, t.toString());
		Object.defineProperty(i, "name", ny);
		let { writable: a, enumerable: o, configurable: s } = ty;
		Object.defineProperty(e, "toString", {
			value: i,
			writable: a,
			enumerable: o,
			configurable: s
		});
	};
}));
// node_modules/memoize/distribution/index.js
function ay(e, t) {
	let n = e.get(t);
	if (n) {
		if (n.maxAge <= Date.now()) e.delete(t);
		else return n;
	}
}
function oy(e, { cacheKey: t, cache: n = /* @__PURE__ */ new Map(), maxAge: r } = {}) {
	if (r === 0) return e;
	if (typeof r == "number" && Number.isFinite(r)) {
		if (r > cy) throw TypeError(`The \`maxAge\` option cannot exceed ${cy}.`);
		if (r < 0) throw TypeError("The `maxAge` option should not be a negative number.");
	}
	let i = function(...a) {
		let o = t ? t(a) : a[0], s = ay(n, o);
		if (s) return s.data;
		let c = e.apply(this, a), l = typeof r == "function" ? r(...a) : r;
		if (l !== void 0 && l !== 1e400) {
			if (!Number.isFinite(l)) throw TypeError("The `maxAge` function must return a finite number, `0`, or `Infinity`.");
			if (l <= 0) return c;
			if (l > cy) throw TypeError(`The \`maxAge\` function result cannot exceed ${cy}.`);
		}
		if (n.set(o, {
			data: c,
			maxAge: l === void 0 || l === 1e400 ? 1e400 : Date.now() + l
		}), l !== void 0 && l !== 1e400) {
			let e = setTimeout(() => {
				n.delete(o), uy.get(i)?.delete(e);
			}, l);
			e.unref?.();
			let t = uy.get(i) ?? /* @__PURE__ */ new Set();
			t.add(e), uy.set(i, t);
		}
		return c;
	};
	return Xv(i, e, { ignoreNonConfigurable: !0 }), ly.set(i, n), dy.set(i, t ?? ((e) => e[0])), i;
}
function sy(e) {
	let t = ly.get(e);
	if (!t) throw TypeError("Can't clear a function that was not memoized!");
	if (typeof t.clear != "function") throw TypeError("The cache Map can't be cleared!");
	t.clear();
	for (let t of uy.get(e) ?? []) clearTimeout(t);
	uy.delete(e);
}
var cy, ly, uy, dy, fy = t((() => {
	iy(), cy = 0x7fffffff, ly = /* @__PURE__ */ new WeakMap(), uy = /* @__PURE__ */ new WeakMap(), dy = /* @__PURE__ */ new WeakMap();
}));
// node_modules/layerchart/dist/utils/string.js
function py(e, t) {
	try {
		let n = document.getElementById(by);
		if (!n) {
			let e = document.createElementNS("http://www.w3.org/2000/svg", "svg");
			e.style.width = "0", e.style.height = "0", e.style.position = "absolute", e.style.top = "-100%", e.style.left = "-100%", n = document.createElementNS("http://www.w3.org/2000/svg", "text"), n.setAttribute("id", by), e.appendChild(n), document.body.appendChild(e);
		}
		return Object.assign(n.style, t), n.textContent = e, n.getComputedTextLength();
	} catch {
		return null;
	}
}
function my() {
	sy(xy);
}
function hy(e, t, n, r) {
	if (!e || typeof window > "u") return;
	let i = Cy.get(e);
	if (!i?.isConnected) {
		let t = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		t.setAttribute("aria-hidden", "true"), t.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none", i = document.createElementNS("http://www.w3.org/2000/svg", "text"), t.appendChild(i), e.appendChild(t), Cy.set(e, i);
	}
	i.setAttribute("class", typeof t == "string" ? t : ""), typeof n == "number" || typeof n == "string" ? i.setAttribute("font-size", String(n)) : i.removeAttribute("font-size"), i.style.cssText = r ?? "";
	let a = getComputedStyle(i), o = {};
	for (let e of Sy) o[e] = a[e];
	return i.removeAttribute("class"), i.removeAttribute("font-size"), i.removeAttribute("style"), o;
}
function gy(e, t, n, r) {
	if (!t) return e;
	let i = t * Math.PI / 180, a = Math.cos(i), o = Math.sin(i), s = [
		[e.x, e.y],
		[e.x + e.width, e.y],
		[e.x, e.y + e.height],
		[e.x + e.width, e.y + e.height]
	].map(([e, t]) => {
		let i = e - n, s = t - r;
		return [n + i * a - s * o, r + i * o + s * a];
	}), c = s.map(([e]) => e), l = s.map(([, e]) => e), u = Math.min(...c), d = Math.min(...l);
	return {
		x: u,
		y: d,
		width: Math.max(...c) - u,
		height: Math.max(...l) - d
	};
}
function _y(e, t, n, r = {}) {
	let { style: i, textAnchor: a = "start", verticalAnchor: o = "middle", dx: s = 0, dy: c = 0, rotate: l = 0 } = r, u = Number.parseFloat(i?.fontSize ?? "") || r.fontSize || 16, d = r.lineHeight ?? u, f = i ?? { fontSize: `${u}px` }, p = Array.isArray(e) ? e : [e], m = p.reduce((e, t) => {
		let n = xy(t, f) ?? t.length * u * .6;
		return Math.max(e, n);
	}, 0), h = p.length > 1 ? d * p.length : u, g = t + s, _ = n + c;
	return gy({
		x: a === "end" ? g - m : a === "middle" ? g - m / 2 : g,
		y: o === "end" ? _ - h : o === "middle" ? _ - h / 2 : _,
		width: m,
		height: h
	}, l, t, n);
}
function vy(e) {
	return e.replace(/^\w/, (e) => e.toUpperCase());
}
function yy(e, { position: t = "end", ellipsis: n = wy, maxWidth: r, style: i, maxChars: a }) {
	if (!e) return "";
	if (r === void 0 && a === void 0) return e;
	let o = e;
	if (a !== void 0 && e.length > a) {
		if (t === "start") o = n + e.slice(-a);
		else if (t === "middle") {
			let t = Math.floor(a / 2);
			o = e.slice(0, t) + n + e.slice(-t);
		} else o = e.slice(0, a) + n;
	}
	if (r !== void 0) {
		let e = xy(o, i);
		if (e === null || e <= r) return o;
		let a = r - (xy(n, i) ?? 0);
		if (t === "start") {
			let e = o.slice(n.length), t = xy(e, i);
			for (; t !== null && t > a && e.length > 0;) e = e.slice(1), t = xy(e, i);
			return n + e;
		}
		if (t === "middle") {
			let e = a / 2, t = "", s = "", c = "", l = "";
			for (let a = 0, u = o.length - 1; a < o.length && u >= 0; a++, u--) {
				let d = o.slice(0, a + 1), f = o.slice(u), p = xy(d, i), m = xy(f, i);
				p !== null && p <= e && (t = d), m !== null && m <= e && (s = f);
				let h = xy(t + n + s, i);
				if (h !== null && h <= r) c = t, l = s;
				else break;
			}
			return c + n + l;
		}
		{
			let e = o.slice(0, -n.length), t = xy(e + n, i);
			for (; t !== null && t > r && e.length > 0;) e = e.slice(0, -1), t = xy(e + n, i);
			return e + n;
		}
	}
	return o;
}
var by, xy, Sy, Cy, wy, Ty = t((() => {
	fy(), by = "__text_measurement_id", xy = oy(py, { cacheKey: ([e, t]) => `${e}_${JSON.stringify(t)}` }), Sy = [
		"fontFamily",
		"fontSize",
		"fontStyle",
		"fontWeight",
		"fontStretch",
		"fontVariant",
		"letterSpacing",
		"wordSpacing",
		"textTransform"
	], Cy = /* @__PURE__ */ new WeakMap(), wy = "…";
}));
Ty(), du();
function Ey(e, t, n) {
	return t ? Dy(t[e], n) : n;
}
function Dy(e = [], t) {
	return Array.isArray(t) === !0 ? t.map((t, n) => t === null ? e[n] : t) : e;
}
function Oy(e, { domain: t, scale: n, padding: r, nice: i, reverse: a, width: o, height: s, range: c, percentRange: l }) {
	let u = Ly(e, o, s, a, c, l), d = n.copy();
	if (d.domain(t), (!d.interpolator || typeof d.interpolator == "function" && d.interpolator().name.startsWith("identity")) && d.range(u), r && d.domain(Ay(d, r)), (i === !0 || typeof i == "number") && (typeof d.nice == "function" ? d.nice(typeof i == "number" ? i : void 0) : console.error(`[Layer Chart] You set \`${e}Nice: true\` but the ${e}Scale does not have a \`.nice\` method. Ignoring...`)), typeof d.domain == "function" && typeof d.invert == "function") {
		let [e, t] = d.domain();
		typeof e == "number" && typeof t == "number" && e === t && d.domain([e, e + 1]);
	}
	return d;
}
var ky = [
	"scaleThreshold",
	"scaleQuantile",
	"scaleQuantize",
	"scaleSequentialQuantile"
];
function Ay(e, t) {
	if (typeof e.range != "function") throw Error("Scale method `range` must be a function");
	if (typeof e.domain != "function") throw Error("Scale method `domain` must be a function");
	if (!Array.isArray(t) || ky.includes(My(e)) || Ny(e) === !0) return e.domain();
	let { lift: n, ground: r } = Gy(e), i = e.domain()[0], a = Object.prototype.toString.call(i) === "[object Date]", [o, s] = e.domain().map((e) => n(a ? e.getTime() : e)), [c, l] = e.range(), u = t[0] || 0, d = t[1] || 0, f = (s - o) / (Math.abs(l - c) - u - d);
	return [o - u * f, d * f + s].map((e) => r(a ? new Date(e).getTime() : e));
}
function jy(e, t = "") {
	return `scale${vy(t)}${vy(e)}`;
}
function My(e) {
	if (typeof e.bandwidth == "function") return typeof e.paddingInner == "function" ? jy("band") : jy("point");
	if (Yv(Object.keys(e), [
		"domain",
		"range",
		"unknown",
		"copy"
	])) return jy("ordinal");
	let t = "";
	if (e.interpolator && (t = e.domain().length === 3 ? "diverging" : "sequential"), e.quantiles) return jy("quantile", t);
	if (e.thresholds) return jy("quantize", t);
	if (e.constant) return jy("symlog", t);
	if (e.base) return jy("log", t);
	if (e.exponent) return e.exponent() === .5 ? jy("sqrt", t) : jy("pow", t);
	if (Yv(Object.keys(e), [
		"domain",
		"range",
		"invertExtent",
		"unknown",
		"copy"
	])) return jy("threshold");
	if (Yv(Object.keys(e), [
		"invert",
		"range",
		"domain",
		"unknown",
		"copy",
		"ticks",
		"tickFormat",
		"nice"
	])) return jy("identity");
	if (Yv(Object.keys(e), [
		"invert",
		"domain",
		"range",
		"rangeRound",
		"round",
		"clamp",
		"unknown",
		"copy",
		"ticks",
		"tickFormat",
		"nice"
	])) return jy("radial");
	if (t) return jy(t);
	if (e.domain()[0] instanceof Date) {
		let t = /* @__PURE__ */ new Date(), n = "";
		return t.getDay = () => n = "time", t.getUTCDay = () => n = "utc", e.tickFormat(0, "%a")(t), jy(n);
	}
	return jy("linear");
}
function Ny(e) {
	return !!(typeof e.bandwidth == "function" || Yv(Object.keys(e), [
		"domain",
		"range",
		"unknown",
		"copy"
	]));
}
function Py(e, t, n) {
	let r = Object.entries(n).reduce((e, [n, r]) => {
		let i = Ny(r.scale) === !0 ? "ordinal" : "other";
		return e[i] || (e[i] = {}), e[i][n] = t[n], e;
	}, {
		ordinal: !1,
		other: !1
	}), i = {};
	if (r.ordinal) {
		let t = Object.fromEntries(Object.entries(n).map(([e, t]) => [e, t.sort]));
		i = Fy(e, r.ordinal, t);
	}
	if (r.other) {
		let t = qy(e, r.other);
		i = {
			...i,
			...t
		};
	}
	return i;
}
function Fy(e, t, n = {}) {
	if (!Array.isArray(e)) throw TypeError(`The first argument of calcUniques() must be an array. You passed in a ${typeof e}. If you got this error using the <Chart> component, consider passing a flat array to the \`flatData\` prop`);
	if (Array.isArray(t) || t == null) throw TypeError("The second argument of calcUniques() must be an object with field names as keys and accessor functions as values.");
	let r = {}, i = Object.keys(t);
	for (let a of i) {
		let i = new su(), o = t[a];
		if (!o) continue;
		for (let t of e) {
			let e = o(t);
			if (Array.isArray(e)) for (let t of e) i.add(t);
			else i.add(e);
		}
		let s = Array.from(i);
		(n.sort === !0 || n[a] === !0) && s.sort((e, t) => typeof e == "number" && typeof t == "number" ? e - t : String(e).localeCompare(String(t))), r[a] = s;
	}
	return r;
}
function Iy(e, t, n, r, i) {
	let a, o;
	return i === !0 ? (a = 0, o = 100) : (a = +(e === "r"), o = e === "y" ? n : e === "r" ? 25 : e === "z" ? Math.min(t, n) / 2 : t), r === !0 ? [o, a] : [a, o];
}
function Ly(e, t, n, r, i, a = !1) {
	return i ? typeof i == "function" ? i({
		width: t,
		height: n
	}) : i : Iy(e, t, n, r, a);
}
function Ry(e) {
	return e;
}
function zy(e) {
	return e.constant ? "symlog" : e.base ? "log" : typeof e.exponent == "function" ? e.exponent() === .5 ? "sqrt" : "pow" : "other";
}
function By(e) {
	return (t) => Math.log(e * t);
}
function Vy(e) {
	return (t) => e * Math.exp(t);
}
function Hy(e) {
	return (t) => Math.sign(t) * Math.log1p(Math.abs(t / e));
}
function Uy(e) {
	return (t) => Math.sign(t) * Math.expm1(Math.abs(t)) * e;
}
function Wy(e) {
	return function(t) {
		return t < 0 ? -((-t) ** +e) : t ** +e;
	};
}
function Gy(e) {
	let t = zy(e);
	switch (t) {
		case "log": {
			let n = e.domain(), r = Math.sign(n[0]);
			return {
				lift: By(r),
				ground: Vy(r),
				scaleType: t
			};
		}
		case "pow": return {
			lift: Wy(1),
			ground: Wy(1),
			scaleType: t
		};
		case "sqrt": {
			let e = .5;
			return {
				lift: Wy(e),
				ground: Wy(1 / e),
				scaleType: t
			};
		}
		case "symlog": return {
			lift: Hy(1),
			ground: Uy(1),
			scaleType: t
		};
		default: return {
			lift: Ry,
			ground: Ry,
			scaleType: t
		};
	}
}
function Ky(e, t) {
	return (n) => {
		if (!e || !t) return;
		let r = e(n);
		return Array.isArray(r) ? r.map((e) => t(e)) : t(r);
	};
}
function qy(e, t) {
	if (!Array.isArray(e)) throw TypeError(`The first argument of calcExtents() must be an array. You passed in a ${typeof e}. If you got this error using the <Chart> component, consider passing a flat array to the \`flatData\` prop.`);
	if (Array.isArray(t) || t == null) throw TypeError("The second argument of calcExtents() must be an object with field names as keys as accessor functions as values.");
	let n = {}, r = Object.keys(t), i = r.length, a, o, s, c, l, u, d, f, p = e.length;
	for (a = 0; a < i; a += 1) if (c = r[a], d = t[c], l = null, u = null, d) {
		for (o = 0; o < p; o += 1) if (f = d(e[o]), Array.isArray(f)) {
			let e = f.length;
			for (s = 0; s < e; s += 1) f[s] !== void 0 && f[s] !== null && (typeof f[s] == "string" || Number.isNaN(f[s]) === !1) && ((l === null || f[s] < l) && (l = f[s]), (u === null || f[s] > u) && (u = f[s]));
		} else f != null && (typeof f == "string" || Number.isNaN(f) === !1) && ((l === null || f < l) && (l = f), (u === null || f > u) && (u = f));
		n[c] = [l, u];
	}
	return n;
}
function Jy(e) {
	e.nextSibling && e.parentNode?.appendChild(e);
}
// node_modules/layerchart/dist/states/tooltip.svelte.js
Y();
var Yy = class {
	#e = /* @__PURE__ */ N(0);
	get x() {
		return F(this.#e);
	}
	set x(e) {
		P(this.#e, e, !0);
	}
	#t = /* @__PURE__ */ N(0);
	get y() {
		return F(this.#t);
	}
	set y(e) {
		P(this.#t, e, !0);
	}
	#n = /* @__PURE__ */ N(null);
	get data() {
		return F(this.#n);
	}
	set data(e) {
		P(this.#n, e);
	}
	#r = /* @__PURE__ */ N(Gi([]));
	get series() {
		return F(this.#r);
	}
	set series(e) {
		P(this.#r, e, !0);
	}
	#i = /* @__PURE__ */ N(!1);
	get isHoveringTooltipArea() {
		return F(this.#i);
	}
	set isHoveringTooltipArea(e) {
		P(this.#i, e, !0);
	}
	#a = /* @__PURE__ */ N(!1);
	get isHoveringTooltipContent() {
		return F(this.#a);
	}
	set isHoveringTooltipContent(e) {
		P(this.#a, e, !0);
	}
	#o = /* @__PURE__ */ N(null);
	get source() {
		return F(this.#o);
	}
	set source(e) {
		P(this.#o, e, !0);
	}
	#s = /* @__PURE__ */ N(!1);
	get suppressed() {
		return F(this.#s);
	}
	set suppressed(e) {
		P(this.#s, e, !0);
	}
	#c = /* @__PURE__ */ N(null);
	get pointerType() {
		return F(this.#c);
	}
	set pointerType(e) {
		P(this.#c, e, !0);
	}
	mode;
	show;
	hide;
	onChange;
	constructor(e, t, n) {
		this.mode = e, this.show = t, this.hide = n;
	}
};
// node_modules/layerchart/dist/utils/tooltip.js
function Xy(e) {
	return e === "quadtree" || e === "voronoi";
}
function Zy(e, t) {
	let n = e(t);
	return Array.isArray(n) ? n[0] : n;
}
function Qy(e, t, n, r, i = "closest") {
	switch (i) {
		case "closest": return t === void 0 ? e : e === void 0 || Number(n) - Number(r(e)) > Number(r(t)) - Number(n) ? t : e;
		case "left": return e;
		default: return t;
	}
}
function $y(e, t, n, r = "closest") {
	let i = kl((e) => Zy(t, e)).left(e, n, 1);
	return Qy(e[i - 1], e[i], n, t, r);
}
function e2(e, t) {
	switch (e) {
		case "bisect-band": return "band";
		case "bisect-x":
		case "quadtree-x": return "x";
		case "bisect-y":
		case "quadtree-y": return "y";
		default: return t.x == null ? "y" : "x";
	}
}
function t2(e, t, n = {}) {
	let r = n.findTooltipData ?? "closest";
	switch (e2(n.mode, t)) {
		case "x": return $y(e.flatData, e.x, t.x, r);
		case "y": return $y(e.flatData, e.y, t.y, r);
		case "band": return Q(e.xScale) ? $y(e.flatData.filter((n) => e.x(n) === t.x).sort(dm(e.y)), e.y, t.y, r) : Q(e.yScale) ? $y(e.flatData.filter((n) => e.y(n) === t.y).sort(dm(e.x)), e.x, t.x, r) : void 0;
	}
}
function n2(e) {
	return Q(e) ? e.step() / 2 - e.padding() * e.step() / 2 : 0;
}
function r2(e) {
	return Array.isArray(e) ? (e[0] + e[e.length - 1]) / 2 : e;
}
function i2(e, t, n, r) {
	if (Q(e)) return r2(n) + n2(e);
	if (Array.isArray(n)) return r2(n);
	if (t && r != null) {
		let n = t.floor(r);
		return (e(n) + e(t.offset(n))) / 2;
	}
	return r2(n);
}
function a2(e, t) {
	let n = e.facet?.enabled ? e.facet.panels.find((e) => e.has(t)) : void 0, r = {
		x: i2(e.xScale, e.xInterval, e.xGet(t), e.x?.(t)) + (n?.x ?? 0),
		y: i2(e.yScale, e.yInterval, e.yGet(t), e.y?.(t)) + (n?.y ?? 0)
	}, i = e.config?.z == null ? null : e.isometricLift;
	if (i && e.heightOf) {
		let n = e.heightOf(t)[1];
		r.x += i.x * n, r.y += i.y * n;
	}
	let a = e.layerMatrix?.(), { x: o, y: s } = a ? b0(a, r) : r;
	return {
		x: o + e.padding.left,
		y: s + e.padding.top
	};
}
function o2(e, t, n) {
	if (n == null) return;
	let r = e.valueAxis === "x" ? e.y : e.x;
	if (!r) return;
	let i = r(n);
	return t.data.find((e) => $_(r(e), i));
}
var s2 = t((() => {
	du(), gm(), r1(), g1(), k0();
}));
// node_modules/layerchart/dist/states/settings.svelte.js
Y();
var c2 = new class {
	#e;
	get layer() {
		return F(this.#e);
	}
	set layer(e) {
		P(this.#e, e, !0);
	}
	#t;
	get debug() {
		return F(this.#t);
	}
	set debug(e) {
		P(this.#t, e, !0);
	}
	#n;
	get view() {
		return F(this.#n);
	}
	set view(e) {
		P(this.#n, e);
	}
	constructor(e = {}) {
		this.#e = /* @__PURE__ */ N(Gi(e.layer ?? "svg")), this.#t = /* @__PURE__ */ N(Gi(e.debug ?? !1)), this.#n = /* @__PURE__ */ N(e.view ?? null);
	}
}();
// node_modules/layerchart/dist/contexts/settings.js
es();
var [l2, u2, d2] = gt();
function f2() {
	return d2() ? l2() : c2;
}
// node_modules/d3-quadtree/dist/d3-quadtree.mjs
var p2 = /* @__PURE__ */ n({ quadtree: () => M2 });
function m2(e) {
	let t = +this._x.call(null, e), n = +this._y.call(null, e);
	return h2(this.cover(t, n), t, n, e);
}
function h2(e, t, n, r) {
	if (isNaN(t) || isNaN(n)) return e;
	var i, a = e._root, o = { data: r }, s = e._x0, c = e._y0, l = e._x1, u = e._y1, d, f, p, m, h, g, _, v;
	if (!a) return e._root = o, e;
	for (; a.length;) if ((h = t >= (d = (s + l) / 2)) ? s = d : l = d, (g = n >= (f = (c + u) / 2)) ? c = f : u = f, i = a, !(a = a[_ = g << 1 | h])) return i[_] = o, e;
	if (p = +e._x.call(null, a.data), m = +e._y.call(null, a.data), t === p && n === m) return o.next = a, i ? i[_] = o : e._root = o, e;
	do
		i = i ? i[_] = [
			,
			,
			,
			,
		] : e._root = [
			,
			,
			,
			,
		], (h = t >= (d = (s + l) / 2)) ? s = d : l = d, (g = n >= (f = (c + u) / 2)) ? c = f : u = f;
	while ((_ = g << 1 | h) == (v = (m >= f) << 1 | p >= d));
	return i[v] = a, i[_] = o, e;
}
function g2(e) {
	Array.isArray(e) || (e = Array.from(e));
	let t = e.length, n = new Float64Array(t), r = new Float64Array(t), i = 1e400, a = i, o = -i, s = o;
	for (let c = 0, l, u, d; c < t; ++c) isNaN(u = +this._x.call(null, l = e[c])) || isNaN(d = +this._y.call(null, l)) ? n[c] = NaN : (n[c] = u, r[c] = d, u < i && (i = u), u > o && (o = u), d < a && (a = d), d > s && (s = d));
	if (i > o || a > s) return this;
	this.cover(i, a).cover(o, s);
	for (let i = 0; i < t; ++i) h2(this, n[i], r[i], e[i]);
	return this;
}
function _2(e, t) {
	if (isNaN(e = +e) || isNaN(t = +t)) return this;
	var n = this._x0, r = this._y0, i = this._x1, a = this._y1;
	if (isNaN(n)) i = (n = Math.floor(e)) + 1, a = (r = Math.floor(t)) + 1;
	else {
		for (var o = i - n || 1, s = this._root, c, l; n > e || e >= i || r > t || t >= a;) switch (l = (t < r) << 1 | e < n, c = [
			,
			,
			,
			,
		], c[l] = s, s = c, o *= 2, l) {
			case 0:
				i = n + o, a = r + o;
				break;
			case 1:
				n = i - o, a = r + o;
				break;
			case 2:
				i = n + o, r = a - o;
				break;
			case 3: n = i - o, r = a - o;
		}
		this._root && this._root.length && (this._root = s);
	}
	return this._x0 = n, this._y0 = r, this._x1 = i, this._y1 = a, this;
}
function v2() {
	var e = [];
	return this.visit(function(t) {
		if (!t.length) do
			e.push(t.data);
		while (t = t.next);
	}), e;
}
function y2(e) {
	return arguments.length ? this.cover(+e[0][0], +e[0][1]).cover(+e[1][0], +e[1][1]) : isNaN(this._x0) ? void 0 : [[this._x0, this._y0], [this._x1, this._y1]];
}
function b2(e, t, n, r, i) {
	this.node = e, this.x0 = t, this.y0 = n, this.x1 = r, this.y1 = i;
}
function x2(e, t, n) {
	var r, i = this._x0, a = this._y0, o, s, c, l, u = this._x1, d = this._y1, f = [], p = this._root, m, h;
	for (p && f.push(new b2(p, i, a, u, d)), n == null ? n = 1e400 : (i = e - n, a = t - n, u = e + n, d = t + n, n *= n); m = f.pop();) if (!(!(p = m.node) || (o = m.x0) > u || (s = m.y0) > d || (c = m.x1) < i || (l = m.y1) < a)) {
		if (p.length) {
			var g = (o + c) / 2, _ = (s + l) / 2;
			f.push(new b2(p[3], g, _, c, l), new b2(p[2], o, _, g, l), new b2(p[1], g, s, c, _), new b2(p[0], o, s, g, _)), (h = (t >= _) << 1 | e >= g) && (m = f[f.length - 1], f[f.length - 1] = f[f.length - 1 - h], f[f.length - 1 - h] = m);
		} else {
			var v = e - +this._x.call(null, p.data), y = t - +this._y.call(null, p.data), b = v * v + y * y;
			if (b < n) {
				var x = Math.sqrt(n = b);
				i = e - x, a = t - x, u = e + x, d = t + x, r = p.data;
			}
		}
	}
	return r;
}
function S2(e) {
	if (isNaN(u = +this._x.call(null, e)) || isNaN(d = +this._y.call(null, e))) return this;
	var t, n = this._root, r, i, a, o = this._x0, s = this._y0, c = this._x1, l = this._y1, u, d, f, p, m, h, g, _;
	if (!n) return this;
	if (n.length) for (;;) {
		if ((m = u >= (f = (o + c) / 2)) ? o = f : c = f, (h = d >= (p = (s + l) / 2)) ? s = p : l = p, t = n, !(n = n[g = h << 1 | m])) return this;
		if (!n.length) break;
		(t[g + 1 & 3] || t[g + 2 & 3] || t[g + 3 & 3]) && (r = t, _ = g);
	}
	for (; n.data !== e;) if (i = n, !(n = n.next)) return this;
	return (a = n.next) && delete n.next, i ? (a ? i.next = a : delete i.next, this) : t ? (a ? t[g] = a : delete t[g], (n = t[0] || t[1] || t[2] || t[3]) && n === (t[3] || t[2] || t[1] || t[0]) && !n.length && (r ? r[_] = n : this._root = n), this) : (this._root = a, this);
}
function C2(e) {
	for (var t = 0, n = e.length; t < n; ++t) this.remove(e[t]);
	return this;
}
function w2() {
	return this._root;
}
function T2() {
	var e = 0;
	return this.visit(function(t) {
		if (!t.length) do
			++e;
		while (t = t.next);
	}), e;
}
function E2(e) {
	var t = [], n, r = this._root, i, a, o, s, c;
	for (r && t.push(new b2(r, this._x0, this._y0, this._x1, this._y1)); n = t.pop();) if (!e(r = n.node, a = n.x0, o = n.y0, s = n.x1, c = n.y1) && r.length) {
		var l = (a + s) / 2, u = (o + c) / 2;
		(i = r[3]) && t.push(new b2(i, l, u, s, c)), (i = r[2]) && t.push(new b2(i, a, u, l, c)), (i = r[1]) && t.push(new b2(i, l, o, s, u)), (i = r[0]) && t.push(new b2(i, a, o, l, u));
	}
	return this;
}
function D2(e) {
	var t = [], n = [], r;
	for (this._root && t.push(new b2(this._root, this._x0, this._y0, this._x1, this._y1)); r = t.pop();) {
		var i = r.node;
		if (i.length) {
			var a, o = r.x0, s = r.y0, c = r.x1, l = r.y1, u = (o + c) / 2, d = (s + l) / 2;
			(a = i[0]) && t.push(new b2(a, o, s, u, d)), (a = i[1]) && t.push(new b2(a, u, s, c, d)), (a = i[2]) && t.push(new b2(a, o, d, u, l)), (a = i[3]) && t.push(new b2(a, u, d, c, l));
		}
		n.push(r);
	}
	for (; r = n.pop();) e(r.node, r.x0, r.y0, r.x1, r.y1);
	return this;
}
function O2(e) {
	return e[0];
}
function k2(e) {
	return arguments.length ? (this._x = e, this) : this._x;
}
function A2(e) {
	return e[1];
}
function j2(e) {
	return arguments.length ? (this._y = e, this) : this._y;
}
function M2(e, t, n) {
	var r = new N2(t ?? O2, n ?? A2, NaN, NaN, NaN, NaN);
	return e == null ? r : r.addAll(e);
}
function N2(e, t, n, r, i, a) {
	this._x = e, this._y = t, this._x0 = n, this._y0 = r, this._x1 = i, this._y1 = a, this._root = void 0;
}
function P2(e) {
	for (var t = { data: e.data }, n = t; e = e.next;) n = n.next = { data: e.data };
	return t;
}
var F2, I2 = t((() => {
	F2 = M2.prototype = N2.prototype, F2.copy = function() {
		var e = new N2(this._x, this._y, this._x0, this._y0, this._x1, this._y1), t = this._root, n, r;
		if (!t) return e;
		if (!t.length) return e._root = P2(t), e;
		for (n = [{
			source: t,
			target: e._root = [
				,
				,
				,
				,
			]
		}]; t = n.pop();) for (var i = 0; i < 4; ++i) (r = t.source[i]) && (r.length ? n.push({
			source: r,
			target: t.target[i] = [
				,
				,
				,
				,
			]
		}) : t.target[i] = P2(r));
		return e;
	}, F2.add = m2, F2.addAll = g2, F2.cover = _2, F2.data = v2, F2.extent = y2, F2.find = x2, F2.remove = S2, F2.removeAll = C2, F2.root = w2, F2.size = T2, F2.visit = E2, F2.visitAfter = D2, F2.x = k2, F2.y = j2;
}));
// node_modules/d3-delaunay/dist/d3-delaunay.mjs
function L2(e, t, n, r, i) {
	let a, o, s, c, l = t[0], u = r[0], d = 0, f = 0;
	u > l == u > -l ? (a = l, l = t[++d]) : (a = u, u = r[++f]);
	let p = 0;
	if (d < e && f < n) for (u > l == u > -l ? (o = l + a, s = a - (o - l), l = t[++d]) : (o = u + a, s = a - (o - u), u = r[++f]), a = o, s !== 0 && (i[p++] = s); d < e && f < n;) u > l == u > -l ? (o = a + l, c = o - a, s = a - (o - c) + (l - c), l = t[++d]) : (o = a + u, c = o - a, s = a - (o - c) + (u - c), u = r[++f]), a = o, s !== 0 && (i[p++] = s);
	for (; d < e;) o = a + l, c = o - a, s = a - (o - c) + (l - c), l = t[++d], a = o, s !== 0 && (i[p++] = s);
	for (; f < n;) o = a + u, c = o - a, s = a - (o - c) + (u - c), u = r[++f], a = o, s !== 0 && (i[p++] = s);
	return (a !== 0 || p === 0) && (i[p++] = a), p;
}
function R2(e, t) {
	let n = t[0];
	for (let r = 1; r < e; r++) n += t[r];
	return n;
}
function $(e) {
	return new Float64Array(e);
}
function z2(e, t, n, r, i, a, o) {
	let s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T = e - i, ee = n - i, E = t - a, D = r - a;
	b = T * D, f = r4 * T, p = f - (f - T), m = T - p, f = r4 * D, h = f - (f - D), g = D - h, x = m * g - (b - p * h - m * h - p * g), S = E * ee, f = r4 * E, p = f - (f - E), m = E - p, f = r4 * ee, h = f - (f - ee), g = ee - h, C = m * g - (S - p * h - m * h - p * g), _ = x - C, d = x - _, c4[0] = x - (_ + d) + (d - C), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, c4[1] = y - (_ + d) + (d - S), w = v + _, d = w - v, c4[2] = v - (w - d) + (_ - d), c4[3] = w;
	let O = R2(4, c4), te = o4 * o;
	if (O >= te || -O >= te || (d = e - T, s = e - (T + d) + (d - i), d = n - ee, l = n - (ee + d) + (d - i), d = t - E, c = t - (E + d) + (d - a), d = r - D, u = r - (D + d) + (d - a), s === 0 && c === 0 && l === 0 && u === 0) || (te = s4 * o + i4 * Math.abs(O), O += T * u + D * s - (E * l + ee * c), O >= te || -O >= te)) return O;
	b = s * D, f = r4 * s, p = f - (f - s), m = s - p, f = r4 * D, h = f - (f - D), g = D - h, x = m * g - (b - p * h - m * h - p * g), S = c * ee, f = r4 * c, p = f - (f - c), m = c - p, f = r4 * ee, h = f - (f - ee), g = ee - h, C = m * g - (S - p * h - m * h - p * g), _ = x - C, d = x - _, f4[0] = x - (_ + d) + (d - C), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, f4[1] = y - (_ + d) + (d - S), w = v + _, d = w - v, f4[2] = v - (w - d) + (_ - d), f4[3] = w;
	let ne = L2(4, c4, 4, f4, l4);
	b = T * u, f = r4 * T, p = f - (f - T), m = T - p, f = r4 * u, h = f - (f - u), g = u - h, x = m * g - (b - p * h - m * h - p * g), S = E * l, f = r4 * E, p = f - (f - E), m = E - p, f = r4 * l, h = f - (f - l), g = l - h, C = m * g - (S - p * h - m * h - p * g), _ = x - C, d = x - _, f4[0] = x - (_ + d) + (d - C), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, f4[1] = y - (_ + d) + (d - S), w = v + _, d = w - v, f4[2] = v - (w - d) + (_ - d), f4[3] = w;
	let re = L2(ne, l4, 4, f4, u4);
	b = s * u, f = r4 * s, p = f - (f - s), m = s - p, f = r4 * u, h = f - (f - u), g = u - h, x = m * g - (b - p * h - m * h - p * g), S = c * l, f = r4 * c, p = f - (f - c), m = c - p, f = r4 * l, h = f - (f - l), g = l - h, C = m * g - (S - p * h - m * h - p * g), _ = x - C, d = x - _, f4[0] = x - (_ + d) + (d - C), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, f4[1] = y - (_ + d) + (d - S), w = v + _, d = w - v, f4[2] = v - (w - d) + (_ - d), f4[3] = w;
	let ie = L2(re, u4, 4, f4, d4);
	return d4[ie - 1];
}
function B2(e, t, n, r, i, a) {
	let o = (t - a) * (n - i), s = (e - i) * (r - a), c = o - s, l = Math.abs(o + s);
	return Math.abs(c) >= a4 * l ? c : -z2(e, t, n, r, i, a, l);
}
function V2(e, t) {
	let n = e / (Math.abs(e) + Math.abs(t));
	return (t > 0 ? 3 - n : 1 + n) / 4;
}
function H2(e, t, n, r) {
	let i = e - n, a = t - r;
	return i * i + a * a;
}
function U2(e, t, n, r, i, a, o, s) {
	let c = e - o, l = t - s, u = n - o, d = r - s, f = i - o, p = a - s, m = c * c + l * l, h = u * u + d * d, g = f * f + p * p;
	return c * (d * g - h * p) - l * (u * g - h * f) + m * (u * p - d * f) < 0;
}
function W2(e, t, n, r, i, a) {
	let o = n - e, s = r - t, c = i - e, l = a - t, u = o * o + s * s, d = c * c + l * l, f = .5 / (o * l - s * c), p = (l * u - s * d) * f, m = (o * d - c * u) * f;
	return p * p + m * m;
}
function G2(e, t, n, r, i, a) {
	let o = n - e, s = r - t, c = i - e, l = a - t, u = o * o + s * s, d = c * c + l * l, f = .5 / (o * l - s * c);
	return {
		x: e + (l * u - s * d) * f,
		y: t + (o * d - c * u) * f
	};
}
function K2(e, t, n, r) {
	if (r - n <= 20) for (let i = n + 1; i <= r; i++) {
		let r = e[i], a = t[r], o = i - 1;
		for (; o >= n && t[e[o]] > a;) e[o + 1] = e[o--];
		e[o + 1] = r;
	}
	else {
		let i = n + r >> 1, a = n + 1, o = r;
		q2(e, i, a), t[e[n]] > t[e[r]] && q2(e, n, r), t[e[a]] > t[e[r]] && q2(e, a, r), t[e[n]] > t[e[a]] && q2(e, n, a);
		let s = e[a], c = t[s];
		for (;;) {
			do
				a++;
			while (t[e[a]] < c);
			do
				o--;
			while (t[e[o]] > c);
			if (o < a) break;
			q2(e, a, o);
		}
		e[n + 1] = e[o], e[o] = s, r - a + 1 >= o - n ? (K2(e, t, a, r), K2(e, t, n, o - 1)) : (K2(e, t, n, o - 1), K2(e, t, a, r));
	}
}
function q2(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function J2(e) {
	return e[0];
}
function Y2(e) {
	return e[1];
}
function X2(e) {
	return e[0];
}
function Z2(e) {
	return e[1];
}
function Q2(e) {
	let { triangles: t, coords: n } = e;
	for (let e = 0; e < t.length; e += 3) {
		let r = 2 * t[e], i = 2 * t[e + 1], a = 2 * t[e + 2];
		if ((n[a] - n[r]) * (n[i + 1] - n[r + 1]) - (n[i] - n[r]) * (n[a + 1] - n[r + 1]) > 1e-10) return !1;
	}
	return !0;
}
function $2(e, t, n) {
	return [e + Math.sin(e + t) * n, t + Math.cos(e - t) * n];
}
function e4(e, t, n, r) {
	let i = e.length, a = new Float64Array(i * 2);
	for (let o = 0; o < i; ++o) {
		let i = e[o];
		a[o * 2] = t.call(r, i, o, e), a[o * 2 + 1] = n.call(r, i, o, e);
	}
	return a;
}
function* t4(e, t, n, r) {
	let i = 0;
	for (let a of e) yield t.call(r, a, i, e), yield n.call(r, a, i, e), ++i;
}
var n4, r4, i4, a4, o4, s4, c4, l4, u4, d4, f4, p4, m4, h4, g4, _4, v4, y4, b4, x4, S4, C4 = t((() => {
	n4 = 11102230246251565e-32, r4 = 0x8000001, i4 = 3.000000000000001 * n4, a4 = 3.0000000000000018 * n4, o4 = 2.0000000000000013 * n4, s4 = 9.000000000000007 * n4 * n4, c4 = $(4), l4 = $(8), u4 = $(12), d4 = $(16), f4 = $(4), $(4), $(4), $(4), $(4), $(4), $(4), $(4), $(4), $(4), $(8), $(8), $(8), $(4), $(8), $(8), $(16), $(12), $(192), $(192), $(4), $(4), $(4), $(4), $(4), $(4), $(4), $(4), $(8), $(8), $(8), $(8), $(8), $(8), $(8), $(8), $(8), $(4), $(4), $(4), $(8), $(16), $(16), $(16), $(32), $(32), $(48), $(64), $(1152), $(1152), $(4), $(4), $(4), $(4), $(4), $(4), $(4), $(4), $(4), $(4), $(24), $(24), $(24), $(24), $(24), $(24), $(24), $(24), $(24), $(24), $(1152), $(1152), $(1152), $(1152), $(1152), $(2304), $(2304), $(3456), $(5760), $(8), $(8), $(8), $(16), $(24), $(48), $(48), $(96), $(192), $(384), $(384), $(384), $(768), $(96), $(96), $(96), $(1152), p4 = 2 ** -52, m4 = /* @__PURE__ */ new Uint32Array(512), h4 = class e {
		static from(t, n = J2, r = Y2) {
			let i = t.length, a = new Float64Array(i * 2);
			for (let e = 0; e < i; e++) {
				let i = t[e];
				a[2 * e] = n(i), a[2 * e + 1] = r(i);
			}
			return new e(a);
		}
		constructor(e) {
			let t = e.length >> 1;
			if (t > 0 && typeof e[0] != "number") throw Error("Expected coords to contain numbers.");
			this.coords = e;
			let n = Math.max(2 * t - 5, 0);
			this._triangles = new Uint32Array(n * 3), this._halfedges = new Int32Array(n * 3), this._hashSize = Math.ceil(Math.sqrt(t)), this._hullPrev = new Uint32Array(t), this._hullNext = new Uint32Array(t), this._hullTri = new Uint32Array(t), this._hullHash = new Int32Array(this._hashSize), this._ids = new Uint32Array(t), this._dists = new Float64Array(t), this.trianglesLen = 0, this._cx = 0, this._cy = 0, this._hullStart = 0, this.hull = this._triangles, this.triangles = this._triangles, this.halfedges = this._halfedges, this.update();
		}
		update() {
			let { coords: e, _hullPrev: t, _hullNext: n, _hullTri: r, _hullHash: i } = this, a = e.length >> 1, o = 1e400, s = 1e400, c = -1e400, l = -1e400;
			for (let t = 0; t < a; t++) {
				let n = e[2 * t], r = e[2 * t + 1];
				n < o && (o = n), r < s && (s = r), n > c && (c = n), r > l && (l = r), this._ids[t] = t;
			}
			let u = (o + c) / 2, d = (s + l) / 2, f = 0, p = 0, m = 0;
			for (let t = 0, n = 1e400; t < a; t++) {
				let r = H2(u, d, e[2 * t], e[2 * t + 1]);
				r < n && (f = t, n = r);
			}
			let h = e[2 * f], g = e[2 * f + 1];
			for (let t = 0, n = 1e400; t < a; t++) {
				if (t === f) continue;
				let r = H2(h, g, e[2 * t], e[2 * t + 1]);
				r < n && r > 0 && (p = t, n = r);
			}
			let _ = e[2 * p], v = e[2 * p + 1], y = 1e400;
			for (let t = 0; t < a; t++) {
				if (t === f || t === p) continue;
				let n = W2(h, g, _, v, e[2 * t], e[2 * t + 1]);
				n < y && (m = t, y = n);
			}
			let b = e[2 * m], x = e[2 * m + 1];
			if (y === 1e400) {
				for (let t = 0; t < a; t++) this._dists[t] = e[2 * t] - e[0] || e[2 * t + 1] - e[1];
				K2(this._ids, this._dists, 0, a - 1);
				let t = new Uint32Array(a), n = 0;
				for (let e = 0, r = -1e400; e < a; e++) {
					let i = this._ids[e], a = this._dists[i];
					a > r && (t[n++] = i, r = a);
				}
				this.hull = t.subarray(0, n), this.triangles = /* @__PURE__ */ new Uint32Array(), this.halfedges = /* @__PURE__ */ new Int32Array();
				return;
			}
			if (B2(h, g, _, v, b, x) < 0) {
				let e = p, t = _, n = v;
				p = m, _ = b, v = x, m = e, b = t, x = n;
			}
			let S = G2(h, g, _, v, b, x);
			this._cx = S.x, this._cy = S.y;
			for (let t = 0; t < a; t++) this._dists[t] = H2(e[2 * t], e[2 * t + 1], S.x, S.y);
			K2(this._ids, this._dists, 0, a - 1), this._hullStart = f;
			let C = 3;
			n[f] = t[m] = p, n[p] = t[f] = m, n[m] = t[p] = f, r[f] = 0, r[p] = 1, r[m] = 2, i.fill(-1), i[this._hashKey(h, g)] = f, i[this._hashKey(_, v)] = p, i[this._hashKey(b, x)] = m, this.trianglesLen = 0, this._addTriangle(f, p, m, -1, -1, -1);
			for (let a = 0, o = 0, s = 0; a < this._ids.length; a++) {
				let c = this._ids[a], l = e[2 * c], u = e[2 * c + 1];
				if (a > 0 && Math.abs(l - o) <= p4 && Math.abs(u - s) <= p4 || (o = l, s = u, c === f || c === p || c === m)) continue;
				let d = 0;
				for (let e = 0, t = this._hashKey(l, u); e < this._hashSize && (d = i[(t + e) % this._hashSize], d === -1 || d === n[d]); e++);
				d = t[d];
				let h = d, g;
				for (; g = n[h], B2(l, u, e[2 * h], e[2 * h + 1], e[2 * g], e[2 * g + 1]) >= 0;) if (h = g, h === d) {
					h = -1;
					break;
				}
				if (h === -1) continue;
				let _ = this._addTriangle(h, c, n[h], -1, -1, r[h]);
				r[c] = this._legalize(_ + 2), r[h] = _, C++;
				let v = n[h];
				for (; g = n[v], B2(l, u, e[2 * v], e[2 * v + 1], e[2 * g], e[2 * g + 1]) < 0;) _ = this._addTriangle(v, c, g, r[c], -1, r[v]), r[c] = this._legalize(_ + 2), n[v] = v, C--, v = g;
				if (h === d) for (; g = t[h], B2(l, u, e[2 * g], e[2 * g + 1], e[2 * h], e[2 * h + 1]) < 0;) _ = this._addTriangle(g, c, h, -1, r[h], r[g]), this._legalize(_ + 2), r[g] = _, n[h] = h, C--, h = g;
				this._hullStart = t[c] = h, n[h] = t[v] = c, n[c] = v, i[this._hashKey(l, u)] = c, i[this._hashKey(e[2 * h], e[2 * h + 1])] = h;
			}
			this.hull = new Uint32Array(C);
			for (let e = 0, t = this._hullStart; e < C; e++) this.hull[e] = t, t = n[t];
			this.triangles = this._triangles.subarray(0, this.trianglesLen), this.halfedges = this._halfedges.subarray(0, this.trianglesLen);
		}
		_hashKey(e, t) {
			return Math.floor(V2(e - this._cx, t - this._cy) * this._hashSize) % this._hashSize;
		}
		_legalize(e) {
			let { _triangles: t, _halfedges: n, coords: r } = this, i = 0, a = 0;
			for (;;) {
				let o = n[e], s = e - e % 3;
				if (a = s + (e + 2) % 3, o === -1) {
					if (i === 0) break;
					e = m4[--i];
					continue;
				}
				let c = o - o % 3, l = s + (e + 1) % 3, u = c + (o + 2) % 3, d = t[a], f = t[e], p = t[l], m = t[u];
				if (U2(r[2 * d], r[2 * d + 1], r[2 * f], r[2 * f + 1], r[2 * p], r[2 * p + 1], r[2 * m], r[2 * m + 1])) {
					t[e] = m, t[o] = d;
					let r = n[u];
					if (r === -1) {
						let t = this._hullStart;
						do {
							if (this._hullTri[t] === u) {
								this._hullTri[t] = e;
								break;
							}
							t = this._hullPrev[t];
						} while (t !== this._hullStart);
					}
					this._link(e, r), this._link(o, n[a]), this._link(a, u);
					let s = c + (o + 1) % 3;
					i < m4.length && (m4[i++] = s);
				} else {
					if (i === 0) break;
					e = m4[--i];
				}
			}
			return a;
		}
		_link(e, t) {
			this._halfedges[e] = t, t !== -1 && (this._halfedges[t] = e);
		}
		_addTriangle(e, t, n, r, i, a) {
			let o = this.trianglesLen;
			return this._triangles[o] = e, this._triangles[o + 1] = t, this._triangles[o + 2] = n, this._link(o, r), this._link(o + 1, i), this._link(o + 2, a), this.trianglesLen += 3, o;
		}
	}, g4 = 1e-6, _4 = class {
		constructor() {
			this._x0 = this._y0 = this._x1 = this._y1 = null, this._ = "";
		}
		moveTo(e, t) {
			this._ += `M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +t}`;
		}
		closePath() {
			this._x1 !== null && (this._x1 = this._x0, this._y1 = this._y0, this._ += "Z");
		}
		lineTo(e, t) {
			this._ += `L${this._x1 = +e},${this._y1 = +t}`;
		}
		arc(e, t, n) {
			e = +e, t = +t, n = +n;
			let r = e + n, i = t;
			if (n < 0) throw Error("negative radius");
			this._x1 === null ? this._ += `M${r},${i}` : (Math.abs(this._x1 - r) > g4 || Math.abs(this._y1 - i) > g4) && (this._ += "L" + r + "," + i), n && (this._ += `A${n},${n},0,1,1,${e - n},${t}A${n},${n},0,1,1,${this._x1 = r},${this._y1 = i}`);
		}
		rect(e, t, n, r) {
			this._ += `M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +t}h${+n}v${+r}h${-n}Z`;
		}
		value() {
			return this._ || null;
		}
	}, v4 = class {
		constructor() {
			this._ = [];
		}
		moveTo(e, t) {
			this._.push([e, t]);
		}
		closePath() {
			this._.push(this._[0].slice());
		}
		lineTo(e, t) {
			this._.push([e, t]);
		}
		value() {
			return this._.length ? this._ : null;
		}
	}, y4 = class {
		constructor(e, [t, n, r, i] = [
			0,
			0,
			960,
			500
		]) {
			if (!((r = +r) >= (t = +t)) || !((i = +i) >= (n = +n))) throw Error("invalid bounds");
			this.delaunay = e, this._circumcenters = new Float64Array(e.points.length * 2), this.vectors = new Float64Array(e.points.length * 2), this.xmax = r, this.xmin = t, this.ymax = i, this.ymin = n, this._init();
		}
		update() {
			return this.delaunay.update(), this._init(), this;
		}
		_init() {
			let { delaunay: { points: e, hull: t, triangles: n }, vectors: r } = this, i, a, o = this.circumcenters = this._circumcenters.subarray(0, n.length / 3 * 2);
			for (let r = 0, s = 0, c = n.length, l, u; r < c; r += 3, s += 2) {
				let c = n[r] * 2, d = n[r + 1] * 2, f = n[r + 2] * 2, p = e[c], m = e[c + 1], h = e[d], g = e[d + 1], _ = e[f], v = e[f + 1], y = h - p, b = g - m, x = _ - p, S = v - m, C = (y * S - b * x) * 2;
				if (Math.abs(C) < 1e-9) {
					if (i === void 0) {
						i = a = 0;
						for (let n of t) i += e[n * 2], a += e[n * 2 + 1];
						i /= t.length, a /= t.length;
					}
					let n = 1e9 * Math.sign((i - p) * S - (a - m) * x);
					l = (p + _) / 2 - n * S, u = (m + v) / 2 + n * x;
				} else {
					let e = 1 / C, t = y * y + b * b, n = x * x + S * S;
					l = p + (S * t - b * n) * e, u = m + (y * n - x * t) * e;
				}
				o[s] = l, o[s + 1] = u;
			}
			let s = t[t.length - 1], c, l = s * 4, u, d = e[2 * s], f, p = e[2 * s + 1];
			r.fill(0);
			for (let n = 0; n < t.length; ++n) s = t[n], c = l, u = d, f = p, l = s * 4, d = e[2 * s], p = e[2 * s + 1], r[c + 2] = r[l] = f - p, r[c + 3] = r[l + 1] = d - u;
		}
		render(e) {
			let t = e == null ? e = new _4() : void 0, { delaunay: { halfedges: n, inedges: r, hull: i }, circumcenters: a, vectors: o } = this;
			if (i.length <= 1) return null;
			for (let t = 0, r = n.length; t < r; ++t) {
				let r = n[t];
				if (r < t) continue;
				let i = Math.floor(t / 3) * 2, o = Math.floor(r / 3) * 2, s = a[i], c = a[i + 1], l = a[o], u = a[o + 1];
				this._renderSegment(s, c, l, u, e);
			}
			let s, c = i[i.length - 1];
			for (let t = 0; t < i.length; ++t) {
				s = c, c = i[t];
				let n = Math.floor(r[c] / 3) * 2, l = a[n], u = a[n + 1], d = s * 4, f = this._project(l, u, o[d + 2], o[d + 3]);
				f && this._renderSegment(l, u, f[0], f[1], e);
			}
			return t && t.value();
		}
		renderBounds(e) {
			let t = e == null ? e = new _4() : void 0;
			return e.rect(this.xmin, this.ymin, this.xmax - this.xmin, this.ymax - this.ymin), t && t.value();
		}
		renderCell(e, t) {
			let n = t == null ? t = new _4() : void 0, r = this._clip(e);
			if (r === null || !r.length) return;
			t.moveTo(r[0], r[1]);
			let i = r.length;
			for (; r[0] === r[i - 2] && r[1] === r[i - 1] && i > 1;) i -= 2;
			for (let e = 2; e < i; e += 2) (r[e] !== r[e - 2] || r[e + 1] !== r[e - 1]) && t.lineTo(r[e], r[e + 1]);
			return t.closePath(), n && n.value();
		}
		*cellPolygons() {
			let { delaunay: { points: e } } = this;
			for (let t = 0, n = e.length / 2; t < n; ++t) {
				let e = this.cellPolygon(t);
				e && (e.index = t, yield e);
			}
		}
		cellPolygon(e) {
			let t = new v4();
			return this.renderCell(e, t), t.value();
		}
		_renderSegment(e, t, n, r, i) {
			let a, o = this._regioncode(e, t), s = this._regioncode(n, r);
			o === 0 && s === 0 ? (i.moveTo(e, t), i.lineTo(n, r)) : (a = this._clipSegment(e, t, n, r, o, s)) && (i.moveTo(a[0], a[1]), i.lineTo(a[2], a[3]));
		}
		contains(e, t, n) {
			return t = +t, t !== t || (n = +n, n !== n) ? !1 : this.delaunay._step(e, t, n) === e;
		}
		*neighbors(e) {
			let t = this._clip(e);
			if (t) for (let n of this.delaunay.neighbors(e)) {
				let e = this._clip(n);
				if (e) {
					e: for (let r = 0, i = t.length; r < i; r += 2) for (let a = 0, o = e.length; a < o; a += 2) if (t[r] === e[a] && t[r + 1] === e[a + 1] && t[(r + 2) % i] === e[(a + o - 2) % o] && t[(r + 3) % i] === e[(a + o - 1) % o]) {
						yield n;
						break e;
					}
				}
			}
		}
		_cell(e) {
			let { circumcenters: t, delaunay: { inedges: n, halfedges: r, triangles: i } } = this, a = n[e];
			if (a === -1) return null;
			let o = [], s = a;
			do {
				let n = Math.floor(s / 3);
				if (o.push(t[n * 2], t[n * 2 + 1]), s = s % 3 == 2 ? s - 2 : s + 1, i[s] !== e) break;
				s = r[s];
			} while (s !== a && s !== -1);
			return o;
		}
		_clip(e) {
			if (e === 0 && this.delaunay.hull.length === 1) return [
				this.xmax,
				this.ymin,
				this.xmax,
				this.ymax,
				this.xmin,
				this.ymax,
				this.xmin,
				this.ymin
			];
			let t = this._cell(e);
			if (t === null) return null;
			let { vectors: n } = this, r = e * 4;
			return this._simplify(n[r] || n[r + 1] ? this._clipInfinite(e, t, n[r], n[r + 1], n[r + 2], n[r + 3]) : this._clipFinite(e, t));
		}
		_clipFinite(e, t) {
			let n = t.length, r = null, i, a, o = t[n - 2], s = t[n - 1], c, l = this._regioncode(o, s), u, d = 0;
			for (let f = 0; f < n; f += 2) if (i = o, a = s, o = t[f], s = t[f + 1], c = l, l = this._regioncode(o, s), c === 0 && l === 0) u = d, d = 0, r ? r.push(o, s) : r = [o, s];
			else {
				let t, n, f, p, m;
				if (c === 0) {
					if ((t = this._clipSegment(i, a, o, s, c, l)) === null) continue;
					[n, f, p, m] = t;
				} else {
					if ((t = this._clipSegment(o, s, i, a, l, c)) === null) continue;
					[p, m, n, f] = t, u = d, d = this._edgecode(n, f), u && d && this._edge(e, u, d, r, r.length), r ? r.push(n, f) : r = [n, f];
				}
				u = d, d = this._edgecode(p, m), u && d && this._edge(e, u, d, r, r.length), r ? r.push(p, m) : r = [p, m];
			}
			if (r) u = d, d = this._edgecode(r[0], r[1]), u && d && this._edge(e, u, d, r, r.length);
			else if (this.contains(e, (this.xmin + this.xmax) / 2, (this.ymin + this.ymax) / 2)) return [
				this.xmax,
				this.ymin,
				this.xmax,
				this.ymax,
				this.xmin,
				this.ymax,
				this.xmin,
				this.ymin
			];
			return r;
		}
		_clipSegment(e, t, n, r, i, a) {
			let o = i < a;
			for (o && ([e, t, n, r, i, a] = [
				n,
				r,
				e,
				t,
				a,
				i
			]);;) {
				if (i === 0 && a === 0) return o ? [
					n,
					r,
					e,
					t
				] : [
					e,
					t,
					n,
					r
				];
				if (i & a) return null;
				let s, c, l = i || a;
				l & 8 ? (s = e + (n - e) * (this.ymax - t) / (r - t), c = this.ymax) : l & 4 ? (s = e + (n - e) * (this.ymin - t) / (r - t), c = this.ymin) : l & 2 ? (c = t + (r - t) * (this.xmax - e) / (n - e), s = this.xmax) : (c = t + (r - t) * (this.xmin - e) / (n - e), s = this.xmin), i ? (e = s, t = c, i = this._regioncode(e, t)) : (n = s, r = c, a = this._regioncode(n, r));
			}
		}
		_clipInfinite(e, t, n, r, i, a) {
			let o = Array.from(t), s;
			if ((s = this._project(o[0], o[1], n, r)) && o.unshift(s[0], s[1]), (s = this._project(o[o.length - 2], o[o.length - 1], i, a)) && o.push(s[0], s[1]), o = this._clipFinite(e, o)) for (let t = 0, n = o.length, r, i = this._edgecode(o[n - 2], o[n - 1]); t < n; t += 2) r = i, i = this._edgecode(o[t], o[t + 1]), r && i && (t = this._edge(e, r, i, o, t), n = o.length);
			else this.contains(e, (this.xmin + this.xmax) / 2, (this.ymin + this.ymax) / 2) && (o = [
				this.xmin,
				this.ymin,
				this.xmax,
				this.ymin,
				this.xmax,
				this.ymax,
				this.xmin,
				this.ymax
			]);
			return o;
		}
		_edge(e, t, n, r, i) {
			for (; t !== n;) {
				let n, a;
				switch (t) {
					case 5:
						t = 4;
						continue;
					case 4:
						t = 6, n = this.xmax, a = this.ymin;
						break;
					case 6:
						t = 2;
						continue;
					case 2:
						t = 10, n = this.xmax, a = this.ymax;
						break;
					case 10:
						t = 8;
						continue;
					case 8:
						t = 9, n = this.xmin, a = this.ymax;
						break;
					case 9:
						t = 1;
						continue;
					case 1: t = 5, n = this.xmin, a = this.ymin;
				}
				(r[i] !== n || r[i + 1] !== a) && this.contains(e, n, a) && (r.splice(i, 0, n, a), i += 2);
			}
			return i;
		}
		_project(e, t, n, r) {
			let i = 1e400, a, o, s;
			if (r < 0) {
				if (t <= this.ymin) return null;
				(a = (this.ymin - t) / r) < i && (s = this.ymin, o = e + (i = a) * n);
			} else if (r > 0) {
				if (t >= this.ymax) return null;
				(a = (this.ymax - t) / r) < i && (s = this.ymax, o = e + (i = a) * n);
			}
			if (n > 0) {
				if (e >= this.xmax) return null;
				(a = (this.xmax - e) / n) < i && (o = this.xmax, s = t + (i = a) * r);
			} else if (n < 0) {
				if (e <= this.xmin) return null;
				(a = (this.xmin - e) / n) < i && (o = this.xmin, s = t + (i = a) * r);
			}
			return [o, s];
		}
		_edgecode(e, t) {
			return (e === this.xmin ? 1 : e === this.xmax ? 2 : 0) | (t === this.ymin ? 4 : t === this.ymax ? 8 : 0);
		}
		_regioncode(e, t) {
			return (e < this.xmin ? 1 : e > this.xmax ? 2 : 0) | (t < this.ymin ? 4 : t > this.ymax ? 8 : 0);
		}
		_simplify(e) {
			if (e && e.length > 4) {
				for (let t = 0; t < e.length; t += 2) {
					let n = (t + 2) % e.length, r = (t + 4) % e.length;
					(e[t] === e[n] && e[n] === e[r] || e[t + 1] === e[n + 1] && e[n + 1] === e[r + 1]) && (e.splice(n, 2), t -= 2);
				}
				e.length || (e = null);
			}
			return e;
		}
	}, b4 = 2 * Math.PI, x4 = Math.pow, S4 = class e {
		static from(t, n = X2, r = Z2, i) {
			return new e("length" in t ? e4(t, n, r, i) : Float64Array.from(t4(t, n, r, i)));
		}
		constructor(e) {
			this._delaunator = new h4(e), this.inedges = new Int32Array(e.length / 2), this._hullIndex = new Int32Array(e.length / 2), this.points = this._delaunator.coords, this._init();
		}
		update() {
			return this._delaunator.update(), this._init(), this;
		}
		_init() {
			let e = this._delaunator, t = this.points;
			if (e.hull && e.hull.length > 2 && Q2(e)) {
				this.collinear = Int32Array.from({ length: t.length / 2 }, (e, t) => t).sort((e, n) => t[2 * e] - t[2 * n] || t[2 * e + 1] - t[2 * n + 1]);
				let e = this.collinear[0], n = this.collinear[this.collinear.length - 1], r = [
					t[2 * e],
					t[2 * e + 1],
					t[2 * n],
					t[2 * n + 1]
				], i = 1e-8 * Math.hypot(r[3] - r[1], r[2] - r[0]);
				for (let e = 0, n = t.length / 2; e < n; ++e) {
					let n = $2(t[2 * e], t[2 * e + 1], i);
					t[2 * e] = n[0], t[2 * e + 1] = n[1];
				}
				this._delaunator = new h4(t);
			} else delete this.collinear;
			let n = this.halfedges = this._delaunator.halfedges, r = this.hull = this._delaunator.hull, i = this.triangles = this._delaunator.triangles, a = this.inedges.fill(-1), o = this._hullIndex.fill(-1);
			for (let e = 0, t = n.length; e < t; ++e) {
				let t = i[e % 3 == 2 ? e - 2 : e + 1];
				(n[e] === -1 || a[t] === -1) && (a[t] = e);
			}
			for (let e = 0, t = r.length; e < t; ++e) o[r[e]] = e;
			r.length <= 2 && r.length > 0 && (this.triangles = (/* @__PURE__ */ new Int32Array(3)).fill(-1), this.halfedges = (/* @__PURE__ */ new Int32Array(3)).fill(-1), this.triangles[0] = r[0], a[r[0]] = 1, r.length === 2 && (a[r[1]] = 0, this.triangles[1] = r[1], this.triangles[2] = r[1]));
		}
		voronoi(e) {
			return new y4(this, e);
		}
		*neighbors(e) {
			let { inedges: t, hull: n, _hullIndex: r, halfedges: i, triangles: a, collinear: o } = this;
			if (o) {
				let t = o.indexOf(e);
				t > 0 && (yield o[t - 1]), t < o.length - 1 && (yield o[t + 1]);
				return;
			}
			let s = t[e];
			if (s === -1) return;
			let c = s, l = -1;
			do {
				if (yield l = a[c], c = c % 3 == 2 ? c - 2 : c + 1, a[c] !== e) return;
				if (c = i[c], c === -1) {
					let t = n[(r[e] + 1) % n.length];
					t !== l && (yield t);
					return;
				}
			} while (c !== s);
		}
		find(e, t, n = 0) {
			if (e = +e, e !== e || (t = +t, t !== t)) return -1;
			let r = n, i;
			for (; (i = this._step(n, e, t)) >= 0 && i !== n && i !== r;) n = i;
			return i;
		}
		_step(e, t, n) {
			let { inedges: r, hull: i, _hullIndex: a, halfedges: o, triangles: s, points: c } = this;
			if (c.length < 2) return -1;
			if (r[e] === -1) return (e + 1) % (c.length >> 1);
			let l = e, u = x4(t - c[e * 2], 2) + x4(n - c[e * 2 + 1], 2), d = r[e], f = d;
			do {
				let r = s[f], d = x4(t - c[r * 2], 2) + x4(n - c[r * 2 + 1], 2);
				if (d < u && (u = d, l = r), f = f % 3 == 2 ? f - 2 : f + 1, s[f] !== e) break;
				if (f = o[f], f === -1) {
					if (f = i[(a[e] + 1) % i.length], f !== r && x4(t - c[f * 2], 2) + x4(n - c[f * 2 + 1], 2) < u) return f;
					break;
				}
			} while (f !== d);
			return l;
		}
		render(e) {
			let t = e == null ? e = new _4() : void 0, { points: n, halfedges: r, triangles: i } = this;
			for (let t = 0, a = r.length; t < a; ++t) {
				let a = r[t];
				if (a < t) continue;
				let o = i[t] * 2, s = i[a] * 2;
				e.moveTo(n[o], n[o + 1]), e.lineTo(n[s], n[s + 1]);
			}
			return this.renderHull(e), t && t.value();
		}
		renderPoints(e, t) {
			t !== void 0 || e && typeof e.moveTo == "function" || (t = e, e = null), t = t == null ? 2 : +t;
			let n = e == null ? e = new _4() : void 0, { points: r } = this;
			for (let n = 0, i = r.length & -2; n < i; n += 2) {
				let i = r[n], a = r[n + 1];
				e.moveTo(i + t, a), e.arc(i, a, t, 0, b4);
			}
			return n && n.value();
		}
		renderHull(e) {
			let t = e == null ? e = new _4() : void 0, { hull: n, points: r } = this, i = n[0] * 2, a = n.length;
			e.moveTo(r[i], r[i + 1]);
			for (let t = 1; t < a; ++t) {
				let i = 2 * n[t];
				e.lineTo(r[i], r[i + 1]);
			}
			return e.closePath(), t && t.value();
		}
		hullPolygon() {
			let e = new v4();
			return this.renderHull(e), e.value();
		}
		renderTriangle(e, t) {
			let n = t == null ? t = new _4() : void 0, { points: r, triangles: i } = this, a = i[e *= 3] * 2, o = i[e + 1] * 2, s = i[e + 2] * 2;
			return t.moveTo(r[a], r[a + 1]), t.lineTo(r[o], r[o + 1]), t.lineTo(r[s], r[s + 1]), t.closePath(), n && n.value();
		}
		*trianglePolygons() {
			let { triangles: e } = this;
			for (let t = 0, n = e.length / 3; t < n; ++t) yield this.trianglePolygon(t);
		}
		trianglePolygon(e) {
			let t = new v4();
			return this.renderTriangle(e, t), t.value();
		}
	};
}));
// node_modules/d3-geo/dist/d3-geo.mjs
function w4(e) {
	return e > 1 ? 0 : e < -1 ? b6 : Math.acos(e);
}
function T4(e) {
	return e > 1 ? x6 : e < -1 ? -x6 : Math.asin(e);
}
function E4() {}
function D4(e, t) {
	e && F6.hasOwnProperty(e.type) && F6[e.type](e, t);
}
function O4(e, t, n) {
	var r = -1, i = e.length - n, a;
	for (t.lineStart(); ++r < i;) a = e[r], t.point(a[0], a[1], a[2]);
	t.lineEnd();
}
function k4(e, t) {
	var n = -1, r = e.length;
	for (t.polygonStart(); ++n < r;) O4(e[n], t, 1);
	t.polygonEnd();
}
function A4(e, t) {
	e && P6.hasOwnProperty(e.type) ? P6[e.type](e, t) : D4(e, t);
}
function j4() {
	U6.point = N4;
}
function M4() {
	P4(R6, z6);
}
function N4(e, t) {
	U6.point = P4, R6 = e, z6 = t, e *= T6, t *= T6, B6 = e, V6 = k6(t = t / 2 + S6), H6 = j6(t);
}
function P4(e, t) {
	e *= T6, t *= T6, t = t / 2 + S6;
	var n = e - B6, r = n >= 0 ? 1 : -1, i = r * n, a = k6(t), o = j6(t), s = H6 * o, c = V6 * a + s * k6(i), l = s * r * j6(i);
	I6.add(O6(l, c)), B6 = e, V6 = a, H6 = o;
}
function F4(e) {
	return L6 = new au(), A4(e, U6), L6 * 2;
}
function I4(e) {
	return [O6(e[1], e[0]), T4(e[2])];
}
function L4(e) {
	var t = e[0], n = e[1], r = k6(n);
	return [
		r * k6(t),
		r * j6(t),
		j6(n)
	];
}
function R4(e, t) {
	return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function z4(e, t) {
	return [
		e[1] * t[2] - e[2] * t[1],
		e[2] * t[0] - e[0] * t[2],
		e[0] * t[1] - e[1] * t[0]
	];
}
function B4(e, t) {
	e[0] += t[0], e[1] += t[1], e[2] += t[2];
}
function V4(e, t) {
	return [
		e[0] * t,
		e[1] * t,
		e[2] * t
	];
}
function H4(e) {
	var t = N6(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
	e[0] /= t, e[1] /= t, e[2] /= t;
}
function U4(e, t) {
	e *= T6, t *= T6;
	var n = k6(t);
	W4(n * k6(e), n * j6(e), j6(t));
}
function W4(e, t, n) {
	++W6, K6 += (e - K6) / W6, q6 += (t - q6) / W6, J6 += (n - J6) / W6;
}
function G4() {
	ob.point = K4;
}
function K4(e, t) {
	e *= T6, t *= T6;
	var n = k6(t);
	rb = n * k6(e), ib = n * j6(e), ab = j6(t), ob.point = q4, W4(rb, ib, ab);
}
function q4(e, t) {
	e *= T6, t *= T6;
	var n = k6(t), r = n * k6(e), i = n * j6(e), a = j6(t), o = O6(N6((o = ib * a - ab * i) * o + (o = ab * r - rb * a) * o + (o = rb * i - ib * r) * o), rb * r + ib * i + ab * a);
	G6 += o, Y6 += o * (rb + (rb = r)), X6 += o * (ib + (ib = i)), Z6 += o * (ab + (ab = a)), W4(rb, ib, ab);
}
function J4() {
	ob.point = U4;
}
function Y4() {
	ob.point = Z4;
}
function X4() {
	Q4(tb, nb), ob.point = U4;
}
function Z4(e, t) {
	tb = e, nb = t, e *= T6, t *= T6, ob.point = Q4;
	var n = k6(t);
	rb = n * k6(e), ib = n * j6(e), ab = j6(t), W4(rb, ib, ab);
}
function Q4(e, t) {
	e *= T6, t *= T6;
	var n = k6(t), r = n * k6(e), i = n * j6(e), a = j6(t), o = ib * a - ab * i, s = ab * r - rb * a, c = rb * i - ib * r, l = A6(o, s, c), u = T4(l), d = l && -u / l;
	Q6.add(d * o), $6.add(d * s), eb.add(d * c), G6 += u, Y6 += u * (rb + (rb = r)), X6 += u * (ib + (ib = i)), Z6 += u * (ab + (ab = a)), W4(rb, ib, ab);
}
function $4(e) {
	W6 = G6 = K6 = q6 = J6 = Y6 = X6 = Z6 = 0, Q6 = new au(), $6 = new au(), eb = new au(), A4(e, ob);
	var t = +Q6, n = +$6, r = +eb, i = A6(t, n, r);
	return i < y6 && (t = Y6, n = X6, r = Z6, G6 < v6 && (t = K6, n = q6, r = J6), i = A6(t, n, r), i < y6) ? [NaN, NaN] : [O6(n, t) * w6, T4(r / i) * w6];
}
function e3(e, t) {
	function n(n, r) {
		return n = e(n, r), t(n[0], n[1]);
	}
	return e.invert && t.invert && (n.invert = function(n, r) {
		return n = t.invert(n, r), n && e.invert(n[0], n[1]);
	}), n;
}
function t3(e, t) {
	return E6(e) > b6 && (e -= Math.round(e / C6) * C6), [e, t];
}
function n3(e, t, n) {
	return (e %= C6) ? t || n ? e3(i3(e), a3(t, n)) : i3(e) : t || n ? a3(t, n) : t3;
}
function r3(e) {
	return function(t, n) {
		return t += e, E6(t) > b6 && (t -= Math.round(t / C6) * C6), [t, n];
	};
}
function i3(e) {
	var t = r3(e);
	return t.invert = r3(-e), t;
}
function a3(e, t) {
	var n = k6(e), r = j6(e), i = k6(t), a = j6(t);
	function o(e, t) {
		var o = k6(t), s = k6(e) * o, c = j6(e) * o, l = j6(t), u = l * n + s * r;
		return [O6(c * i - u * a, s * n - l * r), T4(u * i + c * a)];
	}
	return o.invert = function(e, t) {
		var o = k6(t), s = k6(e) * o, c = j6(e) * o, l = j6(t), u = l * i - c * a;
		return [O6(c * i + l * a, s * n + u * r), T4(u * n - s * r)];
	}, o;
}
function o3(e) {
	e = n3(e[0] * T6, e[1] * T6, e.length > 2 ? e[2] * T6 : 0);
	function t(t) {
		return t = e(t[0] * T6, t[1] * T6), t[0] *= w6, t[1] *= w6, t;
	}
	return t.invert = function(t) {
		return t = e.invert(t[0] * T6, t[1] * T6), t[0] *= w6, t[1] *= w6, t;
	}, t;
}
function s3(e, t, n, r, i, a) {
	if (n) {
		var o = k6(t), s = j6(t), c = r * n;
		i == null ? (i = t + r * C6, a = t - c / 2) : (i = c3(o, i), a = c3(o, a), (r > 0 ? i < a : i > a) && (i += r * C6));
		for (var l, u = i; r > 0 ? u > a : u < a; u -= c) l = I4([
			o,
			-s * k6(u),
			-s * j6(u)
		]), e.point(l[0], l[1]);
	}
}
function c3(e, t) {
	t = L4(t), t[0] -= e, H4(t);
	var n = w4(-t[1]);
	return ((-t[2] < 0 ? -n : n) + C6 - v6) % C6;
}
function l3() {
	var e = [], t;
	return {
		point: function(e, n, r) {
			t.push([
				e,
				n,
				r
			]);
		},
		lineStart: function() {
			e.push(t = []);
		},
		lineEnd: E4,
		rejoin: function() {
			e.length > 1 && e.push(e.pop().concat(e.shift()));
		},
		result: function() {
			var n = e;
			return e = [], t = null, n;
		}
	};
}
function u3(e, t) {
	return E6(e[0] - t[0]) < v6 && E6(e[1] - t[1]) < v6;
}
function d3(e, t, n, r) {
	this.x = e, this.z = t, this.o = n, this.e = r, this.v = !1, this.n = this.p = null;
}
function f3(e, t, n, r, i) {
	var a = [], o = [], s, c;
	if (e.forEach(function(e) {
		if (!((t = e.length - 1) <= 0)) {
			var t, n = e[0], r = e[t], c;
			if (u3(n, r)) {
				if (!n[2] && !r[2]) {
					for (i.lineStart(), s = 0; s < t; ++s) i.point((n = e[s])[0], n[1]);
					i.lineEnd();
					return;
				}
				r[0] += 2 * v6;
			}
			a.push(c = new d3(n, e, null, !0)), o.push(c.o = new d3(n, null, c, !1)), a.push(c = new d3(r, e, null, !1)), o.push(c.o = new d3(r, null, c, !0));
		}
	}), a.length) {
		for (o.sort(t), p3(a), p3(o), s = 0, c = o.length; s < c; ++s) o[s].e = n = !n;
		for (var l = a[0], u, d;;) {
			for (var f = l, p = !0; f.v;) if ((f = f.n) === l) return;
			u = f.z, i.lineStart();
			do {
				if (f.v = f.o.v = !0, f.e) {
					if (p) for (s = 0, c = u.length; s < c; ++s) i.point((d = u[s])[0], d[1]);
					else r(f.x, f.n.x, 1, i);
					f = f.n;
				} else {
					if (p) for (u = f.p.z, s = u.length - 1; s >= 0; --s) i.point((d = u[s])[0], d[1]);
					else r(f.x, f.p.x, -1, i);
					f = f.p;
				}
				f = f.o, u = f.z, p = !p;
			} while (!f.v);
			i.lineEnd();
		}
	}
}
function p3(e) {
	if (t = e.length) {
		for (var t, n = 0, r = e[0], i; ++n < t;) r.n = i = e[n], i.p = r, r = i;
		r.n = i = e[0], i.p = r;
	}
}
function m3(e) {
	return E6(e[0]) <= b6 ? e[0] : M6(e[0]) * ((E6(e[0]) + b6) % C6 - b6);
}
function h3(e, t) {
	var n = m3(t), r = t[1], i = j6(r), a = [
		j6(n),
		-k6(n),
		0
	], o = 0, s = 0, c = new au();
	i === 1 ? r = x6 + v6 : i === -1 && (r = -x6 - v6);
	for (var l = 0, u = e.length; l < u; ++l) if (f = (d = e[l]).length) for (var d, f, p = d[f - 1], m = m3(p), h = p[1] / 2 + S6, g = j6(h), _ = k6(h), v = 0; v < f; ++v, m = b, g = S, _ = C, p = y) {
		var y = d[v], b = m3(y), x = y[1] / 2 + S6, S = j6(x), C = k6(x), w = b - m, T = w >= 0 ? 1 : -1, ee = T * w, E = ee > b6, D = g * S;
		if (c.add(O6(D * T * j6(ee), _ * C + D * k6(ee))), o += E ? w + T * C6 : w, E ^ m >= n ^ b >= n) {
			var O = z4(L4(p), L4(y));
			H4(O);
			var te = z4(a, O);
			H4(te);
			var ne = (E ^ w >= 0 ? -1 : 1) * T4(te[2]);
			(r > ne || r === ne && (O[0] || O[1])) && (s += E ^ w >= 0 ? 1 : -1);
		}
	}
	return (o < -v6 || o < v6 && c < -y6) ^ s & 1;
}
function g3(e, t, n, r) {
	return function(i) {
		var a = t(i), o = l3(), s = t(o), c = !1, l, u, d, f = {
			point: p,
			lineStart: h,
			lineEnd: g,
			polygonStart: function() {
				f.point = _, f.lineStart = v, f.lineEnd = y, u = [], l = [];
			},
			polygonEnd: function() {
				f.point = p, f.lineStart = h, f.lineEnd = g, u = eu(u);
				var e = h3(l, r);
				u.length ? (c ||= (i.polygonStart(), !0), f3(u, v3, e, n, i)) : e && (c ||= (i.polygonStart(), !0), i.lineStart(), n(null, null, 1, i), i.lineEnd()), c &&= (i.polygonEnd(), !1), u = l = null;
			},
			sphere: function() {
				i.polygonStart(), i.lineStart(), n(null, null, 1, i), i.lineEnd(), i.polygonEnd();
			}
		};
		function p(t, n) {
			e(t, n) && i.point(t, n);
		}
		function m(e, t) {
			a.point(e, t);
		}
		function h() {
			f.point = m, a.lineStart();
		}
		function g() {
			f.point = p, a.lineEnd();
		}
		function _(e, t) {
			d.push([e, t]), s.point(e, t);
		}
		function v() {
			s.lineStart(), d = [];
		}
		function y() {
			_(d[0][0], d[0][1]), s.lineEnd();
			var e = s.clean(), t = o.result(), n, r = t.length, a, f, p;
			if (d.pop(), l.push(d), d = null, r) {
				if (e & 1) {
					if (f = t[0], (a = f.length - 1) > 0) {
						for (c ||= (i.polygonStart(), !0), i.lineStart(), n = 0; n < a; ++n) i.point((p = f[n])[0], p[1]);
						i.lineEnd();
					}
				} else r > 1 && e & 2 && t.push(t.pop().concat(t.shift())), u.push(t.filter(_3));
			}
		}
		return f;
	};
}
function _3(e) {
	return e.length > 1;
}
function v3(e, t) {
	return ((e = e.x)[0] < 0 ? e[1] - x6 - v6 : x6 - e[1]) - ((t = t.x)[0] < 0 ? t[1] - x6 - v6 : x6 - t[1]);
}
function y3(e) {
	var t = NaN, n = NaN, r = NaN, i;
	return {
		lineStart: function() {
			e.lineStart(), i = 1;
		},
		point: function(a, o) {
			var s = a > 0 ? b6 : -b6, c = E6(a - t);
			E6(c - b6) < v6 ? (e.point(t, n = (n + o) / 2 > 0 ? x6 : -x6), e.point(r, n), e.lineEnd(), e.lineStart(), e.point(s, n), e.point(a, n), i = 0) : r !== s && c >= b6 && (E6(t - r) < v6 && (t -= r * v6), E6(a - s) < v6 && (a -= s * v6), n = b3(t, n, a, o), e.point(r, n), e.lineEnd(), e.lineStart(), e.point(s, n), i = 0), e.point(t = a, n = o), r = s;
		},
		lineEnd: function() {
			e.lineEnd(), t = n = NaN;
		},
		clean: function() {
			return 2 - i;
		}
	};
}
function b3(e, t, n, r) {
	var i, a, o = j6(e - n);
	return E6(o) > v6 ? D6((j6(t) * (a = k6(r)) * j6(n) - j6(r) * (i = k6(t)) * j6(e)) / (i * a * o)) : (t + r) / 2;
}
function x3(e, t, n, r) {
	var i;
	if (e == null) i = n * x6, r.point(-b6, i), r.point(0, i), r.point(b6, i), r.point(b6, 0), r.point(b6, -i), r.point(0, -i), r.point(-b6, -i), r.point(-b6, 0), r.point(-b6, i);
	else if (E6(e[0] - t[0]) > v6) {
		var a = e[0] < t[0] ? b6 : -b6;
		i = n * a / 2, r.point(-a, i), r.point(0, i), r.point(a, i);
	} else r.point(t[0], t[1]);
}
function S3(e) {
	var t = k6(e), n = 2 * T6, r = t > 0, i = E6(t) > v6;
	function a(t, r, i, a) {
		s3(a, e, n, i, t, r);
	}
	function o(e, n) {
		return k6(e) * k6(n) > t;
	}
	function s(e) {
		var t, n, a, s, u;
		return {
			lineStart: function() {
				s = a = !1, u = 1;
			},
			point: function(d, f) {
				var p = [d, f], m, h = o(d, f), g = r ? h ? 0 : l(d, f) : h ? l(d + (d < 0 ? b6 : -b6), f) : 0;
				if (!t && (s = a = h) && e.lineStart(), h !== a && (m = c(t, p), (!m || u3(t, m) || u3(p, m)) && (p[2] = 1)), h !== a) u = 0, h ? (e.lineStart(), m = c(p, t), e.point(m[0], m[1])) : (m = c(t, p), e.point(m[0], m[1], 2), e.lineEnd()), t = m;
				else if (i && t && r ^ h) {
					var _;
					!(g & n) && (_ = c(p, t, !0)) && (u = 0, r ? (e.lineStart(), e.point(_[0][0], _[0][1]), e.point(_[1][0], _[1][1]), e.lineEnd()) : (e.point(_[1][0], _[1][1]), e.lineEnd(), e.lineStart(), e.point(_[0][0], _[0][1], 3)));
				}
				!h || t && u3(t, p) || e.point(p[0], p[1]), t = p, a = h, n = g;
			},
			lineEnd: function() {
				a && e.lineEnd(), t = null;
			},
			clean: function() {
				return u | (s && a) << 1;
			}
		};
	}
	function c(e, n, r) {
		var i = L4(e), a = L4(n), o = [
			1,
			0,
			0
		], s = z4(i, a), c = R4(s, s), l = s[0], u = c - l * l;
		if (!u) return !r && e;
		var d = t * c / u, f = -t * l / u, p = z4(o, s), m = V4(o, d);
		B4(m, V4(s, f));
		var h = p, g = R4(m, h), _ = R4(h, h), v = g * g - _ * (R4(m, m) - 1);
		if (!(v < 0)) {
			var y = N6(v), b = V4(h, (-g - y) / _);
			if (B4(b, m), b = I4(b), !r) return b;
			var x = e[0], S = n[0], C = e[1], w = n[1], T;
			S < x && (T = x, x = S, S = T);
			var ee = S - x, E = E6(ee - b6) < v6, D = E || ee < v6;
			if (!E && w < C && (T = C, C = w, w = T), D ? E ? C + w > 0 ^ b[1] < (E6(b[0] - x) < v6 ? C : w) : C <= b[1] && b[1] <= w : ee > b6 ^ (x <= b[0] && b[0] <= S)) {
				var O = V4(h, (-g + y) / _);
				return B4(O, m), [b, I4(O)];
			}
		}
	}
	function l(t, n) {
		var i = r ? e : b6 - e, a = 0;
		return t < -i ? a |= 1 : t > i && (a |= 2), n < -i ? a |= 4 : n > i && (a |= 8), a;
	}
	return g3(o, s, a, r ? [0, -e] : [-b6, e - b6]);
}
function C3(e, t, n, r, i, a) {
	var o = e[0], s = e[1], c = t[0], l = t[1], u = 0, d = 1, f = c - o, p = l - s, m = n - o;
	if (!(!f && m > 0)) {
		if (m /= f, f < 0) {
			if (m < u) return;
			m < d && (d = m);
		} else if (f > 0) {
			if (m > d) return;
			m > u && (u = m);
		}
		if (m = i - o, !(!f && m < 0)) {
			if (m /= f, f < 0) {
				if (m > d) return;
				m > u && (u = m);
			} else if (f > 0) {
				if (m < u) return;
				m < d && (d = m);
			}
			if (m = r - s, !(!p && m > 0)) {
				if (m /= p, p < 0) {
					if (m < u) return;
					m < d && (d = m);
				} else if (p > 0) {
					if (m > d) return;
					m > u && (u = m);
				}
				if (m = a - s, !(!p && m < 0)) {
					if (m /= p, p < 0) {
						if (m > d) return;
						m > u && (u = m);
					} else if (p > 0) {
						if (m < u) return;
						m < d && (d = m);
					}
					return u > 0 && (e[0] = o + u * f, e[1] = s + u * p), d < 1 && (t[0] = o + d * f, t[1] = s + d * p), !0;
				}
			}
		}
	}
}
function w3(e, t, n, r) {
	function i(i, a) {
		return e <= i && i <= n && t <= a && a <= r;
	}
	function a(i, a, s, l) {
		var u = 0, d = 0;
		if (i == null || (u = o(i, s)) !== (d = o(a, s)) || c(i, a) < 0 ^ s > 0) do
			l.point(u === 0 || u === 3 ? e : n, u > 1 ? r : t);
		while ((u = (u + s + 4) % 4) !== d);
		else l.point(a[0], a[1]);
	}
	function o(r, i) {
		return E6(r[0] - e) < v6 ? i > 0 ? 0 : 3 : E6(r[0] - n) < v6 ? i > 0 ? 2 : 1 : E6(r[1] - t) < v6 ? +(i > 0) : i > 0 ? 3 : 2;
	}
	function s(e, t) {
		return c(e.x, t.x);
	}
	function c(e, t) {
		var n = o(e, 1), r = o(t, 1);
		return n === r ? n === 0 ? t[1] - e[1] : n === 1 ? e[0] - t[0] : n === 2 ? e[1] - t[1] : t[0] - e[0] : n - r;
	}
	return function(o) {
		var c = o, l = l3(), u, d, f, p, m, h, g, _, v, y, b, x = {
			point: S,
			lineStart: ee,
			lineEnd: E,
			polygonStart: w,
			polygonEnd: T
		};
		function S(e, t) {
			i(e, t) && c.point(e, t);
		}
		function C() {
			for (var t = 0, n = 0, i = d.length; n < i; ++n) for (var a = d[n], o = 1, s = a.length, c = a[0], l, u, f = c[0], p = c[1]; o < s; ++o) l = f, u = p, c = a[o], f = c[0], p = c[1], u <= r ? p > r && (f - l) * (r - u) > (p - u) * (e - l) && ++t : p <= r && (f - l) * (r - u) < (p - u) * (e - l) && --t;
			return t;
		}
		function w() {
			c = l, u = [], d = [], b = !0;
		}
		function T() {
			var e = C(), t = b && e, n = (u = eu(u)).length;
			(t || n) && (o.polygonStart(), t && (o.lineStart(), a(null, null, 1, o), o.lineEnd()), n && f3(u, s, e, a, o), o.polygonEnd()), c = o, u = d = f = null;
		}
		function ee() {
			x.point = D, d && d.push(f = []), y = !0, v = !1, g = _ = NaN;
		}
		function E() {
			u && (D(p, m), h && v && l.rejoin(), u.push(l.result())), x.point = S, v && c.lineEnd();
		}
		function D(a, o) {
			var s = i(a, o);
			if (d && f.push([a, o]), y) p = a, m = o, h = s, y = !1, s && (c.lineStart(), c.point(a, o));
			else if (s && v) c.point(a, o);
			else {
				var l = [g = Math.max(lb, Math.min(cb, g)), _ = Math.max(lb, Math.min(cb, _))], u = [a = Math.max(lb, Math.min(cb, a)), o = Math.max(lb, Math.min(cb, o))];
				C3(l, u, e, t, n, r) ? (v || (c.lineStart(), c.point(l[0], l[1])), c.point(u[0], u[1]), s || c.lineEnd(), b = !1) : s && (c.lineStart(), c.point(a, o), b = !1);
			}
			g = a, _ = o, v = s;
		}
		return x;
	};
}
function T3() {
	mb.point = D3, mb.lineEnd = E3;
}
function E3() {
	mb.point = mb.lineEnd = E4;
}
function D3(e, t) {
	e *= T6, t *= T6, db = e, fb = j6(t), pb = k6(t), mb.point = O3;
}
function O3(e, t) {
	e *= T6, t *= T6;
	var n = j6(t), r = k6(t), i = E6(e - db), a = k6(i), o = r * j6(i), s = pb * n - fb * r * a, c = fb * n + pb * r * a;
	ub.add(O6(N6(o * o + s * s), c)), db = e, fb = n, pb = r;
}
function k3(e) {
	return ub = new au(), A4(e, mb), +ub;
}
function A3(e, t) {
	return hb[0] = e, hb[1] = t, k3(gb);
}
function j3() {
	wb.point = M3;
}
function M3(e, t) {
	wb.point = N3, bb = Sb = e, xb = Cb = t;
}
function N3(e, t) {
	yb.add(Cb * e - Sb * t), Sb = e, Cb = t;
}
function P3() {
	N3(bb, xb);
}
function F3(e, t) {
	e < Tb && (Tb = e), e > Db && (Db = e), t < Eb && (Eb = t), t > Ob && (Ob = t);
}
function I3(e, t) {
	Ab += e, jb += t, ++Mb;
}
function L3() {
	Ub.point = R3;
}
function R3(e, t) {
	Ub.point = z3, I3(Vb = e, Hb = t);
}
function z3(e, t) {
	var n = e - Vb, r = t - Hb, i = N6(n * n + r * r);
	Nb += i * (Vb + e) / 2, Pb += i * (Hb + t) / 2, Fb += i, I3(Vb = e, Hb = t);
}
function B3() {
	Ub.point = I3;
}
function V3() {
	Ub.point = U3;
}
function H3() {
	W3(zb, Bb);
}
function U3(e, t) {
	Ub.point = W3, I3(zb = Vb = e, Bb = Hb = t);
}
function W3(e, t) {
	var n = e - Vb, r = t - Hb, i = N6(n * n + r * r);
	Nb += i * (Vb + e) / 2, Pb += i * (Hb + t) / 2, Fb += i, i = Hb * e - Vb * t, Ib += i * (Vb + e), Lb += i * (Hb + t), Rb += i * 3, I3(Vb = e, Hb = t);
}
function G3(e) {
	this._context = e;
}
function K3(e, t) {
	Xb.point = q3, Kb = Jb = e, qb = Yb = t;
}
function q3(e, t) {
	Jb -= e, Yb -= t, Wb.add(N6(Jb * Jb + Yb * Yb)), Jb = e, Yb = t;
}
function J3(e) {
	let t = 1;
	this._ += e[0];
	for (let n = e.length; t < n; ++t) this._ += arguments[t] + e[t];
}
function Y3(e) {
	let t = Math.floor(e);
	if (!(t >= 0)) throw RangeError(`invalid digits: ${e}`);
	if (t > 15) return J3;
	if (t !== Zb) {
		let e = 10 ** t;
		Zb = t, Qb = function(t) {
			let n = 1;
			this._ += t[0];
			for (let r = t.length; n < r; ++n) this._ += Math.round(arguments[n] * e) / e + t[n];
		};
	}
	return Qb;
}
function X3(e, t) {
	let n = 3, r = 4.5, i, a;
	function o(e) {
		return e && (typeof r == "function" && a.pointRadius(+r.apply(this, arguments)), A4(e, i(a))), a.result();
	}
	return o.area = function(e) {
		return A4(e, i(wb)), wb.result();
	}, o.measure = function(e) {
		return A4(e, i(Xb)), Xb.result();
	}, o.bounds = function(e) {
		return A4(e, i(kb)), kb.result();
	}, o.centroid = function(e) {
		return A4(e, i(Ub)), Ub.result();
	}, o.projection = function(t) {
		return arguments.length ? (i = t == null ? (e = null, _b) : (e = t).stream, o) : e;
	}, o.context = function(e) {
		return arguments.length ? (a = e == null ? (t = null, new t8(n)) : new G3(t = e), typeof r != "function" && a.pointRadius(r), o) : t;
	}, o.pointRadius = function(e) {
		return arguments.length ? (r = typeof e == "function" ? e : (a.pointRadius(+e), +e), o) : r;
	}, o.digits = function(e) {
		if (!arguments.length) return n;
		if (e == null) n = null;
		else {
			let t = Math.floor(e);
			if (!(t >= 0)) throw RangeError(`invalid digits: ${e}`);
			n = t;
		}
		return t === null && (a = new t8(n)), o;
	}, o.projection(e).digits(n).context(t);
}
function Z3(e) {
	return { stream: Q3(e) };
}
function Q3(e) {
	return function(t) {
		var n = new $3();
		for (var r in e) n[r] = e[r];
		return n.stream = t, n;
	};
}
function $3() {}
function e6(e, t, n) {
	var r = e.clipExtent && e.clipExtent();
	return e.scale(150).translate([0, 0]), r != null && e.clipExtent(null), A4(n, e.stream(kb)), t(kb.result()), r != null && e.clipExtent(r), e;
}
function t6(e, t, n) {
	return e6(e, function(n) {
		var r = t[1][0] - t[0][0], i = t[1][1] - t[0][1], a = Math.min(r / (n[1][0] - n[0][0]), i / (n[1][1] - n[0][1])), o = +t[0][0] + (r - a * (n[1][0] + n[0][0])) / 2, s = +t[0][1] + (i - a * (n[1][1] + n[0][1])) / 2;
		e.scale(150 * a).translate([o, s]);
	}, n);
}
function n6(e, t, n) {
	return t6(e, [[0, 0], t], n);
}
function r6(e, t, n) {
	return e6(e, function(n) {
		var r = +t, i = r / (n[1][0] - n[0][0]), a = (r - i * (n[1][0] + n[0][0])) / 2, o = -i * n[0][1];
		e.scale(150 * i).translate([a, o]);
	}, n);
}
function i6(e, t, n) {
	return e6(e, function(n) {
		var r = +t, i = r / (n[1][1] - n[0][1]), a = -i * n[0][0], o = (r - i * (n[1][1] + n[0][1])) / 2;
		e.scale(150 * i).translate([a, o]);
	}, n);
}
function a6(e, t) {
	return +t ? s6(e, t) : o6(e);
}
function o6(e) {
	return Q3({ point: function(t, n) {
		t = e(t, n), this.stream.point(t[0], t[1]);
	} });
}
function s6(e, t) {
	function n(r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
		var _ = l - r, v = u - i, y = _ * _ + v * v;
		if (y > 4 * t && h--) {
			var b = o + f, x = s + p, S = c + m, C = N6(b * b + x * x + S * S), w = T4(S /= C), T = E6(E6(S) - 1) < v6 || E6(a - d) < v6 ? (a + d) / 2 : O6(x, b), ee = e(T, w), E = ee[0], D = ee[1], O = E - r, te = D - i, ne = v * O - _ * te;
			(ne * ne / y > t || E6((_ * O + v * te) / y - .5) > .3 || o * f + s * p + c * m < r8) && (n(r, i, a, o, s, c, E, D, T, b /= C, x /= C, S, h, g), g.point(E, D), n(E, D, T, b, x, S, l, u, d, f, p, m, h, g));
		}
	}
	return function(t) {
		var r, i, a, o, s, c, l, u, d, f, p, m, h = {
			point: g,
			lineStart: _,
			lineEnd: y,
			polygonStart: function() {
				t.polygonStart(), h.lineStart = b;
			},
			polygonEnd: function() {
				t.polygonEnd(), h.lineStart = _;
			}
		};
		function g(n, r) {
			n = e(n, r), t.point(n[0], n[1]);
		}
		function _() {
			u = NaN, h.point = v, t.lineStart();
		}
		function v(r, i) {
			var a = L4([r, i]), o = e(r, i);
			n(u, d, l, f, p, m, u = o[0], d = o[1], l = r, f = a[0], p = a[1], m = a[2], n8, t), t.point(u, d);
		}
		function y() {
			h.point = g, t.lineEnd();
		}
		function b() {
			_(), h.point = x, h.lineEnd = S;
		}
		function x(e, t) {
			v(r = e, t), i = u, a = d, o = f, s = p, c = m, h.point = v;
		}
		function S() {
			n(u, d, l, f, p, m, i, a, r, o, s, c, n8, t), h.lineEnd = y, y();
		}
		return h;
	};
}
function c6(e) {
	return Q3({ point: function(t, n) {
		var r = e(t, n);
		return this.stream.point(r[0], r[1]);
	} });
}
function l6(e, t, n, r, i) {
	function a(a, o) {
		return a *= r, o *= i, [t + e * a, n - e * o];
	}
	return a.invert = function(a, o) {
		return [(a - t) / e * r, (n - o) / e * i];
	}, a;
}
function u6(e, t, n, r, i, a) {
	if (!a) return l6(e, t, n, r, i);
	var o = k6(a), s = j6(a), c = o * e, l = s * e, u = o / e, d = s / e, f = (s * n - o * t) / e, p = (s * t + o * n) / e;
	function m(e, a) {
		return e *= r, a *= i, [c * e - l * a + t, n - l * e - c * a];
	}
	return m.invert = function(e, t) {
		return [r * (u * e - d * t + f), i * (p - d * e - u * t)];
	}, m;
}
function d6(e) {
	return f6(function() {
		return e;
	})();
}
function f6(e) {
	var t, n = 150, r = 480, i = 250, a = 0, o = 0, s = 0, c = 0, l = 0, u, d = 0, f = 1, p = 1, m = null, h = sb, g = null, _, v, y, b = _b, x = .5, S, C, w, T, ee;
	function E(e) {
		return w(e[0] * T6, e[1] * T6);
	}
	function D(e) {
		return e = w.invert(e[0], e[1]), e && [e[0] * w6, e[1] * w6];
	}
	E.stream = function(e) {
		return T && ee === e ? T : T = i8(c6(u)(h(S(b(ee = e)))));
	}, E.preclip = function(e) {
		return arguments.length ? (h = e, m = void 0, te()) : h;
	}, E.postclip = function(e) {
		return arguments.length ? (b = e, g = _ = v = y = null, te()) : b;
	}, E.clipAngle = function(e) {
		return arguments.length ? (h = +e ? S3(m = e * T6) : (m = null, sb), te()) : m * w6;
	}, E.clipExtent = function(e) {
		return arguments.length ? (b = e == null ? (g = _ = v = y = null, _b) : w3(g = +e[0][0], _ = +e[0][1], v = +e[1][0], y = +e[1][1]), te()) : g == null ? null : [[g, _], [v, y]];
	}, E.scale = function(e) {
		return arguments.length ? (n = +e, O()) : n;
	}, E.translate = function(e) {
		return arguments.length ? (r = +e[0], i = +e[1], O()) : [r, i];
	}, E.center = function(e) {
		return arguments.length ? (a = e[0] % 360 * T6, o = e[1] % 360 * T6, O()) : [a * w6, o * w6];
	}, E.rotate = function(e) {
		return arguments.length ? (s = e[0] % 360 * T6, c = e[1] % 360 * T6, l = e.length > 2 ? e[2] % 360 * T6 : 0, O()) : [
			s * w6,
			c * w6,
			l * w6
		];
	}, E.angle = function(e) {
		return arguments.length ? (d = e % 360 * T6, O()) : d * w6;
	}, E.reflectX = function(e) {
		return arguments.length ? (f = e ? -1 : 1, O()) : f < 0;
	}, E.reflectY = function(e) {
		return arguments.length ? (p = e ? -1 : 1, O()) : p < 0;
	}, E.precision = function(e) {
		return arguments.length ? (S = a6(C, x = e * e), te()) : N6(x);
	}, E.fitExtent = function(e, t) {
		return t6(E, e, t);
	}, E.fitSize = function(e, t) {
		return n6(E, e, t);
	}, E.fitWidth = function(e, t) {
		return r6(E, e, t);
	}, E.fitHeight = function(e, t) {
		return i6(E, e, t);
	};
	function O() {
		var e = u6(n, 0, 0, f, p, d).apply(null, t(a, o)), m = u6(n, r - e[0], i - e[1], f, p, d);
		return u = n3(s, c, l), C = e3(t, m), w = e3(u, C), S = a6(C, x), te();
	}
	function te() {
		return T = ee = null, E;
	}
	return function() {
		return t = e.apply(this, arguments), E.invert = t.invert && D, O();
	};
}
function p6(e) {
	return function(t, n) {
		var r = k6(t), i = k6(n), a = e(r * i);
		return a === 1e400 ? [2, 0] : [a * i * j6(t), a * j6(n)];
	};
}
function m6(e) {
	return function(t, n) {
		var r = N6(t * t + n * n), i = e(r), a = j6(i), o = k6(i);
		return [O6(t * a, r * o), T4(r && n * a / r)];
	};
}
function h6(e, t) {
	return [e, t];
}
function g6(e, t) {
	var n = k6(t), r = 1 + k6(e) * n;
	return [n * j6(e) / r, j6(t) / r];
}
function _6() {
	return d6(g6).scale(250).clipAngle(142);
}
var v6, y6, b6, x6, S6, C6, w6, T6, E6, D6, O6, k6, A6, j6, M6, N6, P6, F6, I6, L6, R6, z6, B6, V6, H6, U6, W6, G6, K6, q6, J6, Y6, X6, Z6, Q6, $6, eb, tb, nb, rb, ib, ab, ob, sb, cb, lb, ub, db, fb, pb, mb, hb, gb, _b, vb, yb, bb, xb, Sb, Cb, wb, Tb, Eb, Db, Ob, kb, Ab, jb, Mb, Nb, Pb, Fb, Ib, Lb, Rb, zb, Bb, Vb, Hb, Ub, Wb, Gb, Kb, qb, Jb, Yb, Xb, Zb, Qb, $b, e8, t8, n8, r8, i8, a8, o8, s8 = t((() => {
	du(), v6 = 1e-6, y6 = 1e-12, b6 = Math.PI, x6 = b6 / 2, S6 = b6 / 4, C6 = b6 * 2, w6 = 180 / b6, T6 = b6 / 180, E6 = Math.abs, D6 = Math.atan, O6 = Math.atan2, k6 = Math.cos, A6 = Math.hypot, j6 = Math.sin, M6 = Math.sign || function(e) {
		return e > 0 ? 1 : e < 0 ? -1 : 0;
	}, N6 = Math.sqrt, P6 = {
		Feature: function(e, t) {
			D4(e.geometry, t);
		},
		FeatureCollection: function(e, t) {
			for (var n = e.features, r = -1, i = n.length; ++r < i;) D4(n[r].geometry, t);
		}
	}, F6 = {
		Sphere: function(e, t) {
			t.sphere();
		},
		Point: function(e, t) {
			e = e.coordinates, t.point(e[0], e[1], e[2]);
		},
		MultiPoint: function(e, t) {
			for (var n = e.coordinates, r = -1, i = n.length; ++r < i;) e = n[r], t.point(e[0], e[1], e[2]);
		},
		LineString: function(e, t) {
			O4(e.coordinates, t, 0);
		},
		MultiLineString: function(e, t) {
			for (var n = e.coordinates, r = -1, i = n.length; ++r < i;) O4(n[r], t, 0);
		},
		Polygon: function(e, t) {
			k4(e.coordinates, t);
		},
		MultiPolygon: function(e, t) {
			for (var n = e.coordinates, r = -1, i = n.length; ++r < i;) k4(n[r], t);
		},
		GeometryCollection: function(e, t) {
			for (var n = e.geometries, r = -1, i = n.length; ++r < i;) D4(n[r], t);
		}
	}, I6 = new au(), L6 = new au(), U6 = {
		point: E4,
		lineStart: E4,
		lineEnd: E4,
		polygonStart: function() {
			I6 = new au(), U6.lineStart = j4, U6.lineEnd = M4;
		},
		polygonEnd: function() {
			var e = +I6;
			L6.add(e < 0 ? C6 + e : e), this.lineStart = this.lineEnd = this.point = E4;
		},
		sphere: function() {
			L6.add(C6);
		}
	}, ob = {
		sphere: E4,
		point: U4,
		lineStart: G4,
		lineEnd: J4,
		polygonStart: function() {
			ob.lineStart = Y4, ob.lineEnd = X4;
		},
		polygonEnd: function() {
			ob.lineStart = G4, ob.lineEnd = J4;
		}
	}, t3.invert = t3, sb = g3(function() {
		return !0;
	}, y3, x3, [-b6, -x6]), cb = 1e9, lb = -cb, mb = {
		sphere: E4,
		point: E4,
		lineStart: T3,
		lineEnd: E4,
		polygonStart: E4,
		polygonEnd: E4
	}, hb = [null, null], gb = {
		type: "LineString",
		coordinates: hb
	}, _b = (e) => e, vb = new au(), yb = new au(), wb = {
		point: E4,
		lineStart: E4,
		lineEnd: E4,
		polygonStart: function() {
			wb.lineStart = j3, wb.lineEnd = P3;
		},
		polygonEnd: function() {
			wb.lineStart = wb.lineEnd = wb.point = E4, vb.add(E6(yb)), yb = new au();
		},
		result: function() {
			var e = vb / 2;
			return vb = new au(), e;
		}
	}, Tb = 1e400, Eb = Tb, Db = -Tb, Ob = Db, kb = {
		point: F3,
		lineStart: E4,
		lineEnd: E4,
		polygonStart: E4,
		polygonEnd: E4,
		result: function() {
			var e = [[Tb, Eb], [Db, Ob]];
			return Db = Ob = -(Eb = Tb = 1e400), e;
		}
	}, Ab = 0, jb = 0, Mb = 0, Nb = 0, Pb = 0, Fb = 0, Ib = 0, Lb = 0, Rb = 0, Ub = {
		point: I3,
		lineStart: L3,
		lineEnd: B3,
		polygonStart: function() {
			Ub.lineStart = V3, Ub.lineEnd = H3;
		},
		polygonEnd: function() {
			Ub.point = I3, Ub.lineStart = L3, Ub.lineEnd = B3;
		},
		result: function() {
			var e = Rb ? [Ib / Rb, Lb / Rb] : Fb ? [Nb / Fb, Pb / Fb] : Mb ? [Ab / Mb, jb / Mb] : [NaN, NaN];
			return Ab = jb = Mb = Nb = Pb = Fb = Ib = Lb = Rb = 0, e;
		}
	}, G3.prototype = {
		_radius: 4.5,
		pointRadius: function(e) {
			return this._radius = e, this;
		},
		polygonStart: function() {
			this._line = 0;
		},
		polygonEnd: function() {
			this._line = NaN;
		},
		lineStart: function() {
			this._point = 0;
		},
		lineEnd: function() {
			this._line === 0 && this._context.closePath(), this._point = NaN;
		},
		point: function(e, t) {
			switch (this._point) {
				case 0:
					this._context.moveTo(e, t), this._point = 1;
					break;
				case 1:
					this._context.lineTo(e, t);
					break;
				default: this._context.moveTo(e + this._radius, t), this._context.arc(e, t, this._radius, 0, C6);
			}
		},
		result: E4
	}, Wb = new au(), Xb = {
		point: E4,
		lineStart: function() {
			Xb.point = K3;
		},
		lineEnd: function() {
			Gb && q3(Kb, qb), Xb.point = E4;
		},
		polygonStart: function() {
			Gb = !0;
		},
		polygonEnd: function() {
			Gb = null;
		},
		result: function() {
			var e = +Wb;
			return Wb = new au(), e;
		}
	}, t8 = class {
		constructor(e) {
			this._append = e == null ? J3 : Y3(e), this._radius = 4.5, this._ = "";
		}
		pointRadius(e) {
			return this._radius = +e, this;
		}
		polygonStart() {
			this._line = 0;
		}
		polygonEnd() {
			this._line = NaN;
		}
		lineStart() {
			this._point = 0;
		}
		lineEnd() {
			this._line === 0 && (this._ += "Z"), this._point = NaN;
		}
		point(e, t) {
			switch (this._point) {
				case 0:
					this._append`M${e},${t}`, this._point = 1;
					break;
				case 1:
					this._append`L${e},${t}`;
					break;
				default:
					if (this._append`M${e},${t}`, this._radius !== $b || this._append !== Qb) {
						let e = this._radius, t = this._;
						this._ = "", this._append`m0,${e}a${e},${e} 0 1,1 0,${-2 * e}a${e},${e} 0 1,1 0,${2 * e}z`, $b = e, Qb = this._append, e8 = this._, this._ = t;
					}
					this._ += e8;
			}
		}
		result() {
			let e = this._;
			return this._ = "", e.length ? e : null;
		}
	}, $3.prototype = {
		constructor: $3,
		point: function(e, t) {
			this.stream.point(e, t);
		},
		sphere: function() {
			this.stream.sphere();
		},
		lineStart: function() {
			this.stream.lineStart();
		},
		lineEnd: function() {
			this.stream.lineEnd();
		},
		polygonStart: function() {
			this.stream.polygonStart();
		},
		polygonEnd: function() {
			this.stream.polygonEnd();
		}
	}, n8 = 16, r8 = k6(30 * T6), i8 = Q3({ point: function(e, t) {
		this.stream.point(e * T6, t * T6);
	} }), a8 = p6(function(e) {
		return N6(2 / (1 + e));
	}), a8.invert = m6(function(e) {
		return 2 * T4(e / 2);
	}), o8 = p6(function(e) {
		return (e = w4(e)) && e / j6(e);
	}), o8.invert = m6(function(e) {
		return e;
	}), h6.invert = h6, N6(3) / 2, g6.invert = m6(function(e) {
		return 2 * D6(e);
	});
}));
// node_modules/d3-geo-voronoi/src/math.js
function c8(e) {
	return e > 1 ? u8 : e < -1 ? -u8 : Math.asin(e);
}
var l8, u8, d8, f8, p8, m8, h8, g8, _8, v8, y8, b8 = t((() => {
	l8 = Math.PI, u8 = l8 / 2, l8 / 4, l8 * 2, d8 = 180 / l8, f8 = l8 / 180, p8 = Math.atan2, m8 = Math.cos, h8 = Math.max, g8 = Math.min, _8 = Math.sin, v8 = Math.sign || function(e) {
		return e > 0 ? 1 : e < 0 ? -1 : 0;
	}, y8 = Math.sqrt;
}));
// node_modules/d3-geo-voronoi/src/cartesian.js
function x8(e, t) {
	return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function S8(e, t) {
	return [
		e[1] * t[2] - e[2] * t[1],
		e[2] * t[0] - e[0] * t[2],
		e[0] * t[1] - e[1] * t[0]
	];
}
function C8(e, t) {
	return [
		e[0] + t[0],
		e[1] + t[1],
		e[2] + t[2]
	];
}
function w8(e) {
	var t = y8(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
	return [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}
var T8 = t((() => {
	b8();
}));
// node_modules/d3-geo-voronoi/src/delaunay.js
function E8(e) {
	return [p8(e[1], e[0]) * d8, c8(h8(-1, g8(1, e[2]))) * d8];
}
function D8(e) {
	let t = e[0] * f8, n = e[1] * f8, r = m8(n);
	return [
		r * m8(t),
		r * _8(t),
		_8(n)
	];
}
function O8(e) {
	return e = e.map((e) => D8(e)), x8(e[0], S8(e[2], e[1]));
}
function k8(e) {
	let t = j8(e), n = N8(t), r = M8(n, e), i = F8(n, e.length), a = A8(i, e), { polygons: o, centers: s } = I8(P8(n, e), n, e);
	return {
		delaunay: t,
		edges: r,
		triangles: n,
		centers: s,
		neighbors: i,
		polygons: o,
		mesh: R8(o),
		hull: B8(n, e),
		urquhart: z8(r, n),
		find: a
	};
}
function A8(e, t) {
	function n(e, t) {
		let n = e[0] - t[0], r = e[1] - t[1], i = e[2] - t[2];
		return n * n + r * r + i * i;
	}
	return function(r, i, a) {
		a === void 0 && (a = 0);
		let o, s, c = a, l = D8([r, i]);
		do
			o = a, a = null, s = n(l, D8(t[o])), e[o].forEach((e) => {
				let r = n(l, D8(t[e]));
				r < s && (s = r, a = e, c = e);
			});
		while (a !== null);
		return c;
	};
}
function j8(e) {
	if (e.length < 2) return {};
	let t = 0;
	for (; isNaN(e[t][0] + e[t][1]) && t++ < e.length;);
	let n = o3(e[t]), r = _6().translate([0, 0]).scale(1).rotate(n.invert([180, 0]));
	e = e.map(r);
	let i = [], a = 1;
	for (let t = 0, n = e.length; t < n; t++) {
		let n = e[t][0] ** 2 + e[t][1] ** 2;
		!isFinite(n) || n > 1e32 ? i.push(t) : n > a && (a = n);
	}
	let o = 1e6 * y8(a);
	i.forEach((t) => e[t] = [o, 0]), e.push([0, o]), e.push([-o, 0]), e.push([0, -o]);
	let s = S4.from(e);
	s.projection = r;
	let { triangles: c, halfedges: l, inedges: u } = s, d = [];
	for (let n = 0, r = l.length; n < r; n++) if (l[n] < 0) {
		let e = n % 3 == 2 ? n - 2 : n + 1, r = n % 3 == 0 ? n + 2 : n - 1, i = l[e], a = l[r];
		l[i] = a, l[a] = i, l[e] = l[r] = -1, c[n] = c[e] = c[r] = t, u[c[i]] = i % 3 == 0 ? i + 2 : i - 1, u[c[a]] = a % 3 == 0 ? a + 2 : a - 1, d.push(Math.min(n, e, r)), n += 2 - n % 3;
	} else c[n] > e.length - 3 - 1 && (c[n] = t);
	return s;
}
function M8(e, t) {
	let n = /* @__PURE__ */ new Set();
	return t.length === 2 ? [[0, 1]] : (e.forEach((e) => {
		if (e[0] !== e[1] && !(O8(e.map((e) => t[e])) < 0)) for (let t = 0, r; t < 3; t++) r = (t + 1) % 3, n.add(Nl([e[t], e[r]]).join("-"));
	}), Array.from(n, (e) => e.split("-").map(Number)));
}
function N8(e) {
	let { triangles: t } = e;
	if (!t) return [];
	let n = [];
	for (let e = 0, r = t.length / 3; e < r; e++) {
		let r = t[3 * e], i = t[3 * e + 1], a = t[3 * e + 2];
		r !== i && i !== a && n.push([
			r,
			a,
			i
		]);
	}
	return n;
}
function P8(e, t) {
	return e.map((e) => {
		let n = e.map((e) => t[e]).map(D8);
		return E8(w8(C8(C8(S8(n[1], n[0]), S8(n[2], n[1])), S8(n[0], n[2]))));
	});
}
function F8(e, t) {
	let n = [];
	return e.forEach((e) => {
		for (let t = 0; t < 3; t++) {
			let r = e[t], i = e[(t + 1) % 3];
			n[r] = n[r] || [], n[r].push(i);
		}
	}), e.length === 0 && (t === 2 ? (n[0] = [1], n[1] = [0]) : t === 1 && (n[0] = [])), n;
}
function I8(e, t, n) {
	let r = [], i = e.slice();
	if (t.length === 0) {
		if (n.length < 2) return {
			polygons: r,
			centers: i
		};
		if (n.length === 2) {
			let e = D8(n[0]), t = D8(n[1]), a = w8(C8(e, t)), s = S8(a, w8(S8(e, t))), c = [
				a,
				S8(a, s),
				S8(S8(a, s), s),
				S8(S8(S8(a, s), s), s)
			].map(E8).map(o);
			return r.push(c), r.push(c.slice().reverse()), {
				polygons: r,
				centers: i
			};
		}
	}
	t.forEach((e, t) => {
		for (let n = 0; n < 3; n++) {
			let i = e[n], a = e[(n + 1) % 3], o = e[(n + 2) % 3];
			r[i] = r[i] || [], r[i].push([
				a,
				o,
				t,
				[
					i,
					a,
					o
				]
			]);
		}
	});
	let a = r.map((e) => {
		let t = [e[0][2]], r = e[0][1];
		for (let n = 1; n < e.length; n++) for (let n = 0; n < e.length; n++) if (e[n][0] == r) {
			r = e[n][1], t.push(e[n][2]);
			break;
		}
		if (t.length > 2) return t;
		if (t.length == 2) {
			let r = L8(n[e[0][3][0]], n[e[0][3][1]], i[t[0]]), a = L8(n[e[0][3][2]], n[e[0][3][0]], i[t[0]]), s = o(r), c = o(a);
			return [
				t[0],
				c,
				t[1],
				s
			];
		}
	});
	function o(e) {
		let n = -1;
		return i.slice(t.length, 1e400).forEach((r, i) => {
			r[0] === e[0] && r[1] === e[1] && (n = i + t.length);
		}), n < 0 && (n = i.length, i.push(e)), n;
	}
	return {
		polygons: a,
		centers: i
	};
}
function L8(e, t, n) {
	e = D8(e), t = D8(t), n = D8(n);
	let r = v8(x8(S8(t, e), n));
	return E8(w8(C8(e, t)).map((e) => r * e));
}
function R8(e) {
	let t = [];
	return e.forEach((e) => {
		if (!e) return;
		let n = e[e.length - 1];
		for (let r of e) r > n && t.push([n, r]), n = r;
	}), t;
}
function z8(e, t) {
	return function(n) {
		let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
		return e.forEach((e, t) => {
			let a = e.join("-");
			r.set(a, n[t]), i.set(a, !0);
		}), t.forEach((e) => {
			let t = 0, n = -1;
			for (let i = 0; i < 3; i++) {
				let a = Nl([e[i], e[(i + 1) % 3]]).join("-");
				r.get(a) > t && (t = r.get(a), n = a);
			}
			i.set(n, !1);
		}), e.map((e) => i.get(e.join("-")));
	};
}
function B8(e, t) {
	let n = /* @__PURE__ */ new Set(), r = [];
	e.map((e) => {
		if (!(O8(e.map((e) => t[e > t.length ? 0 : e])) > 1e-12)) for (let t = 0; t < 3; t++) {
			let r = [e[t], e[(t + 1) % 3]], i = `${r[0]}-${r[1]}`;
			n.has(i) ? n.delete(i) : n.add(`${r[1]}-${r[0]}`);
		}
	});
	let i = /* @__PURE__ */ new Map(), a;
	if (n.forEach((e) => {
		e = e.split("-").map(Number), i.set(e[0], e[1]), a = e[0];
	}), a === void 0) return r;
	let o = a;
	do {
		r.push(o);
		let e = i.get(o);
		i.set(o, -1), o = e;
	} while (o > -1 && o !== a);
	return r;
}
var V8 = t((() => {
	C4(), s8(), du(), b8(), T8();
}));
// node_modules/d3-geo-voronoi/src/voronoi.js
function H8(e) {
	let t = function(e) {
		if (t.delaunay = null, t._data = e, typeof t._data == "object" && t._data.type === "FeatureCollection" && (t._data = t._data.features), typeof t._data == "object") {
			let e = t._data.map((e) => [
				t._vx(e),
				t._vy(e),
				e
			]).filter((e) => isFinite(e[0] + e[1]));
			t.points = e.map((e) => [e[0], e[1]]), t.valid = e.map((e) => e[2]), t.delaunay = k8(t.points);
		}
		return t;
	};
	return t._vx = function(e) {
		if (typeof e == "object" && "type" in e) return $4(e)[0];
		if (0 in e) return e[0];
	}, t._vy = function(e) {
		if (typeof e == "object" && "type" in e) return $4(e)[1];
		if (1 in e) return e[1];
	}, t.x = function(e) {
		return e ? (t._vx = e, t) : t._vx;
	}, t.y = function(e) {
		return e ? (t._vy = e, t) : t._vy;
	}, t.polygons = function(e) {
		if (e !== void 0 && t(e), !t.delaunay) return !1;
		let n = {
			type: "FeatureCollection",
			features: []
		};
		return t.valid.length === 0 || (t.delaunay.polygons.forEach((e, r) => n.features.push({
			type: "Feature",
			geometry: e ? {
				type: "Polygon",
				coordinates: [[...e, e[0]].map((e) => t.delaunay.centers[e])]
			} : null,
			properties: {
				site: t.valid[r],
				sitecoordinates: t.points[r],
				neighbours: t.delaunay.neighbors[r]
			}
		})), t.valid.length === 1 && n.features.push({
			type: "Feature",
			geometry: { type: "Sphere" },
			properties: {
				site: t.valid[0],
				sitecoordinates: t.points[0],
				neighbours: []
			}
		})), n;
	}, t.triangles = function(e) {
		return e !== void 0 && t(e), t.delaunay ? {
			type: "FeatureCollection",
			features: t.delaunay.triangles.map((e, n) => (e = e.map((e) => t.points[e]), e.center = t.delaunay.centers[n], e)).filter((e) => O8(e) > 0).map((e) => ({
				type: "Feature",
				properties: { circumcenter: e.center },
				geometry: {
					type: "Polygon",
					coordinates: [[...e, e[0]]]
				}
			}))
		} : !1;
	}, t.links = function(e) {
		if (e !== void 0 && t(e), !t.delaunay) return !1;
		let n = t.delaunay.edges.map((e) => A3(t.points[e[0]], t.points[e[1]])), r = t.delaunay.urquhart(n);
		return {
			type: "FeatureCollection",
			features: t.delaunay.edges.map((e, i) => ({
				type: "Feature",
				properties: {
					source: t.valid[e[0]],
					target: t.valid[e[1]],
					length: n[i],
					urquhart: !!r[i]
				},
				geometry: {
					type: "LineString",
					coordinates: [t.points[e[0]], t.points[e[1]]]
				}
			}))
		};
	}, t.mesh = function(e) {
		return e !== void 0 && t(e), t.delaunay ? {
			type: "MultiLineString",
			coordinates: t.delaunay.edges.map((e) => [t.points[e[0]], t.points[e[1]]])
		} : !1;
	}, t.cellMesh = function(e) {
		if (e !== void 0 && t(e), !t.delaunay) return !1;
		let { centers: n, polygons: r } = t.delaunay, i = [];
		for (let e of r) if (e) for (let t = e.length, r = e[t - 1], a = e[0], o = 0; o < t; r = a, a = e[++o]) a > r && i.push([n[r], n[a]]);
		return {
			type: "MultiLineString",
			coordinates: i
		};
	}, t._found = void 0, t.find = function(e, n, r) {
		if (t._found = t.delaunay.find(e, n, t._found), !r || A3([e, n], t.points[t._found]) < r) return t._found;
	}, t.hull = function(e) {
		e !== void 0 && t(e);
		let n = t.delaunay.hull, r = t.points;
		return n.length === 0 ? null : {
			type: "Polygon",
			coordinates: [[...n.map((e) => r[e]), r[n[0]]]]
		};
	}, e ? t(e) : t;
}
var U8 = t((() => {
	s8(), V8();
})), W8 = t((() => {
	V8(), U8(), s8(), C4(), c_();
}));
// node_modules/d3-polygon/dist/d3-polygon.mjs
function G8(e) {
	for (var t = -1, n = e.length, r, i = e[n - 1], a = 0; ++t < n;) r = i, i = e[t], a += r[1] * i[0] - r[0] * i[1];
	return a / 2;
}
function K8(e) {
	for (var t = -1, n = e.length, r = 0, i = 0, a, o = e[n - 1], s, c = 0; ++t < n;) a = o, o = e[t], c += s = a[0] * o[1] - o[0] * a[1], r += (a[0] + o[0]) * s, i += (a[1] + o[1]) * s;
	return c *= 3, [r / c, i / c];
}
// node_modules/d3-path/dist/d3-path.mjs
function q8(e) {
	this._ += e[0];
	for (let t = 1, n = e.length; t < n; ++t) this._ += arguments[t] + e[t];
}
function J8(e) {
	let t = Math.floor(e);
	if (!(t >= 0)) throw Error(`invalid digits: ${e}`);
	if (t > 15) return q8;
	let n = 10 ** t;
	return function(e) {
		this._ += e[0];
		for (let t = 1, r = e.length; t < r; ++t) this._ += Math.round(arguments[t] * n) / n + e[t];
	};
}
function Y8(e, t, n, r) {
	return e === n && t === r;
}
function X8(e) {
	let t = Math.floor(e);
	if (!(t <= 15)) return Y8;
	let n = 10 ** t, r = function(e) {
		return Math.round(e * n);
	};
	return function(e, t, n, i) {
		return r(e) === r(n) && r(t) === r(i);
	};
}
function Z8() {
	return new nx();
}
var Q8, $8, ex, tx, nx, rx = t((() => {
	Q8 = Math.PI, $8 = 2 * Q8, ex = 1e-6, tx = $8 - ex, nx = class {
		constructor(e) {
			this._x0 = this._y0 = this._x1 = this._y1 = null, this._ = "", this._append = e == null ? q8 : J8(e), this._equal = e == null ? Y8 : X8(e);
		}
		moveTo(e, t) {
			this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +t}`;
		}
		closePath() {
			this._x1 !== null && (this._x1 = this._x0, this._y1 = this._y0, this._append`Z`);
		}
		lineTo(e, t) {
			this._append`L${this._x1 = +e},${this._y1 = +t}`;
		}
		quadraticCurveTo(e, t, n, r) {
			this._append`Q${+e},${+t},${this._x1 = +n},${this._y1 = +r}`;
		}
		bezierCurveTo(e, t, n, r, i, a) {
			this._append`C${+e},${+t},${+n},${+r},${this._x1 = +i},${this._y1 = +a}`;
		}
		arcTo(e, t, n, r, i) {
			if (e = +e, t = +t, n = +n, r = +r, i = +i, i < 0) throw Error(`negative radius: ${i}`);
			let a = this._x1, o = this._y1, s = n - e, c = r - t, l = a - e, u = o - t, d = l * l + u * u;
			if (this._x1 === null) this._append`M${this._x1 = e},${this._y1 = t}`;
			else if (d > ex) {
				if (!(Math.abs(u * s - c * l) > ex) || !i) this._append`L${this._x1 = e},${this._y1 = t}`;
				else {
					let f = n - a, p = r - o, m = s * s + c * c, h = f * f + p * p, g = Math.sqrt(m), _ = Math.sqrt(d), v = i * Math.tan((Q8 - Math.acos((m + d - h) / (2 * g * _))) / 2), y = v / _, b = v / g;
					Math.abs(y - 1) > ex && this._append`L${e + y * l},${t + y * u}`, this._append`A${i},${i},0,0,${+(u * f > l * p)},${this._x1 = e + b * s},${this._y1 = t + b * c}`;
				}
			}
		}
		arc(e, t, n, r, i, a) {
			if (e = +e, t = +t, n = +n, a = !!a, n < 0) throw Error(`negative radius: ${n}`);
			let o = n * Math.cos(r), s = n * Math.sin(r), c = e + o, l = t + s, u = 1 ^ a, d = a ? r - i : i - r;
			if (this._x1 === null ? this._append`M${c},${l}` : (Math.abs(this._x1 - c) > ex || Math.abs(this._y1 - l) > ex) && this._append`L${c},${l}`, n) {
				if (d < 0 && (d = d % $8 + $8), d > tx) this._append`A${n},${n},0,1,${u},${e - o},${t - s}A${n},${n},0,1,${u},${this._x1 = c},${this._y1 = l}`;
				else if (d > ex) {
					let a = e + n * Math.cos(i), o = t + n * Math.sin(i);
					if (d >= Q8 && this._equal(c, l, a, o)) {
						d /= 2;
						let i = r + d;
						this._append`A${n},${n},0,${+(d >= Q8)},${u},${e + n * Math.cos(i)},${t + n * Math.sin(i)}`;
					}
					this._append`A${n},${n},0,${+(d >= Q8)},${u},${this._x1 = a},${this._y1 = o}`;
				}
			}
		}
		rect(e, t, n, r) {
			this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +t}h${n = +n}v${+r}h${-n}Z`;
		}
		toString() {
			return this._;
		}
	}, Z8.prototype = nx.prototype;
}));
// node_modules/d3-shape/dist/d3-shape.mjs
function ix(e) {
	return function() {
		return e;
	};
}
function ax(e) {
	return e > 1 ? 0 : e < -1 ? v5 : Math.acos(e);
}
function ox(e) {
	return e >= 1 ? y5 : e <= -1 ? -y5 : Math.asin(e);
}
function sx(e) {
	let t = 3;
	return e.digits = function(n) {
		if (!arguments.length) return t;
		if (n == null) t = null;
		else {
			let e = Math.floor(n);
			if (!(e >= 0)) throw RangeError(`invalid digits: ${n}`);
			t = e;
		}
		return e;
	}, () => new nx(t);
}
function cx(e) {
	return e.innerRadius;
}
function lx(e) {
	return e.outerRadius;
}
function ux(e) {
	return e.startAngle;
}
function dx(e) {
	return e.endAngle;
}
function fx(e) {
	return e && e.padAngle;
}
function px(e, t, n, r, i, a, o, s) {
	var c = n - e, l = r - t, u = o - i, d = s - a, f = d * c - u * l;
	if (!(f * f < _5)) return f = (u * (t - a) - d * (e - i)) / f, [e + f * c, t + f * l];
}
function mx(e, t, n, r, i, a, o) {
	var s = e - n, c = t - r, l = (o ? a : -a) / g5(s * s + c * c), u = l * c, d = -l * s, f = e + u, p = t + d, m = n + u, h = r + d, g = (f + m) / 2, _ = (p + h) / 2, v = m - f, y = h - p, b = v * v + y * y, x = i - a, S = f * h - m * p, C = (y < 0 ? -1 : 1) * g5(p5(0, x * x * b - S * S)), w = (S * y - v * C) / b, T = (-S * v - y * C) / b, ee = (S * y + v * C) / b, E = (-S * v + y * C) / b, D = w - g, O = T - _, te = ee - g, ne = E - _;
	return D * D + O * O > te * te + ne * ne && (w = ee, T = E), {
		cx: w,
		cy: T,
		x01: -u,
		y01: -d,
		x11: w * (i / x - 1),
		y11: T * (i / x - 1)
	};
}
function hx() {
	var e = cx, t = lx, n = ix(0), r = null, i = ux, a = dx, o = fx, s = null, c = sx(l);
	function l() {
		var l, u, d = +e.apply(this, arguments), f = +t.apply(this, arguments), p = i.apply(this, arguments) - y5, m = a.apply(this, arguments) - y5, h = u5(m - p), g = m > p;
		if (s ||= l = c(), f < d && (u = f, f = d, d = u), !(f > _5)) s.moveTo(0, 0);
		else if (h > b5 - _5) s.moveTo(f * f5(p), f * h5(p)), s.arc(0, 0, f, p, m, !g), d > _5 && (s.moveTo(d * f5(m), d * h5(m)), s.arc(0, 0, d, m, p, g));
		else {
			var _ = p, v = m, y = p, b = m, x = h, S = h, C = o.apply(this, arguments) / 2, w = C > _5 && (r ? +r.apply(this, arguments) : g5(d * d + f * f)), T = m5(u5(f - d) / 2, +n.apply(this, arguments)), ee = T, E = T, D, O;
			if (w > _5) {
				var te = ox(w / d * h5(C)), ne = ox(w / f * h5(C));
				(x -= te * 2) > _5 ? (te *= g ? 1 : -1, y += te, b -= te) : (x = 0, y = b = (p + m) / 2), (S -= ne * 2) > _5 ? (ne *= g ? 1 : -1, _ += ne, v -= ne) : (S = 0, _ = v = (p + m) / 2);
			}
			var re = f * f5(_), ie = f * h5(_), ae = d * f5(b), oe = d * h5(b);
			if (T > _5) {
				var se = f * f5(v), ce = f * h5(v), le = d * f5(y), ue = d * h5(y), de;
				if (h < v5) {
					if (de = px(re, ie, le, ue, se, ce, ae, oe)) {
						var fe = re - de[0], pe = ie - de[1], me = se - de[0], he = ce - de[1], ge = 1 / h5(ax((fe * me + pe * he) / (g5(fe * fe + pe * pe) * g5(me * me + he * he))) / 2), _e = g5(de[0] * de[0] + de[1] * de[1]);
						ee = m5(T, (d - _e) / (ge - 1)), E = m5(T, (f - _e) / (ge + 1));
					} else ee = E = 0;
				}
			}
			S > _5 ? E > _5 ? (D = mx(le, ue, re, ie, f, E, g), O = mx(se, ce, ae, oe, f, E, g), s.moveTo(D.cx + D.x01, D.cy + D.y01), E < T ? s.arc(D.cx, D.cy, E, d5(D.y01, D.x01), d5(O.y01, O.x01), !g) : (s.arc(D.cx, D.cy, E, d5(D.y01, D.x01), d5(D.y11, D.x11), !g), s.arc(0, 0, f, d5(D.cy + D.y11, D.cx + D.x11), d5(O.cy + O.y11, O.cx + O.x11), !g), s.arc(O.cx, O.cy, E, d5(O.y11, O.x11), d5(O.y01, O.x01), !g))) : (s.moveTo(re, ie), s.arc(0, 0, f, _, v, !g)) : s.moveTo(re, ie), !(d > _5) || !(x > _5) ? s.lineTo(ae, oe) : ee > _5 ? (D = mx(ae, oe, se, ce, d, -ee, g), O = mx(re, ie, le, ue, d, -ee, g), s.lineTo(D.cx + D.x01, D.cy + D.y01), ee < T ? s.arc(D.cx, D.cy, ee, d5(D.y01, D.x01), d5(O.y01, O.x01), !g) : (s.arc(D.cx, D.cy, ee, d5(D.y01, D.x01), d5(D.y11, D.x11), !g), s.arc(0, 0, d, d5(D.cy + D.y11, D.cx + D.x11), d5(O.cy + O.y11, O.cx + O.x11), g), s.arc(O.cx, O.cy, ee, d5(O.y11, O.x11), d5(O.y01, O.x01), !g))) : s.arc(0, 0, d, b, y, g);
		}
		if (s.closePath(), l) return s = null, l + "" || null;
	}
	return l.centroid = function() {
		var n = (+e.apply(this, arguments) + +t.apply(this, arguments)) / 2, r = (+i.apply(this, arguments) + +a.apply(this, arguments)) / 2 - v5 / 2;
		return [f5(r) * n, h5(r) * n];
	}, l.innerRadius = function(t) {
		return arguments.length ? (e = typeof t == "function" ? t : ix(+t), l) : e;
	}, l.outerRadius = function(e) {
		return arguments.length ? (t = typeof e == "function" ? e : ix(+e), l) : t;
	}, l.cornerRadius = function(e) {
		return arguments.length ? (n = typeof e == "function" ? e : ix(+e), l) : n;
	}, l.padRadius = function(e) {
		return arguments.length ? (r = e == null ? null : typeof e == "function" ? e : ix(+e), l) : r;
	}, l.startAngle = function(e) {
		return arguments.length ? (i = typeof e == "function" ? e : ix(+e), l) : i;
	}, l.endAngle = function(e) {
		return arguments.length ? (a = typeof e == "function" ? e : ix(+e), l) : a;
	}, l.padAngle = function(e) {
		return arguments.length ? (o = typeof e == "function" ? e : ix(+e), l) : o;
	}, l.context = function(e) {
		return arguments.length ? (s = e ?? null, l) : s;
	}, l;
}
function gx(e) {
	return typeof e == "object" && "length" in e ? e : Array.from(e);
}
function _x(e) {
	this._context = e;
}
function vx(e) {
	return new _x(e);
}
function yx(e) {
	return e[0];
}
function bx(e) {
	return e[1];
}
function xx(e, t) {
	var n = ix(!0), r = null, i = vx, a = null, o = sx(s);
	e = typeof e == "function" ? e : e === void 0 ? yx : ix(e), t = typeof t == "function" ? t : t === void 0 ? bx : ix(t);
	function s(s) {
		var c, l = (s = gx(s)).length, u, d = !1, f;
		for (r ?? (a = i(f = o())), c = 0; c <= l; ++c) !(c < l && n(u = s[c], c, s)) === d && ((d = !d) ? a.lineStart() : a.lineEnd()), d && a.point(+e(u, c, s), +t(u, c, s));
		if (f) return a = null, f + "" || null;
	}
	return s.x = function(t) {
		return arguments.length ? (e = typeof t == "function" ? t : ix(+t), s) : e;
	}, s.y = function(e) {
		return arguments.length ? (t = typeof e == "function" ? e : ix(+e), s) : t;
	}, s.defined = function(e) {
		return arguments.length ? (n = typeof e == "function" ? e : ix(!!e), s) : n;
	}, s.curve = function(e) {
		return arguments.length ? (i = e, r != null && (a = i(r)), s) : i;
	}, s.context = function(e) {
		return arguments.length ? (e == null ? r = a = null : a = i(r = e), s) : r;
	}, s;
}
function Sx(e) {
	this._curve = e;
}
function Cx(e) {
	function t(t) {
		return new Sx(e(t));
	}
	return t._curve = e, t;
}
function wx(e) {
	var t = e.curve;
	return e.angle = e.x, delete e.x, e.radius = e.y, delete e.y, e.curve = function(e) {
		return arguments.length ? t(Cx(e)) : t()._curve;
	}, e;
}
function Tx() {
	return wx(xx().curve(S5));
}
function Ex(e, t) {
	return [(t = +t) * Math.cos(e -= Math.PI / 2), t * Math.sin(e)];
}
function Dx(e) {
	return new C5(e, !0);
}
function Ox(e) {
	return new C5(e, !1);
}
function kx(e) {
	return new w5(e);
}
function Ax(e) {
	return e.source;
}
function jx(e) {
	return e.target;
}
function Mx(e) {
	let t = Ax, n = jx, r = yx, i = bx, a = null, o = null, s = sx(c);
	function c() {
		let c, l = x5.call(arguments), u = t.apply(this, l), d = n.apply(this, l);
		if (a ?? (o = e(c = s())), o.lineStart(), l[0] = u, o.point(+r.apply(this, l), +i.apply(this, l)), l[0] = d, o.point(+r.apply(this, l), +i.apply(this, l)), o.lineEnd(), c) return o = null, c + "" || null;
	}
	return c.source = function(e) {
		return arguments.length ? (t = e, c) : t;
	}, c.target = function(e) {
		return arguments.length ? (n = e, c) : n;
	}, c.x = function(e) {
		return arguments.length ? (r = typeof e == "function" ? e : ix(+e), c) : r;
	}, c.y = function(e) {
		return arguments.length ? (i = typeof e == "function" ? e : ix(+e), c) : i;
	}, c.context = function(t) {
		return arguments.length ? (t == null ? a = o = null : o = e(a = t), c) : a;
	}, c;
}
function Nx() {
	let e = Mx(kx);
	return e.angle = e.x, delete e.x, e.radius = e.y, delete e.y, e;
}
function Px() {}
function Fx(e, t, n) {
	e._context.bezierCurveTo((2 * e._x0 + e._x1) / 3, (2 * e._y0 + e._y1) / 3, (e._x0 + 2 * e._x1) / 3, (e._y0 + 2 * e._y1) / 3, (e._x0 + 4 * e._x1 + t) / 6, (e._y0 + 4 * e._y1 + n) / 6);
}
function Ix(e) {
	this._context = e;
}
function Lx(e, t) {
	this._basis = new Ix(e), this._beta = t;
}
function Rx(e, t, n) {
	e._context.bezierCurveTo(e._x1 + e._k * (e._x2 - e._x0), e._y1 + e._k * (e._y2 - e._y0), e._x2 + e._k * (e._x1 - t), e._y2 + e._k * (e._y1 - n), e._x2, e._y2);
}
function zx(e, t) {
	this._context = e, this._k = (1 - t) / 6;
}
function Bx(e, t) {
	this._context = e, this._k = (1 - t) / 6;
}
function Vx(e, t) {
	this._context = e, this._k = (1 - t) / 6;
}
function Hx(e, t, n) {
	var r = e._x1, i = e._y1, a = e._x2, o = e._y2;
	if (e._l01_a > _5) {
		var s = 2 * e._l01_2a + 3 * e._l01_a * e._l12_a + e._l12_2a, c = 3 * e._l01_a * (e._l01_a + e._l12_a);
		r = (r * s - e._x0 * e._l12_2a + e._x2 * e._l01_2a) / c, i = (i * s - e._y0 * e._l12_2a + e._y2 * e._l01_2a) / c;
	}
	if (e._l23_a > _5) {
		var l = 2 * e._l23_2a + 3 * e._l23_a * e._l12_a + e._l12_2a, u = 3 * e._l23_a * (e._l23_a + e._l12_a);
		a = (a * l + e._x1 * e._l23_2a - t * e._l12_2a) / u, o = (o * l + e._y1 * e._l23_2a - n * e._l12_2a) / u;
	}
	e._context.bezierCurveTo(r, i, a, o, e._x2, e._y2);
}
function Ux(e, t) {
	this._context = e, this._alpha = t;
}
function Wx(e, t) {
	this._context = e, this._alpha = t;
}
function Gx(e, t) {
	this._context = e, this._alpha = t;
}
function Kx(e) {
	this._context = e;
}
function qx(e) {
	return new Kx(e);
}
function Jx(e) {
	return e < 0 ? -1 : 1;
}
function Yx(e, t, n) {
	var r = e._x1 - e._x0, i = t - e._x1, a = (e._y1 - e._y0) / (r || i < 0 && -0), o = (n - e._y1) / (i || r < 0 && -0), s = (a * i + o * r) / (r + i);
	return (Jx(a) + Jx(o)) * Math.min(Math.abs(a), Math.abs(o), .5 * Math.abs(s)) || 0;
}
function Xx(e, t) {
	var n = e._x1 - e._x0;
	return n ? (3 * (e._y1 - e._y0) / n - t) / 2 : t;
}
function Zx(e, t, n) {
	var r = e._x0, i = e._y0, a = e._x1, o = e._y1, s = (a - r) / 3;
	e._context.bezierCurveTo(r + s, i + s * t, a - s, o - s * n, a, o);
}
function Qx(e) {
	this._context = e;
}
function $x(e, t) {
	this._context = e, this._t = t;
}
function e5(e) {
	return new $x(e, .5);
}
function t5(e) {
	return new $x(e, 0);
}
function n5(e) {
	return new $x(e, 1);
}
function r5(e, t) {
	if ((o = e.length) > 1) for (var n = 1, r, i, a = e[t[0]], o, s = a.length; n < o; ++n) for (i = a, a = e[t[n]], r = 0; r < s; ++r) a[r][1] += a[r][0] = isNaN(i[r][1]) ? i[r][0] : i[r][1];
}
function i5(e) {
	for (var t = e.length, n = Array(t); --t >= 0;) n[t] = t;
	return n;
}
function a5(e, t) {
	return e[t];
}
function o5(e) {
	let t = [];
	return t.key = e, t;
}
function s5() {
	var e = ix([]), t = i5, n = r5, r = a5;
	function i(i) {
		var a = Array.from(e.apply(this, arguments), o5), o, s = a.length, c = -1, l;
		for (let e of i) for (o = 0, ++c; o < s; ++o) (a[o][c] = [0, +r(e, a[o].key, c, i)]).data = e;
		for (o = 0, l = gx(t(a)); o < s; ++o) a[l[o]].index = o;
		return n(a, l), a;
	}
	return i.keys = function(t) {
		return arguments.length ? (e = typeof t == "function" ? t : ix(Array.from(t)), i) : e;
	}, i.value = function(e) {
		return arguments.length ? (r = typeof e == "function" ? e : ix(+e), i) : r;
	}, i.order = function(e) {
		return arguments.length ? (t = e == null ? i5 : typeof e == "function" ? e : ix(Array.from(e)), i) : t;
	}, i.offset = function(e) {
		return arguments.length ? (n = e ?? r5, i) : n;
	}, i;
}
function c5(e, t) {
	if ((r = e.length) > 0) {
		for (var n, r, i = 0, a = e[0].length, o; i < a; ++i) {
			for (o = n = 0; n < r; ++n) o += e[n][i][1] || 0;
			if (o) for (n = 0; n < r; ++n) e[n][i][1] /= o;
		}
		r5(e, t);
	}
}
function l5(e, t) {
	if ((c = e.length) > 0) for (var n, r = 0, i, a, o, s, c, l = e[t[0]].length; r < l; ++r) for (o = s = 0, n = 0; n < c; ++n) (a = (i = e[t[n]][r])[1] - i[0]) > 0 ? (i[0] = o, i[1] = o += a) : a < 0 ? (i[1] = s, i[0] = s += a) : (i[0] = 0, i[1] = a);
}
var u5, d5, f5, p5, m5, h5, g5, _5, v5, y5, b5, x5, S5, C5, w5, T5, E5, D5, O5 = t((() => {
	rx(), u5 = Math.abs, d5 = Math.atan2, f5 = Math.cos, p5 = Math.max, m5 = Math.min, h5 = Math.sin, g5 = Math.sqrt, _5 = 1e-12, v5 = Math.PI, y5 = v5 / 2, b5 = 2 * v5, x5 = Array.prototype.slice, _x.prototype = {
		areaStart: function() {
			this._line = 0;
		},
		areaEnd: function() {
			this._line = NaN;
		},
		lineStart: function() {
			this._point = 0;
		},
		lineEnd: function() {
			(this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
		},
		point: function(e, t) {
			switch (e = +e, t = +t, this._point) {
				case 0:
					this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
					break;
				case 1: this._point = 2;
				default: this._context.lineTo(e, t);
			}
		}
	}, S5 = Cx(vx), Sx.prototype = {
		areaStart: function() {
			this._curve.areaStart();
		},
		areaEnd: function() {
			this._curve.areaEnd();
		},
		lineStart: function() {
			this._curve.lineStart();
		},
		lineEnd: function() {
			this._curve.lineEnd();
		},
		point: function(e, t) {
			this._curve.point(t * Math.sin(e), t * -Math.cos(e));
		}
	}, C5 = class {
		constructor(e, t) {
			this._context = e, this._x = t;
		}
		areaStart() {
			this._line = 0;
		}
		areaEnd() {
			this._line = NaN;
		}
		lineStart() {
			this._point = 0;
		}
		lineEnd() {
			(this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
		}
		point(e, t) {
			switch (e = +e, t = +t, this._point) {
				case 0:
					this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
					break;
				case 1: this._point = 2;
				default: this._x ? this._context.bezierCurveTo(this._x0 = (this._x0 + e) / 2, this._y0, this._x0, t, e, t) : this._context.bezierCurveTo(this._x0, this._y0 = (this._y0 + t) / 2, e, this._y0, e, t);
			}
			this._x0 = e, this._y0 = t;
		}
	}, w5 = class {
		constructor(e) {
			this._context = e;
		}
		lineStart() {
			this._point = 0;
		}
		lineEnd() {}
		point(e, t) {
			if (e = +e, t = +t, this._point === 0) this._point = 1;
			else {
				let n = Ex(this._x0, this._y0), r = Ex(this._x0, this._y0 = (this._y0 + t) / 2), i = Ex(e, this._y0), a = Ex(e, t);
				this._context.moveTo(...n), this._context.bezierCurveTo(...r, ...i, ...a);
			}
			this._x0 = e, this._y0 = t;
		}
	}, g5(3), T5 = g5(1 / 3), T5 * 2, E5 = h5(v5 / 10) / h5(7 * v5 / 10), h5(b5 / 10) * E5, -f5(b5 / 10) * E5, g5(3), g5(3), g5(3) / 2, D5 = 1 / g5(12), (D5 / 2 + 1) * 3, Ix.prototype = {
		areaStart: function() {
			this._line = 0;
		},
		areaEnd: function() {
			this._line = NaN;
		},
		lineStart: function() {
			this._x0 = this._x1 = this._y0 = this._y1 = NaN, this._point = 0;
		},
		lineEnd: function() {
			switch (this._point) {
				case 3: Fx(this, this._x1, this._y1);
				case 2: this._context.lineTo(this._x1, this._y1);
			}
			(this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
		},
		point: function(e, t) {
			switch (e = +e, t = +t, this._point) {
				case 0:
					this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
					break;
				case 1:
					this._point = 2;
					break;
				case 2: this._point = 3, this._context.lineTo((5 * this._x0 + this._x1) / 6, (5 * this._y0 + this._y1) / 6);
				default: Fx(this, e, t);
			}
			this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
		}
	}, Lx.prototype = {
		lineStart: function() {
			this._x = [], this._y = [], this._basis.lineStart();
		},
		lineEnd: function() {
			var e = this._x, t = this._y, n = e.length - 1;
			if (n > 0) for (var r = e[0], i = t[0], a = e[n] - r, o = t[n] - i, s = -1, c; ++s <= n;) c = s / n, this._basis.point(this._beta * e[s] + (1 - this._beta) * (r + c * a), this._beta * t[s] + (1 - this._beta) * (i + c * o));
			this._x = this._y = null, this._basis.lineEnd();
		},
		point: function(e, t) {
			this._x.push(+e), this._y.push(+t);
		}
	}, (function e(t) {
		function n(e) {
			return t === 1 ? new Ix(e) : new Lx(e, t);
		}
		return n.beta = function(t) {
			return e(+t);
		}, n;
	})(.85), zx.prototype = {
		areaStart: function() {
			this._line = 0;
		},
		areaEnd: function() {
			this._line = NaN;
		},
		lineStart: function() {
			this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._point = 0;
		},
		lineEnd: function() {
			switch (this._point) {
				case 2:
					this._context.lineTo(this._x2, this._y2);
					break;
				case 3: Rx(this, this._x1, this._y1);
			}
			(this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
		},
		point: function(e, t) {
			switch (e = +e, t = +t, this._point) {
				case 0:
					this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
					break;
				case 1:
					this._point = 2, this._x1 = e, this._y1 = t;
					break;
				case 2: this._point = 3;
				default: Rx(this, e, t);
			}
			this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
		}
	}, (function e(t) {
		function n(e) {
			return new zx(e, t);
		}
		return n.tension = function(t) {
			return e(+t);
		}, n;
	})(0), Bx.prototype = {
		areaStart: Px,
		areaEnd: Px,
		lineStart: function() {
			this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN, this._point = 0;
		},
		lineEnd: function() {
			switch (this._point) {
				case 1:
					this._context.moveTo(this._x3, this._y3), this._context.closePath();
					break;
				case 2:
					this._context.lineTo(this._x3, this._y3), this._context.closePath();
					break;
				case 3: this.point(this._x3, this._y3), this.point(this._x4, this._y4), this.point(this._x5, this._y5);
			}
		},
		point: function(e, t) {
			switch (e = +e, t = +t, this._point) {
				case 0:
					this._point = 1, this._x3 = e, this._y3 = t;
					break;
				case 1:
					this._point = 2, this._context.moveTo(this._x4 = e, this._y4 = t);
					break;
				case 2:
					this._point = 3, this._x5 = e, this._y5 = t;
					break;
				default: Rx(this, e, t);
			}
			this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
		}
	}, (function e(t) {
		function n(e) {
			return new Bx(e, t);
		}
		return n.tension = function(t) {
			return e(+t);
		}, n;
	})(0), Vx.prototype = {
		areaStart: function() {
			this._line = 0;
		},
		areaEnd: function() {
			this._line = NaN;
		},
		lineStart: function() {
			this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._point = 0;
		},
		lineEnd: function() {
			(this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
		},
		point: function(e, t) {
			switch (e = +e, t = +t, this._point) {
				case 0:
					this._point = 1;
					break;
				case 1:
					this._point = 2;
					break;
				case 2:
					this._point = 3, this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
					break;
				case 3: this._point = 4;
				default: Rx(this, e, t);
			}
			this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
		}
	}, (function e(t) {
		function n(e) {
			return new Vx(e, t);
		}
		return n.tension = function(t) {
			return e(+t);
		}, n;
	})(0), Ux.prototype = {
		areaStart: function() {
			this._line = 0;
		},
		areaEnd: function() {
			this._line = NaN;
		},
		lineStart: function() {
			this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
		},
		lineEnd: function() {
			switch (this._point) {
				case 2:
					this._context.lineTo(this._x2, this._y2);
					break;
				case 3: this.point(this._x2, this._y2);
			}
			(this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
		},
		point: function(e, t) {
			if (e = +e, t = +t, this._point) {
				var n = this._x2 - e, r = this._y2 - t;
				this._l23_a = Math.sqrt(this._l23_2a = (n * n + r * r) ** +this._alpha);
			}
			switch (this._point) {
				case 0:
					this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
					break;
				case 1:
					this._point = 2;
					break;
				case 2: this._point = 3;
				default: Hx(this, e, t);
			}
			this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
		}
	}, (function e(t) {
		function n(e) {
			return t ? new Ux(e, t) : new zx(e, 0);
		}
		return n.alpha = function(t) {
			return e(+t);
		}, n;
	})(.5), Wx.prototype = {
		areaStart: Px,
		areaEnd: Px,
		lineStart: function() {
			this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
		},
		lineEnd: function() {
			switch (this._point) {
				case 1:
					this._context.moveTo(this._x3, this._y3), this._context.closePath();
					break;
				case 2:
					this._context.lineTo(this._x3, this._y3), this._context.closePath();
					break;
				case 3: this.point(this._x3, this._y3), this.point(this._x4, this._y4), this.point(this._x5, this._y5);
			}
		},
		point: function(e, t) {
			if (e = +e, t = +t, this._point) {
				var n = this._x2 - e, r = this._y2 - t;
				this._l23_a = Math.sqrt(this._l23_2a = (n * n + r * r) ** +this._alpha);
			}
			switch (this._point) {
				case 0:
					this._point = 1, this._x3 = e, this._y3 = t;
					break;
				case 1:
					this._point = 2, this._context.moveTo(this._x4 = e, this._y4 = t);
					break;
				case 2:
					this._point = 3, this._x5 = e, this._y5 = t;
					break;
				default: Hx(this, e, t);
			}
			this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
		}
	}, (function e(t) {
		function n(e) {
			return t ? new Wx(e, t) : new Bx(e, 0);
		}
		return n.alpha = function(t) {
			return e(+t);
		}, n;
	})(.5), Gx.prototype = {
		areaStart: function() {
			this._line = 0;
		},
		areaEnd: function() {
			this._line = NaN;
		},
		lineStart: function() {
			this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
		},
		lineEnd: function() {
			(this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
		},
		point: function(e, t) {
			if (e = +e, t = +t, this._point) {
				var n = this._x2 - e, r = this._y2 - t;
				this._l23_a = Math.sqrt(this._l23_2a = (n * n + r * r) ** +this._alpha);
			}
			switch (this._point) {
				case 0:
					this._point = 1;
					break;
				case 1:
					this._point = 2;
					break;
				case 2:
					this._point = 3, this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
					break;
				case 3: this._point = 4;
				default: Hx(this, e, t);
			}
			this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
		}
	}, (function e(t) {
		function n(e) {
			return t ? new Gx(e, t) : new Vx(e, 0);
		}
		return n.alpha = function(t) {
			return e(+t);
		}, n;
	})(.5), Kx.prototype = {
		areaStart: Px,
		areaEnd: Px,
		lineStart: function() {
			this._point = 0;
		},
		lineEnd: function() {
			this._point && this._context.closePath();
		},
		point: function(e, t) {
			e = +e, t = +t, this._point ? this._context.lineTo(e, t) : (this._point = 1, this._context.moveTo(e, t));
		}
	}, Qx.prototype = {
		areaStart: function() {
			this._line = 0;
		},
		areaEnd: function() {
			this._line = NaN;
		},
		lineStart: function() {
			this._x0 = this._x1 = this._y0 = this._y1 = this._t0 = NaN, this._point = 0;
		},
		lineEnd: function() {
			switch (this._point) {
				case 2:
					this._context.lineTo(this._x1, this._y1);
					break;
				case 3: Zx(this, this._t0, Xx(this, this._t0));
			}
			(this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
		},
		point: function(e, t) {
			var n = NaN;
			if (e = +e, t = +t, e !== this._x1 || t !== this._y1) {
				switch (this._point) {
					case 0:
						this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
						break;
					case 1:
						this._point = 2;
						break;
					case 2:
						this._point = 3, Zx(this, Xx(this, n = Yx(this, e, t)), n);
						break;
					default: Zx(this, this._t0, n = Yx(this, e, t));
				}
				this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t, this._t0 = n;
			}
		}
	}, Object.create(Qx.prototype).point = function(e, t) {
		Qx.prototype.point.call(this, t, e);
	}, $x.prototype = {
		areaStart: function() {
			this._line = 0;
		},
		areaEnd: function() {
			this._line = NaN;
		},
		lineStart: function() {
			this._x = this._y = NaN, this._point = 0;
		},
		lineEnd: function() {
			0 < this._t && this._t < 1 && this._point === 2 && this._context.lineTo(this._x, this._y), (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line >= 0 && (this._t = 1 - this._t, this._line = 1 - this._line);
		},
		point: function(e, t) {
			switch (e = +e, t = +t, this._point) {
				case 0:
					this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
					break;
				case 1: this._point = 2;
				default: if (this._t <= 0) this._context.lineTo(this._x, t), this._context.lineTo(e, t);
				else {
					var n = this._x * (1 - this._t) + e * this._t;
					this._context.lineTo(n, this._y), this._context.lineTo(n, t);
				}
			}
			this._x = e, this._y = t;
		}
	};
}));
// node_modules/layerchart/dist/utils/geo.js
function k5(e, t, n) {
	let r = n === void 0 ? Z8() : n, i = X3(e, A5(t(r))), a = (e) => (i(e), n === void 0 ? r + "" : void 0);
	return Object.setPrototypeOf(a, i), a;
}
function A5(e) {
	return {
		beginPath() {},
		moveTo(t, n) {
			e.lineStart(), e.point(t, n);
		},
		arc(e, t, n, r, i, a) {},
		lineTo(t, n) {
			e.point(t, n);
		},
		closePath() {
			e.lineEnd();
		}
	};
}
var j5 = t((() => {
	s8(), rx();
}));
// node_modules/layerchart/dist/components/geo/GeoPath/GeoPath.base.svelte
function M5(e, t) {
	k(t, !0);
	let n = J(t, "curve", 3, qx), r = /* @__PURE__ */ K(t, N5), i = x1(), a = O1(), o = /* @__PURE__ */ M(() => t.geoTransform && a.projection ? Z3(t.geoTransform(a.projection)) : a.projection), s = /* @__PURE__ */ M(() => {
		if (t.geojson, F(o)) return n() === qx ? X3(F(o)) : k5(F(o), n());
	}), c = /* @__PURE__ */ M(() => t.geojson ? F(s)?.(t.geojson) ?? "" : "");
	function l(e) {
		t.onclick?.(e, F(s));
	}
	function u(e) {
		t.onpointerenter?.(e), t.tooltip && i?.tooltip.show(e, t.geojson);
	}
	function d(e) {
		t.onpointermove?.(e), t.tooltip && i.tooltip.show(e, t.geojson);
	}
	function f(e) {
		t.onpointerleave?.(e), t.tooltip && i.tooltip.hide();
	}
	var p = B(), m = I(p), h = (e) => {
		var n = B();
		H(I(n), () => t.children, () => ({ geoPath: F(s) })), V(e, n);
	}, g = (e) => {
		var n = B(), i = I(n);
		{
			let e = /* @__PURE__ */ M(() => W("lc-geo-path", t.class));
			G(i, () => t.Path, (n, i) => {
				i(n, q({ get pathData() {
					return F(c);
				} }, () => r, () => t.onclick && { onclick: l }, () => (t.tooltip || t.onpointerenter) && { onpointerenter: u }, () => (t.tooltip || t.onpointermove) && { onpointermove: d }, () => (t.tooltip || t.onpointerleave) && { onpointerleave: f }, {
					get class() {
						return F(e);
					},
					get pathRef() {
						return t.ref;
					}
				}));
			});
		}
		V(e, n);
	};
	U(m, (e) => {
		t.children ? e(h) : e(g, -1);
	}), V(e, p), A();
}
var N5, P5 = t((() => {
	R(), z(), Y(), s8(), O5(), bs(), j5(), D1(), N1(), N5 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"Path",
		"geoTransform",
		"geojson",
		"tooltip",
		"curve",
		"onclick",
		"onpointerenter",
		"onpointermove",
		"onpointerleave",
		"class",
		"ref",
		"children"
	]);
}));
// node_modules/layerchart/dist/components/Marker.svelte
function F5(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "id", 19, () => dv("marker-", n)), i = J(t, "size", 3, 10), a = J(t, "markerWidth", 19, i), o = J(t, "markerHeight", 19, i), s = J(t, "markerUnits", 3, "userSpaceOnUse"), c = J(t, "orient", 3, "auto-start-reverse"), l = J(t, "refX", 19, () => ["arrow", "triangle"].includes(t.type ?? "") ? 9 : 5), u = J(t, "refY", 3, 5), d = J(t, "viewBox", 3, "0 0 10 10"), f = /* @__PURE__ */ K(t, I5);
	var p = H5(), m = na(p);
	Ac(m, (e) => ({
		id: r(),
		markerWidth: a(),
		markerHeight: o(),
		markerUnits: s(),
		orient: c(),
		refX: l(),
		refY: u(),
		viewBox: d(),
		"data-type": t.type,
		...f,
		class: e
	}), [() => W("lc-marker", t.class)], void 0, void 0, "svelte-1e1prg5");
	var h = na(m), g = (e) => {
		var n = B();
		H(I(n), () => t.children), V(e, n);
	}, _ = (e) => {
		V(e, L5());
	}, v = (e) => {
		V(e, R5());
	}, y = (e) => {
		var t = z5();
		Oc(t, "cx", 5), Oc(t, "cy", 5), Oc(t, "r", 5), V(e, t);
	}, b = (e) => {
		V(e, B5());
	}, x = (e) => {
		var t = V5();
		Oc(t, "x", 0), Oc(t, "y", 0), Oc(t, "width", 10), Oc(t, "height", 10), V(e, t);
	};
	U(h, (e) => {
		t.children ? e(g) : t.type === "triangle" ? e(_, 1) : t.type === "arrow" ? e(v, 2) : t.type === "circle" || t.type === "circle-stroke" || t.type === "dot" ? e(y, 3) : t.type === "line" ? e(b, 4) : (t.type === "square" || t.type === "square-stroke") && e(x, 5);
	}), ve(m), ve(p), V(e, p), A();
}
var I5, L5, R5, z5, B5, V5, H5, U5 = t((() => {
	R(), z(), Y(), bs(), I5 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"type",
		"id",
		"size",
		"markerWidth",
		"markerHeight",
		"markerUnits",
		"orient",
		"refX",
		"refY",
		"viewBox",
		"class",
		"children"
	]), L5 = /* @__PURE__ */ Do("<path d=\"M 0 0 L 10 5 L 0 10 z\" class=\"lc-marker-triangle\"></path>"), R5 = /* @__PURE__ */ Do("<polyline points=\"0 0, 10 5, 0 10\" class=\"lc-marker-arrow\"></polyline>"), z5 = /* @__PURE__ */ Do("<circle class=\"lc-marker-circle\"></circle>"), B5 = /* @__PURE__ */ Do("<polyline points=\"5 0, 5 10\" class=\"lc-marker-line\"></polyline>"), V5 = /* @__PURE__ */ Do("<rect class=\"lc-marker-square\"></rect>"), H5 = /* @__PURE__ */ Do("<defs><marker><!></marker></defs>");
}));
// node_modules/layerchart/dist/components/MarkerWrapper.svelte
function W5(e, t) {
	var n = B(), r = I(n), i = (e) => {
		var n = B();
		H(I(n), () => t.marker, () => ({ id: t.id })), V(e, n);
	}, a = (e) => {
		{
			let n = /* @__PURE__ */ M(() => typeof t.marker == "string" ? t.marker : void 0);
			F5(e, q({
				get id() {
					return t.id;
				},
				get type() {
					return F(n);
				}
			}, () => typeof t.marker == "object" ? t.marker : null));
		}
	};
	U(r, (e) => {
		typeof t.marker == "function" ? e(i) : t.marker && e(a, 1);
	}), V(e, n);
}
var G5 = t((() => {
	R(), z(), U5(), Y();
}));
// node_modules/d3-interpolate-path/build/d3-interpolate-path.mjs
function K5(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function q5(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? K5(Object(n), !0).forEach(function(t) {
			Y5(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : K5(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function J5(e) {
	"@babel/helpers - typeof";
	return J5 = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, J5(e);
}
function Y5(e, t, n) {
	return t in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function X5() {
	return X5 = Object.assign || function(e) {
		for (var t = 1; t < arguments.length; t++) {
			var n = arguments[t];
			for (var r in n) Object.prototype.hasOwnProperty.call(n, r) && (e[r] = n[r]);
		}
		return e;
	}, X5.apply(this, arguments);
}
function Z5(e, t) {
	if (e) {
		if (typeof e == "string") return Q5(e, t);
		var n = Object.prototype.toString.call(e).slice(8, -1);
		if (n === "Object" && e.constructor && (n = e.constructor.name), n === "Map" || n === "Set") return Array.from(e);
		if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return Q5(e, t);
	}
}
function Q5(e, t) {
	(t == null || t > e.length) && (t = e.length);
	for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
	return r;
}
function $5(e, t) {
	var n = typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
	if (!n) {
		if (Array.isArray(e) || (n = Z5(e)) || t && e && typeof e.length == "number") {
			n && (e = n);
			var r = 0, i = function() {};
			return {
				s: i,
				n: function() {
					return r >= e.length ? { done: !0 } : {
						done: !1,
						value: e[r++]
					};
				},
				e: function(e) {
					throw e;
				},
				f: i
			};
		}
		throw TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
	}
	var a = !0, o = !1, s;
	return {
		s: function() {
			n = n.call(e);
		},
		n: function() {
			var e = n.next();
			return a = e.done, e;
		},
		e: function(e) {
			o = !0, s = e;
		},
		f: function() {
			try {
				!a && n.return != null && n.return();
			} finally {
				if (o) throw s;
			}
		}
	};
}
function e7(e, t) {
	var n = [], r = [];
	function i(e, t) {
		if (e.length === 1) n.push(e[0]), r.push(e[0]);
		else {
			for (var a = Array(e.length - 1), o = 0; o < a.length; o++) o === 0 && n.push(e[0]), o === a.length - 1 && r.push(e[o + 1]), a[o] = [(1 - t) * e[o][0] + t * e[o + 1][0], (1 - t) * e[o][1] + t * e[o + 1][1]];
			i(a, t);
		}
	}
	return e.length && i(e, t), {
		left: n,
		right: r.reverse()
	};
}
function t7(e) {
	var t = {};
	return e.length === 4 && (t.x2 = e[2][0], t.y2 = e[2][1]), e.length >= 3 && (t.x1 = e[1][0], t.y1 = e[1][1]), t.x = e[e.length - 1][0], t.y = e[e.length - 1][1], t.type = e.length === 4 ? "C" : e.length === 3 ? "Q" : "L", t;
}
function n7(e, t) {
	t ||= 2;
	for (var n = [], r = e, i = 1 / t, a = 0; a < t - 1; a++) {
		var o = i / (1 - i * a), s = e7(r, o);
		n.push(s.left), r = s.right;
	}
	return n.push(r), n;
}
function r7(e, t, n) {
	var r = [[e.x, e.y]];
	return t.x1 != null && r.push([t.x1, t.y1]), t.x2 != null && r.push([t.x2, t.y2]), r.push([t.x, t.y]), n7(r, n).map(t7);
}
function i7(e, t) {
	for (var n = Array(e), r = 0; r < e; r++) n[r] = t;
	return n;
}
function a7(e) {
	return `${e.type}${p7[e.type].map(function(t) {
		return e[t];
	}).join(",")}`;
}
function o7(e, t) {
	var n = {
		x1: "x",
		y1: "y",
		x2: "x",
		y2: "y"
	}, r = [
		"xAxisRotation",
		"largeArcFlag",
		"sweepFlag"
	];
	if (e.type !== t.type && t.type.toUpperCase() !== "M") {
		var i = {};
		Object.keys(t).forEach(function(a) {
			var o = t[a], s = e[a];
			s === void 0 && (r.includes(a) ? s = o : (s === void 0 && n[a] && (s = e[n[a]]), s === void 0 && (s = 0))), i[a] = s;
		}), i.type = t.type, e = i;
	}
	return e;
}
function s7(e, t, n) {
	var r = [];
	if (t.type === "L" || t.type === "Q" || t.type === "C") r = r.concat(r7(e, t, n));
	else {
		var i = X5({}, e);
		i.type === "M" && (i.type = "L"), r = r.concat(i7(n - 1).map(function() {
			return i;
		})), r.push(t);
	}
	return r;
}
function c7(e, t, n) {
	var r = e.length - 1, i = t.length - 1, a = r / i, o = i7(i).reduce(function(t, r, i) {
		var o = Math.floor(a * i);
		if (n && o < e.length - 1 && n(e[o], e[o + 1])) {
			var s = a * i % 1 < .5;
			t[o] && (s ? o > 0 ? --o : o < e.length - 1 && (o += 1) : o < e.length - 1 ? o += 1 : o > 0 && --o);
		}
		return t[o] = (t[o] || 0) + 1, t;
	}, []).reduce(function(t, n, r) {
		if (r === e.length - 1) {
			var i = i7(n, X5({}, e[e.length - 1]));
			return i[0].type === "M" && i.forEach(function(e) {
				e.type = "L";
			}), t.concat(i);
		}
		return t.concat(s7(e[r], e[r + 1], n));
	}, []);
	return o.unshift(e[0]), o;
}
function l7(e) {
	for (var t = (e || "").match(f7) || [], n = [], r, i, a = 0; a < t.length; ++a) if (r = p7[t[a]], r) {
		i = { type: t[a] };
		for (var o = 0; o < r.length; ++o) i[r[o]] = +t[a + o + 1];
		a += r.length, n.push(i);
	}
	return n;
}
function u7(e, t, n) {
	var r = e == null ? [] : e.slice(), i = t == null ? [] : t.slice(), a = J5(n) === "object" ? n : {
		excludeSegment: n,
		snapEndsToInput: !0
	}, o = a.excludeSegment, s = a.snapEndsToInput;
	if (!r.length && !i.length) return function() {
		return [];
	};
	var c = (r.length === 0 || r[r.length - 1].type === "Z") && (i.length === 0 || i[i.length - 1].type === "Z");
	r.length > 0 && r[r.length - 1].type === "Z" && r.pop(), i.length > 0 && i[i.length - 1].type === "Z" && i.pop(), r.length ? i.length || i.push(r[0]) : r.push(i[0]), Math.abs(i.length - r.length) !== 0 && (i.length > r.length ? r = c7(r, i, o) : i.length < r.length && (i = c7(i, r, o))), r = r.map(function(e, t) {
		return o7(e, i[t]);
	});
	var l = r.map(function(e) {
		return q5({}, e);
	});
	return c && (l.push({ type: "Z" }), r.push({ type: "Z" })), function(e) {
		if (e === 1 && s) return t ?? [];
		if (e === 0) return r;
		for (var n = 0; n < l.length; ++n) {
			var a = r[n], o = i[n], c = l[n], u = $5(p7[c.type]), d;
			try {
				for (u.s(); !(d = u.n()).done;) {
					var f = d.value;
					c[f] = (1 - e) * a[f] + e * o[f], (f === "largeArcFlag" || f === "sweepFlag") && (c[f] = Math.round(c[f]));
				}
			} catch (e) {
				u.e(e);
			} finally {
				u.f();
			}
		}
		return l;
	};
}
function d7(e, t, n) {
	var r = l7(e), i = l7(t), a = J5(n) === "object" ? n : {
		excludeSegment: n,
		snapEndsToInput: !0
	}, o = a.excludeSegment, s = a.snapEndsToInput;
	if (!r.length && !i.length) return function() {
		return "";
	};
	var c = u7(r, i, {
		excludeSegment: o,
		snapEndsToInput: s
	});
	return function(e) {
		if (e === 1 && s) return t ?? "";
		var n = c(e), r = "", i = $5(n), a;
		try {
			for (i.s(); !(a = i.n()).done;) {
				var o = a.value;
				r += a7(o);
			}
		} catch (e) {
			i.e(e);
		} finally {
			i.f();
		}
		return r;
	};
}
var f7, p7, m7 = t((() => {
	f7 = /[MLCSTQAHVZmlcstqahv]|-?[\d.e+-]+/g, p7 = {
		M: ["x", "y"],
		L: ["x", "y"],
		H: ["x"],
		V: ["y"],
		C: [
			"x1",
			"y1",
			"x2",
			"y2",
			"x",
			"y"
		],
		S: [
			"x2",
			"y2",
			"x",
			"y"
		],
		Q: [
			"x1",
			"y1",
			"x",
			"y"
		],
		T: ["x", "y"],
		A: [
			"rx",
			"ry",
			"xAxisRotation",
			"largeArcFlag",
			"sweepFlag",
			"x",
			"y"
		],
		Z: []
	}, Object.keys(p7).forEach(function(e) {
		p7[e.toLowerCase()] = p7[e];
	});
}));
// node_modules/layerchart/dist/components/Path/Path.shared.svelte.js
function h7(e) {
	return typeof e == "function" ? e() : e;
}
var g7, _7, v7 = t((() => {
	Y(), m7(), y0(), Y_(), D1(), m0(), g7 = class {
		#e;
		chartCtx = x1();
		#t;
		get tweenedPathData() {
			return this.#t.current;
		}
		#n = /* @__PURE__ */ N(Gi(Symbol()));
		get drawKey() {
			return F(this.#n);
		}
		set drawKey(e) {
			P(this.#n, e, !0);
		}
		constructor(e, t = () => ({})) {
			this.#e = () => h7(e());
			let n = W_(t().motion), r = n ? {
				type: n.type,
				options: {
					interpolate: d7,
					...n.options
				}
			} : void 0, i = (() => {
				if (!r) return "";
				let t = h7(e());
				return t && this.chartCtx.geoState?.projection ? t : t ? v0(t, Math.min(this.chartCtx.yScale(0) ?? this.chartCtx.yRange[0], this.chartCtx.yRange[0])) : "";
			})();
			this.#t = z_(i, this.#e, r), lr(() => {
				t().draw && (this.#e(), this.drawKey = Symbol());
			});
		}
	}, _7 = class {
		#e = x1();
		#t = l0();
		#n;
		#r;
		#i;
		#a = /* @__PURE__ */ M(() => {
			let { z: e, fill: t } = this.#n();
			if (e == null) return null;
			let n = this.#t(), r = this.#e.isometricLift;
			return !n || !r || r.x === 0 && r.y === 0 ? null : this.#e.isometric.extrudePath(this.#r(), this.#i.current, r, n, t !== "none");
		});
		get raised() {
			return F(this.#a);
		}
		set raised(e) {
			P(this.#a, e);
		}
		constructor(e, t, n) {
			this.#r = e, this.#n = t;
			let r = () => {
				let e = this.#n().z;
				return Array.isArray(e) ? e : [0, e ?? 0];
			};
			this.#i = z_(r(), r, n === void 0 ? void 0 : G_(n));
		}
		transform(e) {
			let t = this.raised?.shift;
			return t ? `translate(${t.x},${t.y})${e ? ` ${e}` : ""}` : e;
		}
	};
}));
// node_modules/layerchart/dist/components/Path/Path.svg.svelte
function y7(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "pathRef", 15), i = /* @__PURE__ */ K(t, b7), a = new g7(() => t.pathData, () => ({
		draw: t.draw,
		motion: t.motion
	})), o = /* @__PURE__ */ M(() => t.markerStart ?? t.marker), s = /* @__PURE__ */ M(() => t.markerMid ?? t.marker), c = /* @__PURE__ */ M(() => t.markerEnd ?? t.marker), l = /* @__PURE__ */ M(() => F(o) ? dv("marker-start", n) : ""), u = /* @__PURE__ */ M(() => F(s) ? dv("marker-mid", n) : ""), d = /* @__PURE__ */ M(() => F(c) ? dv("marker-end", n) : ""), f = /* @__PURE__ */ M(() => t.draw ? $1 : () => ({})), p = /* @__PURE__ */ N(void 0), m = /* @__PURE__ */ N(void 0), h = /* @__PURE__ */ M(() => W("lc-path", t.class)), g = /* @__PURE__ */ M(() => typeof t.draw == "object" && t.draw.duration !== void 0 && typeof t.draw.duration != "function" ? t.draw.duration : 800), _ = t.draw && t.endContent ? B_(void 0, {
		type: "tween",
		duration: () => F(g),
		easing: typeof t.draw == "object" && t.draw.easing ? t.draw.easing : M_,
		interpolate() {
			return (e) => {
				let t = r()?.getTotalLength() ?? 0;
				return r()?.getPointAtLength(t * e);
			};
		}
	}) : null, v = /* @__PURE__ */ M(() => _ ? _.current : F(m));
	(t.startContent || t.endContent) && lr(() => {
		a.tweenedPathData, r() && Si().then(() => {
			if (!r()) return;
			let e = r().getTotalLength();
			e && (P(p, r().getPointAtLength(0), !0), _ ? _.target = r().getPointAtLength(e) : P(m, r().getPointAtLength(e), !0));
		});
	});
	var y = B();
	gs(I(y), () => a.drawKey, (e) => {
		var n = x7(), m = I(n);
		Ac(m, () => ({
			...i,
			d: a.tweenedPathData,
			fill: t.fill,
			"fill-opacity": t.fillOpacity,
			stroke: t.stroke,
			"stroke-opacity": t.strokeOpacity,
			"stroke-width": t.strokeWidth,
			opacity: t.opacity,
			class: F(h),
			"marker-start": F(l) ? `url(#${F(l)})` : void 0,
			"marker-mid": F(u) ? `url(#${F(u)})` : void 0,
			"marker-end": F(d) ? `url(#${F(d)})` : void 0
		})), nl(m, (e) => r(e), () => r());
		var g = L(m), _ = (e) => {
			W5(e, {
				get id() {
					return F(l);
				},
				get marker() {
					return F(o);
				}
			});
		};
		U(g, (e) => {
			F(o) && e(_);
		});
		var y = L(g), b = (e) => {
			W5(e, {
				get id() {
					return F(u);
				},
				get marker() {
					return F(s);
				}
			});
		};
		U(y, (e) => {
			F(s) && e(b);
		});
		var x = L(y), S = (e) => {
			W5(e, {
				get id() {
					return F(d);
				},
				get marker() {
					return F(c);
				}
			});
		};
		U(x, (e) => {
			F(c) && e(S);
		});
		var C = L(x), w = (e) => {
			W0(e, {
				get x() {
					return F(p).x;
				},
				get y() {
					return F(p).y;
				},
				class: "lc-path-g-start",
				children: (e, n) => {
					var r = B(), i = I(r);
					{
						let e = /* @__PURE__ */ M(() => ({
							point: F(p),
							value: {
								x: a.chartCtx.xScale?.invert?.(F(p).x),
								y: a.chartCtx.yScale?.invert?.(F(p).y)
							}
						}));
						H(i, () => t.startContent, () => F(e));
					}
					V(e, r);
				},
				$$slots: { default: !0 }
			});
		};
		U(C, (e) => {
			t.startContent && F(p) && e(w);
		});
		var T = L(C), ee = (e) => {
			W0(e, {
				get x() {
					return F(v).x;
				},
				get y() {
					return F(v).y;
				},
				class: "lc-path-g-end",
				children: (e, n) => {
					var r = B(), i = I(r);
					{
						let e = /* @__PURE__ */ M(() => ({
							point: F(v),
							value: {
								x: a.chartCtx.xScale?.invert?.(F(v).x),
								y: a.chartCtx.yScale?.invert?.(F(v).y)
							}
						}));
						H(i, () => t.endContent, () => F(e));
					}
					V(e, r);
				},
				$$slots: { default: !0 }
			});
		};
		U(T, (e) => {
			t.endContent && F(v) && e(ee);
		}), nc(5, m, () => F(f), () => typeof t.draw == "object" ? t.draw : void 0), V(e, n);
	}), V(e, y), A();
}
var b7, x7, S7 = t((() => {
	R(), z(), Y(), es(), t0(), bs(), Y_(), K0(), G5(), v7(), b7 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"pathRef",
		"marker",
		"markerStart",
		"markerMid",
		"markerEnd",
		"startContent",
		"endContent",
		"draw",
		"motion",
		"z",
		"pathData",
		"class",
		"fill",
		"fillOpacity",
		"stroke",
		"strokeOpacity",
		"strokeWidth",
		"opacity"
	]), x7 = /* @__PURE__ */ Do("<path></path><!><!><!><!><!>", 1);
}));
// node_modules/layerchart/dist/components/geo/GeoPath/GeoPath.svg.svelte
function C7(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, w7), r = x1();
	{
		let i = /* @__PURE__ */ M(() => t.z != null && r.isometric?.PathExtruded || y7);
		M5(e, q({ get Path() {
			return F(i);
		} }, () => n));
	}
	A();
}
var w7, T7 = t((() => {
	R(), z(), Y(), D1(), P5(), S7(), w7 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/utils/canvas.js
function E7(e) {
	return !e || e === "none" || e === "transparent" || /rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*0\s*\)/.test(e);
}
function D7(e) {
	return typeof e == "string" ? e.includes("var(") || e.toLowerCase() === "currentcolor" : !1;
}
function O7(e) {
	if (!e) return {};
	let t = {}, n = e.split(";").filter((e) => e.trim());
	for (let e of n) {
		let n = e.indexOf(":");
		if (n === -1) continue;
		let r = e.slice(0, n).trim(), i = e.slice(n + 1).trim();
		if (!r || !i) continue;
		let a = r.replace(/-([a-z])/g, (e, t) => t.toUpperCase());
		t[a] = i;
	}
	return t;
}
function k7(e, { styles: t, classes: n } = {}) {
	if (typeof document > "u") {
		let e = { ...t };
		return e.fontSize ||= "10px", e.fontFamily ||= "sans-serif", e;
	}
	try {
		let r = document.getElementById(H7);
		return r || (r = document.createElementNS("http://www.w3.org/2000/svg", "svg"), r.setAttribute("id", H7), r.style.display = "none", e.after(r)), r = r, r.removeAttribute("style"), r.removeAttribute("class"), t && Object.assign(r.style, t), r.style.display = "none", n && r.setAttribute("class", W(n).split(" ").filter((e) => !e.startsWith("transition-")).join(" ")), U7.reduce((e, t) => (e[t] = window.getComputedStyle(r)[t], e), {});
	} catch (e) {
		return console.error("Unable to get computed styles", e), {};
	}
}
function A7(e, { styles: t, classes: n } = {}) {
	return JSON.stringify({
		canvasId: e.id,
		styles: t,
		classes: n
	});
}
function j7(e, t, n = {}, { applyText: r } = {}) {
	let i = O7(n.style), a = {
		...n.styles,
		...i
	}, o;
	if (typeof document > "u" || n.classes == null && !Object.values(a).some(D7)) o = a, typeof document > "u" && !o.stroke && !o.fill && (o = {
		...o,
		stroke: "black"
	});
	else {
		let { constantStyles: t, variableStyles: r } = Object.entries(a).reduce((e, [t, n]) => (D7(n) ? e.variableStyles[t] = n : (typeof n == "number" || typeof n == "string") && (e.constantStyles[t] = n), e), {
			constantStyles: {},
			variableStyles: {}
		});
		o = {
			...W7(e.canvas, {
				styles: r,
				classes: n.classes
			}),
			...t
		};
	}
	let s = o?.paintOrder === "stroke" ? ["stroke", "fill"] : ["fill", "stroke"];
	if (o?.opacity && (e.globalAlpha *= Number(o?.opacity)), r) {
		let t = o.fontSize || "10px", n = o.fontFamily || "sans-serif";
		e.font = `${o.fontWeight || ""} ${t} ${n}`.trim(), o.textAnchor === "middle" ? e.textAlign = "center" : o.textAnchor === "end" ? e.textAlign = "right" : o.textAnchor === "start" ? e.textAlign = "left" : o.textAlign && (e.textAlign = o.textAlign);
	}
	if (o.strokeDasharray && o.strokeDasharray !== "none") {
		let t = o.strokeDasharray.split(/[\s,]+/).filter((e) => e.length > 0).map((e) => Number(e.replace("px", "")));
		t.length > 0 && t.every((e) => !isNaN(e)) && e.setLineDash(t);
	}
	for (let r of s) if (r === "fill") {
		let r = n.styles?.fill && (typeof CanvasGradient < "u" && n.styles?.fill instanceof CanvasGradient || typeof CanvasPattern < "u" && n.styles?.fill instanceof CanvasPattern || !D7(n.styles?.fill)) ? n.styles.fill : o?.fill;
		if (r && !E7(r)) {
			let n = e.globalAlpha, i = Number(o?.fillOpacity);
			e.globalAlpha *= isNaN(i) ? 1 : i, e.fillStyle = r, t.fill(e), e.globalAlpha = n;
		}
	} else if (r === "stroke") {
		let r = n.styles?.stroke && (typeof CanvasGradient < "u" && n.styles?.stroke instanceof CanvasGradient || !D7(n.styles?.stroke)) ? n.styles?.stroke : o?.stroke;
		if (r && !["none"].includes(r)) {
			let n = e.globalAlpha, i = Number(o?.strokeOpacity);
			Number(o?.opacity), !isNaN(i) && i !== 1 && (e.globalAlpha *= i), e.lineWidth = typeof o?.strokeWidth == "string" ? Number(o?.strokeWidth?.replace("px", "")) : o?.strokeWidth ?? 1, e.strokeStyle = r, t.stroke(e), e.globalAlpha = n;
		}
	}
}
function M7(e, t, n = {}) {
	let r = new Path2D(t ?? "");
	j7(e, {
		fill: (e) => e.fill(r),
		stroke: (e) => e.stroke(r)
	}, n);
}
function N7(e, t, n, r = {}) {
	t && j7(e, {
		fill: (e) => e.fillText(t.toString(), n.x, n.y),
		stroke: (e) => e.strokeText(t.toString(), n.x, n.y)
	}, r, { applyText: !0 });
}
function P7(e, t, n = {}) {
	let { x: r, y: i, width: a, height: o, corners: s } = t, c = t.rx ?? 0, l = t.ry ?? c;
	if ((!s || s.every((e) => e === s[0])) && c === 0 && l === 0 && !s) {
		j7(e, {
			fill: (e) => e.fillRect(r, i, a, o),
			stroke: (e) => e.strokeRect(r, i, a, o)
		}, n);
		return;
	}
	if (typeof e.roundRect == "function") {
		e.beginPath(), e.roundRect(r, i, a, o, s ?? [c, l]), j7(e, {
			fill: (e) => e.fill(),
			stroke: (e) => e.stroke()
		}, n), e.closePath();
		return;
	}
	if (s) {
		M7(e, h0(r, i, a, o, s), n);
		return;
	}
	let u = Math.min(c, a / 2), d = Math.min(l, o / 2);
	M7(e, [
		`M${r + u},${i}`,
		`h${a - 2 * u}`,
		`a${u},${d} 0 0 1 ${u},${d}`,
		`v${o - 2 * d}`,
		`a${u},${d} 0 0 1 ${-u},${d}`,
		`h${2 * u - a}`,
		`a${u},${d} 0 0 1 ${-u},${-d}`,
		`v${2 * d - o}`,
		`a${u},${d} 0 0 1 ${u},${-d}`,
		"z"
	].join(" "), n);
}
function F7(e, t, n = {}) {
	e.beginPath(), e.arc(t.cx, t.cy, t.r, 0, 2 * Math.PI), j7(e, {
		fill: (e) => {
			e.fill();
		},
		stroke: (e) => {
			e.stroke();
		}
	}, n), e.closePath();
}
function I7(e, t, n) {
	let r = typeof window < "u" && window.devicePixelRatio || 1;
	return e.canvas.width = t * r, e.canvas.height = n * r, e.canvas.style.width = `${t}px`, e.canvas.style.height = `${n}px`, e.scale(r, r), {
		width: e.canvas.width,
		height: e.canvas.height
	};
}
function L7(e, t, n) {
	let r = (typeof window < "u" ? window.devicePixelRatio : null) ?? 1, [i, a, o, s] = e.getImageData(t * r, n * r, 1, 1).data;
	return {
		r: i,
		g: a,
		b: o,
		a: s
	};
}
function R7(e, t, n, r, i, a) {
	let o = e.createLinearGradient(t, n, r, i);
	for (let { offset: e, color: t } of a) o.addColorStop(e, t);
	return o;
}
function z7(e, t, n, r, i) {
	let a = document.createElement("canvas"), o = a.getContext("2d");
	e.canvas.after(a);
	let s = (typeof window < "u" ? window.devicePixelRatio : 1) || 1;
	a.width = Math.max(1, Math.round(t * s)), a.height = Math.max(1, Math.round(n * s)), o.scale(s, s), i && (o.fillStyle = i, o.fillRect(0, 0, t, n));
	for (let e of r) {
		if (o.save(), e.type === "circle") F7(o, {
			cx: e.cx,
			cy: e.cy,
			r: e.r
		}, { styles: {
			fill: e.fill,
			opacity: e.opacity
		} });
		else if (e.type === "line") M7(o, e.path, { styles: {
			stroke: e.stroke,
			strokeWidth: e.strokeWidth,
			opacity: e.opacity
		} });
		else if (e.type === "rect") {
			let t = typeof e.rx == "string" ? B7(e.rx, e.width) : e.rx, n = typeof e.ry == "string" ? B7(e.ry, e.height) : e.ry ?? t;
			P7(o, {
				x: e.x,
				y: e.y,
				width: e.width,
				height: e.height,
				rx: t,
				ry: n
			}, { styles: {
				fill: e.fill,
				opacity: e.opacity
			} });
		}
		o.restore();
	}
	let c = e.createPattern(a, "repeat");
	if (c) {
		let e = t / a.width, r = n / a.height;
		c.setTransform(new DOMMatrix([
			e,
			0,
			0,
			r,
			0,
			0
		]));
	}
	return e.canvas.parentElement?.removeChild(a), c;
}
function B7(e, t) {
	if (e.endsWith("%")) {
		let n = parseFloat(e);
		return Number.isFinite(n) ? t / 2 * (n / 100) : 0;
	}
	let n = parseFloat(e);
	return Number.isFinite(n) ? n : 0;
}
function V7(e, t, n = 1) {
	e.save(), e.globalAlpha *= n;
	for (let n of t) e.fillStyle = `rgba(0,0,0,${n.opacity})`, e.fill(new Path2D(n.d));
	e.restore();
}
var H7, U7, W7, G7, K7, q7 = t((() => {
	fy(), bs(), y0(), H7 = "__layerchart_canvas_styles_id", U7 = [
		"fill",
		"fillOpacity",
		"stroke",
		"strokeOpacity",
		"strokeWidth",
		"strokeDasharray",
		"opacity",
		"fontWeight",
		"fontSize",
		"fontFamily",
		"textAnchor",
		"textAlign",
		"paintOrder"
	], W7 = oy(k7, { cacheKey: ([e, t]) => A7(e, t) }), G7 = oy(R7, { cacheKey: (e) => JSON.stringify(e.slice(1)) }), K7 = oy(z7, { cacheKey: (e) => JSON.stringify(e.slice(1)) });
}));
// node_modules/layerchart/dist/utils/key.svelte.js
function J7(e) {
	let t = /* @__PURE__ */ M(e), n = /* @__PURE__ */ M(() => F(t) && typeof F(t) == "object" ? Du(F(t)) : F(t));
	return { get current() {
		return F(n);
	} };
}
var Y7 = t((() => {
	Y(), ju();
}));
// node_modules/layerchart/dist/components/Path/Path.canvas.svelte
function X7(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, Z7), r = new g7(() => t.pathData, () => n), i = new _7(() => r.tweenedPathData ?? "", () => n, t.motion);
	function a(e, n) {
		let a = i.raised;
		a && (a.sides && M7(e, a.sides, n ?? {
			styles: {
				fill: t.fill,
				fillOpacity: t.fillOpacity,
				opacity: t.opacity,
				stroke: "none"
			},
			classes: W("lc-path-side", t.class)
		}), n || V7(e, a.shades, typeof t.opacity == "number" ? t.opacity : 1), e.save(), e.translate(a.shift.x, a.shift.y)), M7(e, r.tweenedPathData ?? "", n ? vu({ styles: { strokeWidth: t.strokeWidth } }, n) : {
			styles: {
				fill: t.fill,
				fillOpacity: t.fillOpacity,
				stroke: t.stroke,
				strokeOpacity: t.strokeOpacity,
				strokeWidth: t.strokeWidth,
				opacity: t.opacity
			},
			classes: W("lc-path", t.class),
			style: t.style
		}), a && e.restore();
	}
	let o = J7(() => t.fill), s = J7(() => t.stroke);
	r.chartCtx.registerComponent({
		name: "Path",
		kind: "mark",
		canvasRender: {
			render: a,
			events: {
				get click() {
					return t.onclick;
				},
				get pointerenter() {
					return t.onpointerenter;
				},
				get pointermove() {
					return t.onpointermove;
				},
				get pointerleave() {
					return t.onpointerleave;
				},
				get pointerdown() {
					return t.onpointerdown;
				},
				get pointerover() {
					return t.onpointerover;
				},
				get pointerout() {
					return t.onpointerout;
				},
				get touchmove() {
					return t.ontouchmove;
				}
			},
			deps: () => [
				o.current,
				t.fillOpacity,
				s.current,
				t.strokeOpacity,
				t.strokeWidth,
				t.opacity,
				t.class,
				r.tweenedPathData,
				i.raised,
				t.style
			]
		}
	}), A();
}
var Z7, Q7 = t((() => {
	R(), z(), Y(), bs(), gm(), q7(), Y7(), v7(), Z7 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"pathData"
	]);
}));
// node_modules/layerchart/dist/components/geo/GeoPath/GeoPath.canvas.svelte
function $7(e, t) {
	let n = /* @__PURE__ */ K(t, e9);
	M5(e, q({ get Path() {
		return X7;
	} }, () => n));
}
var e9, t9 = t((() => {
	R(), z(), Y(), P5(), Q7(), e9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/geo/GeoPath/GeoPath.svelte
function n9(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, r9);
	var i = B(), a = I(i), o = (e) => {
		C7(e, q(() => r));
	}, s = (e) => {
		$7(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" && e(s, 1);
	}), V(e, i), A();
}
var r9, i9 = t((() => {
	R(), z(), Y(), R1(), T7(), t9(), r9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/utils/polygon.js
function a9(e, t) {
	let n = [], r = [];
	return X3(e, {
		beginPath() {},
		moveTo(e, t) {
			r = [[e, t]];
		},
		lineTo(e, t) {
			r.push([e, t]);
		},
		closePath() {
			r.length > 2 && n.push([r]), r = [];
		},
		arc() {}
	})(t), n;
}
function o9(e, t) {
	let n = 0;
	for (let e = 0, r = t.length; e < r; e++) {
		let [i, a] = t[e], [o, s] = t[(e + 1) % r];
		n += i * s - o * a;
	}
	let r = Math.sign(n), i = e;
	for (let e = 0, n = t.length; e < n && i.length; e++) {
		let [a, o] = t[e], [s, c] = t[(e + 1) % n];
		if (a === s && o === c) continue;
		let l = ([e, t]) => r * ((s - a) * (t - o) - (c - o) * (e - a)), u = i;
		i = [];
		for (let e = 0; e < u.length; e++) {
			let t = u[e], n = u[(e + u.length - 1) % u.length], r = l(t), a = l(n);
			if (a >= 0 != r >= 0) {
				let e = a / (a - r);
				i.push([n[0] + e * (t[0] - n[0]), n[1] + e * (t[1] - n[1])]);
			}
			r >= 0 && i.push(t);
		}
	}
	return i;
}
function s9(e) {
	let t = e.map(([e, t]) => [e, t]), n = zl(tu(e.length), (t) => `${e[t][0]},${e[t][1]}`);
	for (let r of n.values()) r.length !== 1 && r.forEach((n, i) => {
		let a = 2 * Math.PI * i / r.length;
		t[n] = [e[n][0] + Math.cos(a), e[n][1] + Math.sin(a)];
	});
	return t;
}
function c9(e) {
	return e.map((e) => `M${e.join("L")}Z`).join("");
}
var l9 = t((() => {
	du(), s8();
}));
// node_modules/layerchart/dist/components/Voronoi/Voronoi.shared.svelte.js
function u9(e, t, n) {
	let r = Array.from({ length: 48 }, (e, r) => {
		let i = r / 48 * 2 * Math.PI;
		return [t[0] + n * Math.cos(i), t[1] + n * Math.sin(i)];
	}), i = e;
	for (let e = 0; e < 48 && i.length; e++) {
		let [t, n] = r[e], [a, o] = r[(e + 1) % 48], s = ([e, r]) => (a - t) * (r - n) - (o - n) * (e - t) >= 0, c = (e, r) => {
			let [i, s] = e, [c, l] = r, u = (i - c) * (n - o) - (s - l) * (t - a), d = ((i - t) * (n - o) - (s - n) * (t - a)) / u;
			return [i + d * (c - i), s + d * (l - s)];
		}, l = i;
		i = [];
		for (let e = 0; e < l.length; e++) {
			let t = l[e], n = l[(e + l.length - 1) % l.length];
			s(t) ? (s(n) || i.push(c(n, t)), i.push(t)) : s(n) && i.push(c(n, t));
		}
	}
	return i;
}
var d9 = t((() => {
	Y();
}));
// node_modules/layerchart/dist/components/Voronoi/Voronoi.base.svelte
function f9(e, t) {
	k(t, !0);
	let n = J(t, "classes", 19, () => ({})), r = /* @__PURE__ */ K(t, p9), i = x1(), a = n0(), o = O1(), s = l0(), c = /* @__PURE__ */ M(() => !o.projection && s() ? i.layerMatrix() : null), l = /* @__PURE__ */ M(() => F(c) ? x0(F(c)) : null), u = /* @__PURE__ */ M(() => F(c) && i.config.z != null ? i.isometricLift : null), d = /* @__PURE__ */ M(() => t.clip == null || F(c) ? null : (Array.isArray(t.clip) ? [t.clip] : o.projection ? a9(o.projection, t.clip).map((e) => e[0]) : null)?.filter((e) => e.length > 2) ?? null), f = /* @__PURE__ */ M(() => t.x == null ? void 0 : X_(t.x)), p = /* @__PURE__ */ M(() => t.y == null ? void 0 : X_(t.y)), m = /* @__PURE__ */ M(() => (t.data ?? a?.().data ?? i.flatData).map((e) => {
		let t = F(f) ? o.projection ? F(f)(e) : i.xScale(F(f)(e)) : o.projection ? i.x(e) : i.xGet(e), n = F(p) ? o.projection ? F(p)(e) : i.yScale(F(p)(e)) : o.projection ? i.y(e) : i.yGet(e), r = Array.isArray(t) ? ql(t) : t, a = Array.isArray(n) ? ql(n) : n, s;
		if (i.radial) {
			let e = Ex(r, a);
			s = [e[0] + i.width / 2, e[1] + i.height / 2];
		} else s = [r, a];
		if (F(c)) {
			let t = F(u) ? i.heightOf(e)[1] : 0, n = b0(F(c), {
				x: s[0] + (F(u)?.x ?? 0) * t,
				y: s[1] + (F(u)?.y ?? 0) * t
			});
			s = [n.x, n.y];
		}
		if (o.projection && F(d)) {
			let e = o.projection(s);
			if (!e) return null;
			s = [e[0], e[1]];
		}
		return s.data = e, s;
	}).filter((e) => e != null)), h = /* @__PURE__ */ M(() => Math.max(i.width, 0)), g = /* @__PURE__ */ M(() => Math.max(i.height, 0)), _ = /* @__PURE__ */ M(() => t.r === 0 || t.r == null || t.r === 1e400), v = /* @__PURE__ */ M(() => {
		if (F(d)) {
			if (!F(d).length) return null;
			let [e, t] = Nl(F(d).flat(), (e) => e[0]), [n, r] = Nl(F(d).flat(), (e) => e[1]);
			return S4.from(s9(F(m))).voronoi([
				e - 1,
				n - 1,
				t + 1,
				r + 1
			]);
		}
		return o.projection ? null : S4.from(F(m)).voronoi(F(c) ? [
			0,
			0,
			i.box.width,
			i.box.height
		] : [
			0,
			0,
			F(h),
			F(g)
		]);
	}), y = /* @__PURE__ */ M(() => F(d) ? F(m).map((e, t) => {
		let n = F(v)?.cellPolygon(t);
		return n ? F(d).map((e) => o9(e, n)).filter((e) => e.length > 2 && Math.abs(G8(e)) > 1e-6) : [];
	}) : null);
	function b(e) {
		let n = F(v)?.cellPolygon(e);
		return !n || !F(l) ? n : (F(_) || (n = u9(n, F(m)[e], t.r)), n.length < 3 ? null : n.map(([e, t]) => {
			let n = b0(F(l), {
				x: e,
				y: t
			});
			return [n.x, n.y];
		}));
	}
	let x = /* @__PURE__ */ M(() => o.projection && !F(d) ? H8().polygons(F(m)) : null);
	function S(e, t, n, r) {
		let i = Zl(r, (e) => Math.abs(G8(e))) ?? null;
		return {
			data: e,
			index: t,
			point: n,
			polygon: i,
			polygons: r.map((e) => [e]),
			path: r.length ? c9(r) : null,
			centroid: i ? K8(i) : null,
			area: nu(r, (e) => Math.abs(G8(e)))
		};
	}
	let C = /* @__PURE__ */ M(() => {
		if (!t.children) return [];
		if (F(y)) return F(m).map((e, t) => S(e.data, t, [e[0], e[1]], F(y)[t]));
		if (o.projection && F(x)) {
			let e = X3(o.projection);
			return F(x).features.map((t, n) => {
				let r = o.projection?.(t.properties.sitecoordinates) ?? null, i = (t.geometry?.coordinates?.[0] ?? []).map((e) => o.projection?.(e)).filter((e) => e != null), a = i.length ? i : null, s = o.projection?.($4(t)) ?? null;
				return {
					data: t.properties.site?.data,
					index: n,
					point: r ?? [NaN, NaN],
					polygon: a,
					polygons: a ? [[a]] : [],
					path: e(t),
					centroid: s && Number.isFinite(s[0]) ? s : null,
					area: F4(t)
				};
			});
		}
		return F(v) ? F(m).map((e, t) => {
			let n = F(l) ? b(t) : F(v).cellPolygon(t), r = F(l) ? b0(F(l), {
				x: e[0],
				y: e[1]
			}) : null;
			return S(e.data, t, r ? [r.x, r.y] : [e[0], e[1]], n ? [n] : []);
		}) : [];
	});
	var w = B(), T = I(w);
	{
		let e = /* @__PURE__ */ M(() => W("lc-voronoi-g", n().root, t.class));
		G(T, () => t.Group, (i, a) => {
			a(i, q(() => r, {
				get class() {
					return F(e);
				},
				children: (e, r) => {
					var i = m9(), a = I(i), s = (e) => {
						var r = B();
						Fs(I(r), 17, () => F(m), ks, (e, r, i) => {
							let a = /* @__PURE__ */ M(() => F(y)[i]);
							var o = B(), s = I(o), c = (e) => {
								var i = B(), o = I(i);
								{
									let e = /* @__PURE__ */ M(() => t.r ?? 0);
									G(o, () => t.CircleClipPath, (i, o) => {
										o(i, {
											get cx() {
												return F(r)[0];
											},
											get cy() {
												return F(r)[1];
											},
											get r() {
												return F(e);
											},
											get disabled() {
												return F(_);
											},
											children: (e, i) => {
												var o = B(), s = I(o);
												{
													let e = /* @__PURE__ */ M(() => c9(F(a))), i = /* @__PURE__ */ M(() => ["lc-voronoi-path", n().path]);
													G(s, () => t.Path, (n, a) => {
														a(n, {
															get pathData() {
																return F(e);
															},
															get class() {
																return F(i);
															},
															onclick: (e) => t.onclick?.(e, {
																data: F(r).data,
																point: F(r)
															}),
															onpointerenter: (e) => t.onpointerenter?.(e, {
																data: F(r).data,
																point: F(r)
															}),
															onpointermove: (e) => t.onpointermove?.(e, {
																data: F(r).data,
																point: F(r)
															}),
															onpointerdown: (e) => t.onpointerdown?.(e, {
																data: F(r).data,
																point: F(r)
															}),
															ontouchmove: (e) => {
																e.preventDefault();
															}
														});
													});
												}
												V(e, o);
											},
											$$slots: { default: !0 }
										});
									});
								}
								V(e, i);
							};
							U(s, (e) => {
								F(a).length && e(c);
							}), V(e, o);
						}), V(e, r);
					}, c = (e) => {
						var r = B(), i = I(r), a = (e) => {
							var r = B();
							Fs(I(r), 17, () => F(x).features, ks, (e, r) => {
								let i = /* @__PURE__ */ M(() => t.r ? o.projection?.(F(r).properties.sitecoordinates) : null);
								var a = B(), s = I(a);
								{
									let e = /* @__PURE__ */ M(() => F(i)?.[0]), a = /* @__PURE__ */ M(() => F(i)?.[1]), o = /* @__PURE__ */ M(() => t.r ?? 0), c = /* @__PURE__ */ M(() => F(i) == null || F(_));
									G(s, () => t.CircleClipPath, (i, s) => {
										s(i, {
											get cx() {
												return F(e);
											},
											get cy() {
												return F(a);
											},
											get r() {
												return F(o);
											},
											get disabled() {
												return F(c);
											},
											children: (e, i) => {
												{
													let i = /* @__PURE__ */ M(() => ["lc-voronoi-geo-path", n().path]);
													n9(e, {
														get geojson() {
															return F(r);
														},
														get class() {
															return F(i);
														},
														onclick: (e) => t.onclick?.(e, {
															data: F(r).properties.site.data,
															feature: F(r)
														}),
														onpointerenter: (e) => t.onpointerenter?.(e, {
															data: F(r).properties.site.data,
															feature: F(r)
														}),
														onpointermove: (e) => t.onpointermove?.(e, {
															data: F(r).properties.site.data,
															feature: F(r)
														}),
														onpointerdown: (e) => t.onpointerdown?.(e, {
															data: F(r).properties.site.data,
															feature: F(r)
														}),
														ontouchmove: (e) => {
															e.preventDefault();
														}
													});
												}
											},
											$$slots: { default: !0 }
										});
									});
								}
								V(e, a);
							}), V(e, r);
						};
						U(i, (e) => {
							F(x) && e(a);
						}), V(e, r);
					}, u = (e) => {
						var r = B();
						Fs(I(r), 17, () => F(m), ks, (e, r, i) => {
							let a = /* @__PURE__ */ M(() => F(l) ? b(i) : null), o = /* @__PURE__ */ M(() => F(l) ? F(a) && `M${F(a).join("L")}Z` : F(v).renderCell(i));
							var s = B(), c = I(s), u = (e) => {
								var i = B(), a = I(i);
								{
									let e = /* @__PURE__ */ M(() => t.r ?? 0), i = /* @__PURE__ */ M(() => F(_) || !!F(l));
									G(a, () => t.CircleClipPath, (a, s) => {
										s(a, {
											get cx() {
												return F(r)[0];
											},
											get cy() {
												return F(r)[1];
											},
											get r() {
												return F(e);
											},
											get disabled() {
												return F(i);
											},
											children: (e, i) => {
												var a = B(), s = I(a);
												{
													let e = /* @__PURE__ */ M(() => ["lc-voronoi-path", n().path]);
													G(s, () => t.Path, (n, i) => {
														i(n, {
															get pathData() {
																return F(o);
															},
															get class() {
																return F(e);
															},
															onclick: (e) => t.onclick?.(e, {
																data: F(r).data,
																point: F(r)
															}),
															onpointerenter: (e) => t.onpointerenter?.(e, {
																data: F(r).data,
																point: F(r)
															}),
															onpointermove: (e) => t.onpointermove?.(e, {
																data: F(r).data,
																point: F(r)
															}),
															onpointerdown: (e) => t.onpointerdown?.(e, {
																data: F(r).data,
																point: F(r)
															}),
															ontouchmove: (e) => {
																e.preventDefault();
															}
														});
													});
												}
												V(e, a);
											},
											$$slots: { default: !0 }
										});
									});
								}
								V(e, i);
							};
							U(c, (e) => {
								F(o) && e(u);
							}), V(e, s);
						}), V(e, r);
					};
					U(a, (e) => {
						F(y) ? e(s) : o.projection ? e(c, 1) : F(v) && e(u, 2);
					}), H(L(a, 2), () => t.children ?? Ue, () => ({ cells: F(C) })), V(e, i);
				},
				$$slots: { default: !0 }
			}));
		});
	}
	V(e, w), A();
}
var p9, m9, h9 = t((() => {
	R(), z(), Y(), du(), C4(), s8(), W8(), O5(), bs(), i9(), D1(), c0(), N1(), m0(), r1(), k0(), l9(), d9(), p9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"Group",
		"Path",
		"CircleClipPath",
		"data",
		"x",
		"y",
		"r",
		"clip",
		"classes",
		"onclick",
		"onpointerenter",
		"onpointerdown",
		"onpointermove",
		"class",
		"children"
	]), m9 = /* @__PURE__ */ To("<!> <!>", 1);
}));
// node_modules/layerchart/dist/components/CircleClipPath/CircleClipPath.base.svelte
function g9(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "id", 19, () => dv("clipPath-", n)), i = J(t, "cx", 3, 0), a = J(t, "cy", 3, 0), o = J(t, "disabled", 3, !1), s = J(t, "invert", 3, !1), c = /* @__PURE__ */ M(() => `M${i() - t.r},${a()} a${t.r},${t.r} 0 1,0 ${2 * t.r},0 a${t.r},${t.r} 0 1,0 ${-2 * t.r},0 Z`);
	var l = B();
	G(I(l), () => t.ClipPath, (e, n) => {
		n(e, {
			get id() {
				return r();
			},
			get disabled() {
				return o();
			},
			get invert() {
				return s();
			},
			get children() {
				return t.children;
			},
			get path() {
				return F(c);
			}
		});
	}), V(e, l), A();
}
var _9 = t((() => {
	R(), z(), Y();
}));
// node_modules/layerchart/dist/components/CircleClipPath/CircleClipPath.svg.svelte
function v9(e, t) {
	let n = /* @__PURE__ */ K(t, y9);
	g9(e, q({ get ClipPath() {
		return hv;
	} }, () => n));
}
var y9, b9 = t((() => {
	R(), z(), Y(), _9(), xv(), y9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Voronoi/Voronoi.svg.svelte
function x9(e, t) {
	let n = /* @__PURE__ */ K(t, S9);
	f9(e, q({
		get Group() {
			return N0;
		},
		get Path() {
			return y7;
		},
		get CircleClipPath() {
			return v9;
		}
	}, () => n));
}
var S9, C9 = t((() => {
	R(), z(), Y(), h9(), I0(), S7(), b9(), S9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/CircleClipPath/CircleClipPath.canvas.svelte
function w9(e, t) {
	let n = /* @__PURE__ */ K(t, T9);
	g9(e, q({ get ClipPath() {
		return Ev;
	} }, () => n));
}
var T9, E9 = t((() => {
	R(), z(), Y(), _9(), Ov(), T9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Voronoi/Voronoi.canvas.svelte
function D9(e, t) {
	let n = /* @__PURE__ */ K(t, O9);
	f9(e, q({
		get Group() {
			return L0;
		},
		get Path() {
			return X7;
		},
		get CircleClipPath() {
			return w9;
		}
	}, () => n));
}
var O9, k9 = t((() => {
	R(), z(), Y(), h9(), z0(), Q7(), E9(), O9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), A9 = /* @__PURE__ */ n({ default: () => j9 });
function j9(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, M9);
	var i = B(), a = I(i), o = (e) => {
		x9(e, q(() => r));
	}, s = (e) => {
		D9(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" && e(s, 1);
	}), V(e, i), A();
}
var M9, N9 = t((() => {
	R(), z(), Y(), R1(), C9(), k9(), M9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/utils/arcText.svelte.js
function P9(e) {
	let t = e.match(/(^.+?)(L|Z)/);
	return !t || !t[1] ? e : t[1];
}
function F9(e) {
	return (e % 360 + 360) % 360;
}
function I9(e) {
	let t = /* @__PURE__ */ M(() => (e.innerRadius() + e.outerRadius()) / 2), n = /* @__PURE__ */ M(() => e.cornerRadius() <= 0 || F(t) <= 0 ? 0 : Math.min(e.cornerRadius(), F(t)) * .5 / F(t)), r = /* @__PURE__ */ M(() => e.invertCorner() ? e.startAngle() - F(n) : e.startAngle() + F(n)), i = /* @__PURE__ */ M(() => e.invertCorner() ? e.endAngle() + F(n) : e.endAngle() - F(n)), a = /* @__PURE__ */ M(() => P9(hx().outerRadius(F(t)).innerRadius(F(t) - .5).startAngle(F(r)).endAngle(F(i))() ?? ""));
	return { get current() {
		return F(a);
	} };
}
function L9(e) {
	let t = /* @__PURE__ */ M(() => e.cornerRadius() <= 0 || e.innerRadius() <= 0 ? 0 : e.cornerRadius() >= e.innerRadius() ? Math.PI / 4 : e.cornerRadius() * .5 / e.innerRadius()), n = /* @__PURE__ */ M(() => e.invertCorner() ? e.startAngle() - F(t) : e.startAngle() + F(t)), r = /* @__PURE__ */ M(() => e.invertCorner() ? e.endAngle() + F(t) : e.endAngle() - F(t)), i = /* @__PURE__ */ M(() => P9(hx().innerRadius(e.innerRadius()).outerRadius(e.innerRadius() + .5).startAngle(F(n)).endAngle(F(r))() ?? ""));
	return { get current() {
		return F(i);
	} };
}
function R9(e) {
	let t = /* @__PURE__ */ M(() => e.cornerRadius() <= 0 || e.outerRadius() <= 0 ? 0 : e.cornerRadius() * .5 / e.outerRadius()), n = /* @__PURE__ */ M(() => e.invertCorner() ? e.startAngle() - F(t) : e.startAngle() + F(t)), r = /* @__PURE__ */ M(() => e.invertCorner() ? e.endAngle() + F(t) : e.endAngle() - F(t)), i = /* @__PURE__ */ M(() => P9(hx().innerRadius(e.outerRadius() - .5).outerRadius(e.outerRadius()).startAngle(F(n)).endAngle(F(r))() ?? ""));
	return { get current() {
		return F(i);
	} };
}
function z9(e, t) {
	let n = t - Math.PI / 2;
	return [e * Math.cos(n), e * Math.sin(n)];
}
function B9(e, t = {}, n) {
	let r = /* @__PURE__ */ M(() => {
		let n = e.startAngle(), r = e.endAngle(), i = t.startOffset;
		if (i) try {
			let e = parseFloat(i.slice(0, -1)) / 100;
			if (!isNaN(e) && e >= 0 && e <= 1) return n + (r - n) * e;
			console.warn("Invalid percentage for startOffset:", i);
		} catch (e) {
			console.warn("Could not parse startOffset percentage:", i, e);
		}
		return n;
	}), i = /* @__PURE__ */ M(() => Uv(F(r))), a = /* @__PURE__ */ M(() => F9(F(i))), o = /* @__PURE__ */ M(() => Uv(e.startAngle())), s = /* @__PURE__ */ M(() => Uv(e.endAngle())), c = /* @__PURE__ */ M(() => F(o) < F(s)), l = /* @__PURE__ */ M(() => F(c) && (F(a) >= 270 || F(a) <= 90)), u = /* @__PURE__ */ M(() => !F(c) && (F(a) > 270 || F(a) <= 90)), d = /* @__PURE__ */ M(() => F(c) && F(a) < 270 && F(a) >= 90), f = /* @__PURE__ */ M(() => !F(c) && F(a) <= 270 && F(a) > 90), p = /* @__PURE__ */ M(() => F(u) || F(d)), m = {
		...e,
		startAngle: () => F(p) ? e.endAngle() : e.startAngle(),
		endAngle: () => F(p) ? e.startAngle() : e.endAngle(),
		invertCorner: () => F(d) || F(f)
	}, h = L9(m), g = I9(m), _ = R9(m), v = /* @__PURE__ */ M(() => F(d) || F(f) ? "auto" : F(l) || F(u) ? "hanging" : "auto"), y = /* @__PURE__ */ M(() => {
		if (F(d) || F(f)) return "hanging";
	}), b = /* @__PURE__ */ M(() => t.startOffset == null ? {
		startOffset: "50%",
		textAnchor: "middle"
	} : {
		startOffset: t.startOffset,
		textAnchor: "start"
	}), x = /* @__PURE__ */ M(() => {
		if (n !== "outer-radial") return {};
		let r = (e.startAngle() + e.endAngle()) / 2, i = t.radialOffset ?? t.outerPadding ?? 23, a = F9(Uv(r)), o = "middle", s = i, c = a > 45 && a < 135, l = a > 225 && a < 315, u = a <= 45 || a >= 315, d = a >= 135 && a <= 225, [f, p] = z9(e.outerRadius() + s, r);
		return u ? (o = "start", (a > 350 || a < 10) && (o = "start")) : d ? (o = "end", a > 170 && a < 190 && (o = "end")) : (c || l) && (o = "middle"), {
			x: f,
			y: p,
			textAnchor: o,
			dominantBaseline: "middle"
		};
	}), S = /* @__PURE__ */ M(() => {
		if (n === "inner") return {
			path: h.current,
			...F(b),
			dominantBaseline: F(v)
		};
		if (n === "outer") return {
			path: _.current,
			...F(b),
			dominantBaseline: F(y)
		};
		if (n === "middle") return {
			path: g.current,
			...F(b),
			dominantBaseline: "middle"
		};
		if (n === "centroid") {
			let t = e.centroid();
			return {
				x: t[0],
				y: t[1],
				textAnchor: "middle",
				verticalAnchor: "middle"
			};
		}
		return F(x);
	});
	return { get current() {
		return F(S);
	} };
}
var V9 = t((() => {
	Y(), O5();
}));
// node_modules/layerchart/dist/components/Arc/Arc.shared.svelte.js
function H9(e, t) {
	return e ? e > 1 ? e : e > 0 ? t * e : e < 0 ? t + e : e : t;
}
var U9, W9 = t((() => {
	Y(), O5(), c_(), du(), Y_(), D1(), V9(), U9 = class {
		#e = () => ({});
		#t = /* @__PURE__ */ M(() => this.#e());
		ctx = x1();
		#n = /* @__PURE__ */ N();
		get trackRef() {
			return F(this.#n);
		}
		set trackRef(e) {
			P(this.#n, e, !0);
		}
		#r;
		constructor(e) {
			this.#e = e;
			let t = e();
			this.#r = z_(t.initialValue ?? 0, () => F(this.#t).value ?? 0, t.motion);
		}
		get motionEndAngleValue() {
			return this.#r.current;
		}
		#i = /* @__PURE__ */ M(() => F(this.#t).range ?? [0, 360]);
		get range() {
			return F(this.#i);
		}
		set range(e) {
			P(this.#i, e);
		}
		#a = /* @__PURE__ */ M(() => F(this.#t).domain ?? [0, 100]);
		get domain() {
			return F(this.#a);
		}
		set domain(e) {
			P(this.#a, e);
		}
		#o = /* @__PURE__ */ M(() => F(this.#t).endAngle ?? Hv(this.ctx.config.xRange ? ql(this.ctx.config.xRange) : ql(this.range)));
		get endAngle() {
			return F(this.#o);
		}
		set endAngle(e) {
			P(this.#o, e);
		}
		#s = /* @__PURE__ */ M(() => Jg().domain(this.domain).range(this.range));
		get scale() {
			return F(this.#s);
		}
		set scale(e) {
			P(this.#s, e);
		}
		#c = /* @__PURE__ */ M(() => (Math.min(this.ctx.width, this.ctx.height) ?? 0) / 2);
		get chartRadius() {
			return F(this.#c);
		}
		set chartRadius(e) {
			P(this.#c, e);
		}
		#l = /* @__PURE__ */ M(() => H9(F(this.#t).outerRadius, this.chartRadius));
		get outerRadius() {
			return F(this.#l);
		}
		set outerRadius(e) {
			P(this.#l, e);
		}
		#u = /* @__PURE__ */ M(() => {
			let e = F(this.#t).trackOuterRadius;
			return e ? H9(e, this.chartRadius) : this.outerRadius;
		});
		get trackOuterRadius() {
			return F(this.#u);
		}
		set trackOuterRadius(e) {
			P(this.#u, e);
		}
		#d(e, t) {
			return e == null ? Math.min(...this.ctx.yRange) : e > 1 ? e : e > 0 ? t * e : e < 0 ? t + e : e;
		}
		#f = /* @__PURE__ */ M(() => this.#d(F(this.#t).innerRadius, this.outerRadius));
		get innerRadius() {
			return F(this.#f);
		}
		set innerRadius(e) {
			P(this.#f, e);
		}
		#p = /* @__PURE__ */ M(() => {
			let e = F(this.#t).trackInnerRadius;
			return e ? this.#d(e, this.trackOuterRadius) : this.innerRadius;
		});
		get trackInnerRadius() {
			return F(this.#p);
		}
		set trackInnerRadius(e) {
			P(this.#p, e);
		}
		#m = /* @__PURE__ */ M(() => F(this.#t).startAngle ?? Hv(this.range[0]));
		get startAngle() {
			return F(this.#m);
		}
		set startAngle(e) {
			P(this.#m, e);
		}
		#h = /* @__PURE__ */ M(() => F(this.#t).trackStartAngle ?? F(this.#t).startAngle ?? Hv(this.range[0]));
		get trackStartAngle() {
			return F(this.#h);
		}
		set trackStartAngle(e) {
			P(this.#h, e);
		}
		#g = /* @__PURE__ */ M(() => F(this.#t).trackEndAngle ?? F(this.#t).endAngle ?? Hv(this.range[1]));
		get trackEndAngle() {
			return F(this.#g);
		}
		set trackEndAngle(e) {
			P(this.#g, e);
		}
		#_ = /* @__PURE__ */ M(() => F(this.#t).trackCornerRadius ?? F(this.#t).cornerRadius ?? 0);
		get trackCornerRadius() {
			return F(this.#_);
		}
		set trackCornerRadius(e) {
			P(this.#_, e);
		}
		#v = /* @__PURE__ */ M(() => F(this.#t).trackPadAngle ?? F(this.#t).padAngle ?? 0);
		get trackPadAngle() {
			return F(this.#v);
		}
		set trackPadAngle(e) {
			P(this.#v, e);
		}
		#y = /* @__PURE__ */ M(() => F(this.#t).endAngle ?? Hv(this.scale(this.motionEndAngleValue)));
		get arcEndAngle() {
			return F(this.#y);
		}
		set arcEndAngle(e) {
			P(this.#y, e);
		}
		#b = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			return hx().innerRadius(this.innerRadius).outerRadius(this.outerRadius).startAngle(this.startAngle).endAngle(this.arcEndAngle).cornerRadius(e.cornerRadius ?? 0).padAngle(e.padAngle ?? 0);
		});
		get arc() {
			return F(this.#b);
		}
		set arc(e) {
			P(this.#b, e);
		}
		#x = /* @__PURE__ */ M(() => hx().innerRadius(this.trackInnerRadius).outerRadius(this.trackOuterRadius).startAngle(this.trackStartAngle).endAngle(this.trackEndAngle).cornerRadius(this.trackCornerRadius).padAngle(this.trackPadAngle));
		get trackArc() {
			return F(this.#x);
		}
		set trackArc(e) {
			P(this.#x, e);
		}
		#S = /* @__PURE__ */ M(() => ((this.startAngle ?? 0) + (this.endAngle ?? 0)) / 2);
		get angle() {
			return F(this.#S);
		}
		set angle(e) {
			P(this.#S, e);
		}
		#C = /* @__PURE__ */ M(() => Math.sin(this.angle) * (F(this.#t).offset ?? 0));
		get xOffset() {
			return F(this.#C);
		}
		set xOffset(e) {
			P(this.#C, e);
		}
		#w = /* @__PURE__ */ M(() => -Math.cos(this.angle) * (F(this.#t).offset ?? 0));
		get yOffset() {
			return F(this.#w);
		}
		set yOffset(e) {
			P(this.#w, e);
		}
		#T = /* @__PURE__ */ M(() => {
			let e = this.trackArc.centroid();
			return [e[0] + this.xOffset, e[1] + this.yOffset];
		});
		get trackArcCentroid() {
			return F(this.#T);
		}
		set trackArcCentroid(e) {
			P(this.#T, e);
		}
		#E = /* @__PURE__ */ M(() => this.trackRef ? this.trackRef.getBBox() : {});
		get boundingBox() {
			return F(this.#E);
		}
		set boundingBox(e) {
			P(this.#E, e);
		}
		getTrackTextProps = (e, t = {}) => B9({
			startAngle: () => this.trackStartAngle,
			endAngle: () => this.trackEndAngle,
			outerRadius: () => this.trackOuterRadius + (t.outerPadding ?? 0),
			innerRadius: () => this.trackInnerRadius - (t.innerPadding ?? 0),
			cornerRadius: () => this.trackCornerRadius,
			centroid: () => this.trackArcCentroid
		}, t, e).current;
		getArcTextProps = (e, t = {}) => B9({
			startAngle: () => this.startAngle,
			endAngle: () => this.arcEndAngle,
			outerRadius: () => this.outerRadius + (t.outerPadding ?? 0),
			innerRadius: () => this.innerRadius - (t.innerPadding ?? 0),
			cornerRadius: () => F(this.#t).cornerRadius ?? 0,
			centroid: () => this.trackArcCentroid
		}, t, e).current;
	};
}));
// node_modules/layerchart/dist/components/Arc/Arc.base.svelte
function G9(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = J(t, "trackRef", 15), i = J(t, "stroke", 3, "none"), a = J(t, "track", 3, !1), o = J(t, "onpointerenter", 3, () => {}), s = J(t, "onpointermove", 3, () => {}), c = J(t, "onpointerleave", 3, () => {}), l = J(t, "ontouchmove", 3, () => {}), u = /* @__PURE__ */ K(t, K9), d = new U9(() => ({
		motion: t.motion,
		value: t.value,
		initialValue: t.initialValue,
		domain: t.domain,
		range: t.range,
		startAngle: t.startAngle,
		endAngle: t.endAngle,
		innerRadius: t.innerRadius,
		outerRadius: t.outerRadius,
		cornerRadius: t.cornerRadius,
		padAngle: t.padAngle,
		trackStartAngle: t.trackStartAngle,
		trackEndAngle: t.trackEndAngle,
		trackInnerRadius: t.trackInnerRadius,
		trackOuterRadius: t.trackOuterRadius,
		trackCornerRadius: t.trackCornerRadius,
		trackPadAngle: t.trackPadAngle,
		offset: t.offset
	})), f = /* @__PURE__ */ N(void 0);
	dr(() => {
		n(F(f));
	}), dr(() => {
		r(d.trackRef);
	});
	let p = (e) => {
		o()?.(e), t.tooltip && d.ctx.tooltip.show(e, t.data);
	}, m = (e) => {
		s()?.(e), t.tooltip && d.ctx.tooltip.show(e, t.data);
	}, h = (e) => {
		c()?.(e), t.tooltip && d.ctx.tooltip.hide();
	};
	var g = q9(), _ = I(g), v = (e) => {
		var n = B(), r = I(n), i = () => d.trackRef, o = (e) => d.trackRef = e;
		{
			let e = /* @__PURE__ */ M(() => d.trackArc()), n = /* @__PURE__ */ M(() => sv(a(), "lc-arc-track"));
			G(r, () => t.Path, (t, r) => {
				r(t, q({
					get pathData() {
						return F(e);
					},
					stroke: "none",
					get pathRef() {
						return i();
					},
					set pathRef(e) {
						o(e);
					}
				}, () => F(n)));
			});
		}
		V(e, n);
	};
	U(_, (e) => {
		a() && e(v);
	});
	var y = L(_, 2);
	{
		let e = /* @__PURE__ */ M(() => d.arc()), n = /* @__PURE__ */ M(() => W("lc-arc-line", t.class));
		G(y, () => t.Path, (r, a) => {
			a(r, q({
				get pathData() {
					return F(e);
				},
				get transform() {
					return `translate(${d.xOffset ?? ""}, ${d.yOffset ?? ""})`;
				},
				get stroke() {
					return i();
				}
			}, () => u, {
				get class() {
					return F(n);
				},
				onpointerenter: p,
				onpointermove: m,
				onpointerleave: h,
				ontouchmove: (e) => {
					l()?.(e), t.tooltip && e.preventDefault();
				},
				get pathRef() {
					return F(f);
				},
				set pathRef(e) {
					P(f, e, !0);
				}
			}));
		});
	}
	H(L(y, 2), () => t.children ?? Ue, () => ({
		centroid: d.trackArcCentroid,
		boundingBox: d.boundingBox,
		value: d.motionEndAngleValue,
		startAngle: d.startAngle,
		endAngle: d.arcEndAngle,
		innerRadius: d.innerRadius,
		outerRadius: d.outerRadius,
		getTrackTextProps: d.getTrackTextProps,
		getArcTextProps: d.getArcTextProps
	})), V(e, g), A();
}
var K9, q9, J9 = t((() => {
	R(), z(), Y(), bs(), cv(), W9(), K9 = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.Path.ref.trackRef.stroke.motion.value.initialValue.domain.range.startAngle.endAngle.innerRadius.outerRadius.cornerRadius.padAngle.trackStartAngle.trackEndAngle.trackInnerRadius.trackOuterRadius.trackCornerRadius.trackPadAngle.offset.data.tooltip.track.onpointerenter.onpointermove.onpointerleave.ontouchmove.children.class".split(".")), q9 = /* @__PURE__ */ To("<!> <!> <!>", 1);
}));
// node_modules/layerchart/dist/components/Arc/Arc.svg.svelte
function Y9(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, X9), r = x1();
	{
		let i = /* @__PURE__ */ M(() => t.z != null && r.isometric?.PathExtruded || y7);
		G9(e, q({ get Path() {
			return F(i);
		} }, () => n));
	}
	A();
}
var X9, Z9 = t((() => {
	R(), z(), Y(), D1(), J9(), S7(), X9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Arc/Arc.canvas.svelte
function Q9(e, t) {
	let n = /* @__PURE__ */ K(t, $9);
	G9(e, q({ get Path() {
		return X7;
	} }, () => n));
}
var $9, eS = t((() => {
	R(), z(), Y(), J9(), Q7(), $9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), tS = /* @__PURE__ */ n({ default: () => nS });
function nS(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, rS);
	var i = B(), a = I(i), o = (e) => {
		Y9(e, q(() => r));
	}, s = (e) => {
		Q9(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" && e(s, 1);
	}), V(e, i), A();
}
var rS, iS = t((() => {
	R(), z(), Y(), R1(), Z9(), eS(), rS = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
R(), z(), Y(), es(), du(), gm(), bs(), D1(), N1(), g1(), s2(), k0(), r1();
var aS = /* @__PURE__ */ Do("<rect></rect>"), oS = /* @__PURE__ */ Do("<g class=\"lc-tooltip-rects-g\"></g>"), sS = /* @__PURE__ */ Do("<g class=\"lc-tooltip-quadtree-g\"></g>"), cS = /* @__PURE__ */ To("<div><div class=\"lc-tooltip-context-container svelte-mdxi5d\"><!> <!></div></div>");
function lS(e, t) {
	k(t, !0);
	let n = x1(), r = O1(), i = f2(), a = J(t, "ref", 15), o = J(t, "findTooltipData", 3, "closest"), s = J(t, "hideDelay", 3, 0), c = J(t, "locked", 3, !1), l = J(t, "touchEvents", 3, "pan-y"), u = J(t, "mode", 3, "manual"), d = J(t, "onclick", 3, () => {}), f = J(t, "radius", 3, 1e400), p = J(t, "raiseTarget", 3, !1), m = J(t, "state", 15), h = /* @__PURE__ */ N(void 0);
	dr(() => {
		a(F(h));
	});
	let g = new Yy(u(), ae, oe);
	m(g);
	let _ = u() === "band" || u() === "facet", v = /* @__PURE__ */ M(() => t.debug ?? i.debug), y, b = !1;
	lr(() => {
		!c() && b && (b = !1, oe());
	});
	function x(e, t) {
		if (u() === "manual" && n.series.isDefaultSeries && e.key === "default" && e.data == null && e.value != null && t != null) {
			let e = n.c?.(t);
			if (typeof e == "string" || typeof e == "number") return `${e}`;
		}
		return e.key;
	}
	function S() {
		return F(ge) ? (oe(), !1) : (y && clearTimeout(y), b = !1, !c());
	}
	function C(e) {
		return F(h) !== void 0 && (e.x < F(h).offsetLeft || e.x > F(h).offsetLeft + F(h).offsetWidth || e.y < F(h).offsetTop || e.y > F(h).offsetTop + F(h).offsetHeight);
	}
	function w(e) {
		return n.facet.enabled && e ? e.data : n.flatData;
	}
	function T(e) {
		let t = e.x - n.padding.left, r = e.y - n.padding.top, i = n.layerMatrix(), a = i ? x0(i) : null;
		if (a) {
			let e = b0(a, {
				x: t,
				y: r
			});
			t = Math.round(e.x * 1e6) / 1e6, r = Math.round(e.y * 1e6) / 1e6;
		}
		let o = n.facet.panelAt(t, r);
		return o ? {
			panel: o,
			x: t - o.x,
			y: r - o.y
		} : void 0;
	}
	function ee(e) {
		let t = e.x - n.padding.left, r = e.y - n.padding.top;
		n.transform.mode === "canvas" && (t = (t - n.transform.translate.x) / n.transform.scale, r = (r - n.transform.translate.y) / n.transform.scale);
		let i = pe({
			x: t,
			y: r
		}, f());
		({x: t, y: r} = i);
		let a, o = 1e400;
		for (let e of F(le).values()) {
			let n = e.find(t, r, i.r);
			if (n === void 0) continue;
			let s = Math.hypot(e.x()(n) - t, e.y()(n) - r);
			s < o && (a = n, o = s);
		}
		return a;
	}
	function E(e) {
		if (u() === "quadtree" && n.isometricMatrix && n.props.z != null) return ee(e);
		let t = T(e);
		if (!t) return;
		let { panel: r } = t, i = {
			flatData: w(r),
			x: n.x,
			y: n.y,
			xScale: n.xScale,
			yScale: n.yScale
		};
		switch (u()) {
			case "bisect-x": {
				let e;
				if (n.radial) {
					let { radians: r } = Wv(t.x - n.width / 2, t.y - n.height / 2);
					e = d1(n.xScale, r);
				} else e = d1(n.xScale, t.x);
				return t2(i, { x: e }, {
					mode: u(),
					findTooltipData: o()
				});
			}
			case "bisect-y": return t2(i, { y: d1(n.yScale, t.y) }, {
				mode: u(),
				findTooltipData: o()
			});
			case "bisect-band": return t2(i, {
				x: d1(n.xScale, t.x),
				y: d1(n.yScale, t.y)
			}, {
				mode: u(),
				findTooltipData: o()
			});
			case "quadtree-x":
			case "quadtree-y":
			case "quadtree": {
				let e = u() === "quadtree" ? n.isometricMatrix : null, i = e ? b0(e, {
					x: t.x + r.x,
					y: t.y + r.y
				}) : t, a = e ? {
					...i,
					r: f()
				} : pe(i, f());
				return F(le).get(r.key)?.find(a.x, a.y, a.r);
			}
			default: return;
		}
	}
	function D(e) {
		let t = u() === "quadtree" || u() === "voronoi", r = n.facet.enabled ? n.facet.panels.find((t) => t.has(e)) : void 0;
		return n.series.series.map((i) => {
			let a = i.data ? t ? e?.seriesKey == null ? i.data.includes(e) ? e : void 0 : i.key === e.seriesKey ? e : void 0 : e1(i.data, e, n.x, r?.has) : e, o = X_(i.value ?? (i.data ? n.props.y ?? n.props.x ?? b1(n.y) ?? b1(n.x) : i.key)), s = a ? o(a) : void 0, c = x(i, a), l = n.cScale?.(n.c(e)), u = n.props.cScale ? l ?? i.color : i.color ?? l;
			return {
				key: c,
				label: i.label ?? (c === "default" ? "value" : c),
				value: s,
				color: u,
				visible: c === i.key ? n.series.isVisible(i.key) : n.series.selectedKeys.isEmpty() || n.series.selectedKeys.isSelected(c),
				config: i
			};
		});
	}
	function O(e, t, r = {}) {
		if (t == null) {
			oe();
			return;
		}
		let i = D(t);
		g.x = e.x, g.y = e.y, g.data = t, g.source = r.source ?? n.id, g.suppressed = r.suppressed ?? !1, g.pointerType = r.pointerType ?? null, g.onChange?.(), g.series = n.isStacked ? [...i].reverse() : i;
	}
	function te(e) {
		return typeof e?.preventDefault == "function";
	}
	function ne(e, t) {
		let n = Gp(e, e.target.closest(".lc-root-container"));
		t == null && C(n) ? oe() : (t ??= E(n), t && p() && Jy(e.target), O(n, t, { pointerType: re(e) }));
	}
	function re(e) {
		return "pointerType" in e && e.pointerType ? e.pointerType : "touches" in e ? "touch" : "mouse";
	}
	function ie({ point: e, value: t, data: r, source: i, suppressed: a }) {
		let s = r ?? (t ? t2(n, t, {
			mode: u(),
			findTooltipData: o()
		}) : void 0);
		if (s == null && e) {
			if (C(e)) {
				oe();
				return;
			}
			s = E(e);
		}
		s == null ? oe() : O(e ?? a2(n, s), s, {
			source: i,
			suppressed: a
		});
	}
	function ae(e, t) {
		S() && (te(e) ? ne(e, t) : ie(e ?? {}));
	}
	function oe() {
		c() ? b = !0 : (g.isHoveringTooltipArea = !1, y = setTimeout(() => {
			c() ? b = !0 : !g.isHoveringTooltipArea && !g.isHoveringTooltipContent && (g.data = null, g.source = n.id, g.suppressed = !1, g.onChange?.());
		}, s()));
	}
	let se = /* @__PURE__ */ M(() => t.x == null ? void 0 : X_(t.x)), ce = /* @__PURE__ */ M(() => t.y == null ? void 0 : X_(t.y)), le = /* @__PURE__ */ N(Gi(/* @__PURE__ */ new Map())), ue = /* @__PURE__ */ N(null), de = null;
	function fe(e, t) {
		let [n, r] = t.domain(), i = (Number(e(r)) - Number(e(n))) / (Number(t(r)) - Number(t(n)));
		return Math.abs(i);
	}
	function pe(e, t) {
		let r = F(ue);
		if (!r || r.x === n.xScale && r.y === n.yScale) return {
			...e,
			r: t
		};
		let i = u() === "quadtree-y" ? e.x : Number(r.x(d1(n.xScale, e.x))), a = u() === "quadtree-x" ? e.y : Number(r.y(d1(n.yScale, e.y))), [o, s] = u() === "quadtree-y" ? [r.y, n.yScale] : [r.x, n.xScale], c = fe(o, s);
		return {
			x: i,
			y: a,
			r: t * (Number.isFinite(c) ? c : 1)
		};
	}
	lr(() => {
		if (![
			"quadtree",
			"quadtree-x",
			"quadtree-y"
		].includes(u())) {
			P(le, /* @__PURE__ */ new Map(), !0);
			return;
		}
		if (n.viewTransform && n.transform.dragging) return;
		let e = u(), t = F(se), i = F(ce), a = n.xScale, o = n.yScale, s = n.xGet, c = n.yGet, l = n.x, d = n.y, f = r.projection, p = e === "quadtree" ? n.isometricMatrix : null, m = p && n.props.z != null ? n.isometricLift : null, h = n.facet.panels.map((e) => [e, w(e)]), g = [
			e,
			t,
			i,
			l,
			d,
			f,
			p,
			m,
			...h.flat()
		], _ = (n) => {
			if (e === "quadtree-y") return 0;
			if (t) {
				let e = a(t(n));
				return typeof e == "number" ? e : 0;
			}
			if (f) {
				let e = l(n), t = d(n);
				return (f([e, t]) ?? [0, 0])[0];
			}
			let r = s(n);
			return Array.isArray(r) ? ql(r) : r;
		}, v = (t) => {
			if (e === "quadtree-x") return 0;
			if (i) {
				let e = o(i(t));
				return typeof e == "number" ? e : 0;
			}
			if (f) {
				let e = l(t), n = d(t);
				return (f([e, n]) ?? [0, 0])[1];
			}
			let n = c(t);
			return Array.isArray(n) ? ql(n) : n;
		}, y = !1, b = n.props.transform?.mode === "domain" && !p && !f && s1(a) && s1(o), x = Di(() => F(ue)), S = de?.length === g.length && g.every((e, t) => e === de[t]), C = e !== "quadtree" || x != null && Math.abs(fe(x.x, a) - fe(x.y, o)) <= 1e-6 * fe(x.x, a), T = b && S && C && Di(() => F(le).size) ? 150 : 0, ee = () => Promise.resolve().then(() => (I2(), p2)).then(({ quadtree: e }) => {
			if (y) return;
			let t = (t, r) => {
				let i = e();
				if (p) {
					let e = (e) => {
						let t = m ? n.heightOf(e)[1] : 0;
						return b0(p, {
							x: _(e) + r.x + (m?.x ?? 0) * t,
							y: v(e) + r.y + (m?.y ?? 0) * t
						});
					};
					i.x((t) => e(t).x).y((t) => e(t).y);
				} else i.x(_).y(v);
				return i.addAll(t);
			};
			P(le, new Map(h.map(([e, n]) => [e.key, t(n, e)])), !0), P(ue, b ? {
				x: a,
				y: o
			} : null), de = g;
		}), E = T ? setTimeout(ee, T) : (ee(), void 0);
		return () => {
			y = !0, clearTimeout(E);
		};
	});
	function me(e) {
		return n.facetBand && !n.radial ? e.length === 0 ? [] : [{
			x: Jl(n.xRange),
			y: Jl(n.yRange),
			width: ql(n.xRange) - Jl(n.xRange),
			height: ql(n.yRange) - Jl(n.yRange),
			data: e[0]
		}] : u() === "bounds" || _ ? e.map((t) => {
			let r = n.xGet(t), i = n.yGet(t), a = Array.isArray(r) ? r[0] : r, o = Array.isArray(i) ? i[0] : i, s = Q(n.xScale) ? n.xScale.padding() * n.xScale.step() / 2 : 0, c = Q(n.yScale) ? n.yScale.padding() * n.yScale.step() / 2 : 0, l = ql(n.xRange) - Jl(n.xRange), d = ql(n.yRange) - Jl(n.yRange);
			if (_) {
				if (Q(n.xScale)) return {
					x: a - s,
					y: Q(n.yScale) ? o - c : Jl(n.yRange),
					width: n.xScale.step(),
					height: Q(n.yScale) ? n.yScale.step() : d,
					data: t
				};
				if (Q(n.yScale)) return {
					x: Q(n.xScale) ? a - s : Jl(n.xRange),
					y: o - c,
					width: Q(n.xScale) ? n.xScale.step() : l,
					height: n.yScale.step(),
					data: t
				};
				if (n.xInterval) {
					let e = n.x(t), r = n.xInterval.floor(e), i = n.xInterval.offset(r), a = n.xScale(r), s = n.xScale(i);
					return {
						x: Math.min(a, s),
						y: Q(n.yScale) ? o - c : Jl(n.yRange),
						width: Math.abs(s - a),
						height: Q(n.yScale) ? n.yScale.step() : d,
						data: t
					};
				}
				if (n.yInterval) {
					let e = n.y(t), r = n.yInterval.floor(e), i = n.yInterval.offset(r), o = n.yScale(r), c = n.yScale(i);
					return {
						x: Q(n.xScale) ? a - s : Jl(n.xRange),
						y: Math.min(o, c),
						width: Q(n.xScale) ? n.xScale.step() : l,
						height: Math.abs(c - o),
						data: t
					};
				}
				if (Array.isArray(r)) return {
					x: Math.min(r[0], r[1]) - s,
					y: Array.isArray(i) ? Math.min(i[0], i[1]) - c : Jl(n.yRange),
					width: Math.abs(r[1] - r[0]),
					height: Array.isArray(i) ? Math.abs(i[1] - i[0]) : d,
					data: t
				};
				if (Array.isArray(i)) return {
					x: Jl(n.xRange),
					y: Math.min(i[0], i[1]) - c,
					width: l,
					height: Math.abs(i[1] - i[0]),
					data: t
				};
				if (a1(n.xScale)) {
					let i = e.findIndex((e) => Number(n.x(e)) === Number(n.x(t))), l = i + 1 === e.length ? ql(n.xDomain) : n.x(e[i + 1]);
					return {
						x: a - s,
						y: Q(n.yScale) ? o - c : Jl(n.yRange),
						width: (n.xScale(l) ?? 0) - (r ?? 0),
						height: Q(n.yScale) ? n.yScale.step() : d,
						data: t
					};
				}
				if (a1(n.yScale)) {
					let r = e.findIndex((e) => Number(n.y(e)) === Number(n.y(t))), u = r + 1 === e.length ? ql(n.yDomain) : n.y(e[r + 1]);
					return {
						x: Q(n.xScale) ? a - s : Jl(n.xRange),
						y: o - c,
						width: Q(n.xScale) ? n.xScale.step() : l,
						height: (n.yScale(u) ?? 0) - (i ?? 0),
						data: t
					};
				}
				console.warn("[layerchart] TooltipContext band mode requires at least one scale to be band or time.");
			} else if (u() === "bounds") return {
				x: Q(n.xScale) || Array.isArray(r) ? a - s : Jl(n.xRange),
				y: o - c,
				width: Array.isArray(r) ? r[1] - r[0] : Q(n.xScale) ? n.xScale.step() : Jl(n.xRange) + a,
				height: Array.isArray(i) ? i[1] - i[0] : Q(n.yScale) ? n.yScale.step() : ql(n.yRange) - o,
				data: t
			};
		}).filter((e) => e !== void 0).sort(dm("x")) : [];
	}
	let he = /* @__PURE__ */ M(() => [
		"bisect-x",
		"bisect-y",
		"bisect-band",
		"quadtree",
		"quadtree-x",
		"quadtree-y"
	].includes(u())), ge = /* @__PURE__ */ M(() => n.transformState?.dragging === !0 || n.transformState?.pinching === !0);
	lr(() => {
		F(ge) && oe();
	});
	function _e(e) {
		F(ge) || (g.isHoveringTooltipArea = !0, F(he) && ae(e));
	}
	function ye(e) {
		F(ge) || F(he) && ae(e);
	}
	function be(e) {
		g.isHoveringTooltipArea = !1, oe();
	}
	function xe(e) {
		g.isHoveringTooltipArea = !1, oe();
	}
	var Se = cS();
	let Ce, we;
	var Te = na(Se);
	let Ee;
	var De = na(Te);
	H(De, () => t.children ?? Ue, () => ({ state: g }));
	var Oe = L(De, 2), ke = (e) => {
		var n = B();
		us(I(n), () => Promise.resolve().then(() => (N9(), A9)), null, (e, n) => {
			var r = /* @__PURE__ */ M(() => {
				var { default: e } = F(n);
				return { Voronoi: e };
			}), i = /* @__PURE__ */ M(() => F(r).Voronoi);
			av(e, {
				children: (e, n) => {
					var r = B(), a = I(r);
					{
						let e = /* @__PURE__ */ M(() => ({ path: W("lc-tooltip-voronoi-path", F(v) && "debug") }));
						G(a, () => F(i), (n, r) => {
							r(n, {
								get x() {
									return t.x;
								},
								get y() {
									return t.y;
								},
								get r() {
									return f();
								},
								onpointerenter: (e, { data: t }) => {
									ae(e, t);
								},
								onpointermove: (e, { data: t }) => {
									ae(e, t);
								},
								onpointerleave: () => oe(),
								onpointerdown: (e) => {
									e.target?.hasPointerCapture(e.pointerId) && e.target.releasePointerCapture(e.pointerId);
								},
								onclick: (e, { data: t }) => {
									d()(e, { data: t });
								},
								get classes() {
									return F(e);
								}
							});
						});
					}
					V(e, r);
				},
				$$slots: { default: !0 }
			});
		}), V(e, n);
	}, Ae = (e) => {
		av(e, {
			get center() {
				return n.radial;
			},
			children: (e, t) => {
				let r = () => (t?.()).facet;
				var i = oS();
				Fs(i, 21, () => me(w(r())), ks, (e, t) => {
					var r = B(), i = I(r), a = (e) => {
						var n = B();
						us(I(n), () => Promise.resolve().then(() => (iS(), tS)), null, (e, n) => {
							var r = /* @__PURE__ */ M(() => {
								var { default: e } = F(n);
								return { Arc: e };
							}), i = /* @__PURE__ */ M(() => F(r).Arc), a = B(), o = I(a);
							{
								let e = /* @__PURE__ */ M(() => F(t).y + F(t).height), n = /* @__PURE__ */ M(() => F(t).x + F(t).width), r = /* @__PURE__ */ M(() => W("lc-tooltip-rect", F(v) && "debug"));
								G(o, () => F(i), (i, a) => {
									a(i, {
										get innerRadius() {
											return F(t).y;
										},
										get outerRadius() {
											return F(e);
										},
										get startAngle() {
											return F(t).x;
										},
										get endAngle() {
											return F(n);
										},
										get class() {
											return F(r);
										},
										onpointerenter: (e) => ae(e, F(t)?.data),
										onpointermove: (e) => ae(e, F(t)?.data),
										onpointerleave: () => oe(),
										onpointerdown: (e) => {
											let t = e.target;
											t?.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId);
										},
										onclick: (e) => {
											d()(e, { data: F(t)?.data });
										}
									});
								});
							}
							V(e, a);
						}), V(e, n);
					}, o = (e) => {
						var n = aS();
						_r((e) => {
							Oc(n, "x", F(t)?.x), Oc(n, "y", F(t)?.y), Oc(n, "width", F(t)?.width), Oc(n, "height", F(t)?.height), mc(n, 0, e, "svelte-mdxi5d");
						}, [() => xs(W("lc-tooltip-rect", F(v) && "debug"))]), oo("pointerenter", n, (e) => ae(e, F(t)?.data)), so("pointermove", n, (e) => ae(e, F(t)?.data)), oo("pointerleave", n, () => oe()), so("pointerdown", n, (e) => {
							let t = e.target;
							t?.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId);
						}), so("click", n, (e) => {
							d()(e, { data: F(t)?.data });
						}), V(e, n);
					};
					U(i, (e) => {
						n.radial ? e(a) : e(o, -1);
					}), V(e, r);
				}), ve(i), V(e, i);
			},
			$$slots: { default: !0 }
		});
	}, je = (e) => {
		{
			let t = /* @__PURE__ */ M(() => u() === "quadtree" && !!n.isometricMatrix);
			av(e, {
				pointerEvents: !1,
				get ignoreTransform() {
					return F(t);
				},
				children: (e, t) => {
					Vv(e, {
						children: (e, t) => {
							var n = sS();
							Fs(n, 21, () => F(le).values(), ks, (e, t) => {
								var n = B();
								Fs(I(n), 17, () => Jv(F(t), !1), ks, (e, t) => {
									var n = aS();
									_r((e) => {
										Oc(n, "x", F(t).x), Oc(n, "y", F(t).y), Oc(n, "width", F(t).width), Oc(n, "height", F(t).height), mc(n, 0, e, "svelte-mdxi5d");
									}, [() => xs(W("lc-tooltip-quadtree-rect", F(v) && "debug"))]), V(e, n);
								}), V(e, n);
							}), ve(n), V(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		}
	}, Me = /* @__PURE__ */ M(() => [
		"quadtree",
		"quadtree-x",
		"quadtree-y"
	].includes(u()) && F(v));
	U(Oe, (e) => {
		u() === "voronoi" ? e(ke) : u() === "bounds" || _ ? e(Ae, 1) : F(Me) && e(je, 2);
	}), ve(Te), ve(Se), nl(Se, (e) => P(h, e), () => F(h)), _r(() => {
		Ce = mc(Se, 1, "lc-tooltip-context svelte-mdxi5d", null, Ce, { debug: F(v) && F(he) }), we = _c(Se, "", we, {
			top: `${n.padding.top ?? ""}px`,
			left: `${n.padding.left ?? ""}px`,
			width: `${n.box.width ?? ""}px`,
			height: `${n.box.height ?? ""}px`,
			"--touch-action": l()
		}), Ee = _c(Te, "", Ee, {
			top: `-${n.padding.top ?? 0 ?? ""}px`,
			left: `-${n.padding.left ?? 0 ?? ""}px`,
			width: `${n.containerWidth ?? ""}px`,
			height: `${n.containerHeight ?? ""}px`
		});
	}), oo("pointerenter", Se, _e), so("pointermove", Se, ye), oo("pointerleave", Se, be), oo("pointercancel", Se, xe), so("click", Se, (e) => {
		F(he) && g.data != null && d()(e, { data: g.data });
	}), so("keydown", Se, () => {}), V(e, Se), A();
}
co([
	"pointermove",
	"click",
	"keydown",
	"pointerdown"
]);
// node_modules/layerchart/dist/components/tooltip/TooltipHeader.svelte
function uS(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = J(t, "colorRef", 15), i = J(t, "classes", 19, () => ({
		root: "",
		color: ""
	})), a = J(t, "props", 19, () => ({
		root: {},
		color: {}
	})), o = /* @__PURE__ */ K(t, dS), s = /* @__PURE__ */ N(void 0), c = /* @__PURE__ */ N(void 0);
	dr(() => {
		n(F(s));
	}), dr(() => {
		r(F(c));
	});
	var l = pS();
	Ac(l, (e) => ({
		class: e,
		...o
	}), [() => W("lc-tooltip-header", i().root, a().root?.class, t.class)], void 0, void 0, "svelte-1d44xgt");
	var u = na(l), d = (e) => {
		var n = fS();
		let r;
		nl(n, (e) => P(c, e), () => F(c)), _r((e) => {
			mc(n, 1, e, "svelte-1d44xgt"), r = _c(n, "", r, { "--color": t.color });
		}, [() => xs(W("lc-tooltip-header-color", i().color))]), V(e, n);
	};
	U(u, (e) => {
		t.color && e(d);
	});
	var f = L(u, 2), p = (e) => {
		var n = B();
		H(I(n), () => t.children ?? Ue), V(e, n);
	}, m = (e) => {
		var n = Oo();
		_r((e) => Lo(n, e), [() => t.format ? nm(t.value, b1(t.format)) : t.value]), V(e, n);
	};
	U(f, (e) => {
		t.children ? e(p) : e(m, -1);
	}), ve(l), nl(l, (e) => P(s, e), () => F(s)), V(e, l), A();
}
var dS, fS, pS, mS = t((() => {
	R(), z(), Y(), gm(), bs(), dS = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref",
		"colorRef",
		"value",
		"format",
		"color",
		"classes",
		"props",
		"class",
		"children"
	]), fS = /* @__PURE__ */ To("<div></div>"), pS = /* @__PURE__ */ To("<div><!> <!></div>");
}));
// node_modules/layerchart/dist/components/tooltip/TooltipItem.svelte
function hS(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = J(t, "labelRef", 15), i = J(t, "valueRef", 15), a = J(t, "colorRef", 15), o = J(t, "valueAlign", 3, "left"), s = J(t, "classes", 19, () => ({
		root: "",
		label: "",
		value: "",
		color: ""
	})), c = J(t, "props", 19, () => ({
		root: {},
		label: {},
		value: {},
		color: {}
	})), l = /* @__PURE__ */ K(t, gS), u = x1(), d = /* @__PURE__ */ M(() => t.seriesKey == null ? void 0 : u.tooltip.series.find((e) => e.key === t.seriesKey)), f = /* @__PURE__ */ M(() => t.seriesKey == null ? !0 : u.series.series.some((e) => e.key === t.seriesKey) ? u.series.isVisible(t.seriesKey) : u.series.selectedKeys.isEmpty() || u.series.selectedKeys.isSelected(t.seriesKey)), p = /* @__PURE__ */ M(() => t.label ?? F(d)?.label ?? t.seriesKey), m = /* @__PURE__ */ M(() => t.value === void 0 ? F(d)?.value : t.value), h = /* @__PURE__ */ M(() => t.color ?? F(d)?.color), g = /* @__PURE__ */ N(void 0), _ = /* @__PURE__ */ N(void 0), v = /* @__PURE__ */ N(void 0), y = /* @__PURE__ */ N(void 0);
	dr(() => {
		n(F(g));
	}), dr(() => {
		r(F(_));
	}), dr(() => {
		i(F(v));
	}), dr(() => {
		a(F(y));
	});
	var b = B(), x = I(b), S = (e) => {
		var n = vS(), r = (e) => {
			t.seriesKey != null && (u.series.highlightKey = t.seriesKey), t.onpointerenter?.(e);
		}, i = (e) => {
			t.seriesKey != null && (u.series.highlightKey = null), t.onpointerleave?.(e);
		};
		Ac(n, (e, t) => ({
			...c().root,
			class: e,
			"data-highlighted": t,
			...l,
			onpointerenter: r,
			onpointerleave: i
		}), [() => W("lc-tooltip-item-root", s().root, t.class, c().root?.class), () => t.seriesKey == null ? void 0 : u.series.isHighlighted(t.seriesKey, !0)], void 0, void 0, "svelte-ytd3mj");
		var a = na(n);
		Ac(a, (e) => ({
			...c().label,
			class: e
		}), [() => W("lc-tooltip-item-label", "label", s().label, c().label?.class)], void 0, void 0, "svelte-ytd3mj");
		var d = na(a), f = (e) => {
			var t = _S();
			Ac(t, (e) => ({
				...c().color,
				class: e,
				[Pc]: { "--color": F(h) }
			}), [() => W("lc-tooltip-item-color", "color", s().color, c().color?.class)], void 0, void 0, "svelte-ytd3mj"), nl(t, (e) => P(y, e), () => F(y)), V(e, t);
		};
		U(d, (e) => {
			F(h) && e(f);
		});
		var b = L(d, 2), x = (e) => {
			var t = B();
			H(I(t), () => F(p)), V(e, t);
		}, S = (e) => {
			var t = Oo();
			_r(() => Lo(t, F(p))), V(e, t);
		};
		U(b, (e) => {
			typeof F(p) == "function" ? e(x) : e(S, -1);
		}), ve(a), nl(a, (e) => P(_, e), () => F(_));
		var C = L(a, 2);
		Ac(C, (e) => ({
			...c().value,
			class: e,
			"data-align": o()
		}), [() => W("lc-tooltip-item-value", "value", s().value, c().value?.class)], void 0, void 0, "svelte-ytd3mj");
		var w = na(C), T = (e) => {
			var n = B();
			H(I(n), () => t.children), V(e, n);
		}, ee = (e) => {
			var n = Oo();
			_r((e) => Lo(n, e), [() => t.format ? nm(F(m), b1(t.format)) : F(m)]), V(e, n);
		};
		U(w, (e) => {
			t.children ? e(T) : e(ee, -1);
		}), ve(C), nl(C, (e) => P(v, e), () => F(v)), ve(n), nl(n, (e) => P(g, e), () => F(g)), V(e, n);
	};
	U(x, (e) => {
		F(f) && e(S);
	}), V(e, b), A();
}
var gS, _S, vS, yS = t((() => {
	R(), z(), Y(), gm(), bs(), D1(), gS = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref",
		"labelRef",
		"valueRef",
		"colorRef",
		"seriesKey",
		"label",
		"value",
		"format",
		"valueAlign",
		"color",
		"classes",
		"props",
		"class",
		"children",
		"onpointerenter",
		"onpointerleave"
	]), _S = /* @__PURE__ */ To("<div></div>"), vS = /* @__PURE__ */ To("<div><div><!> <!></div> <div><!></div></div>");
}));
// node_modules/layerchart/dist/components/tooltip/TooltipList.svelte
function bS(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = /* @__PURE__ */ K(t, xS), i = /* @__PURE__ */ N(void 0);
	dr(() => {
		n(F(i));
	});
	var a = SS();
	Ac(a, (e) => ({
		class: e,
		...r
	}), [() => W("lc-tooltip-list", t.class)], void 0, void 0, "svelte-10s3jfe"), H(na(a), () => t.children ?? Ue), ve(a), nl(a, (e) => P(i, e), () => F(i)), V(e, a), A();
}
var xS, SS, CS = t((() => {
	R(), z(), Y(), bs(), xS = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref",
		"class",
		"children"
	]), SS = /* @__PURE__ */ To("<div><!></div>");
}));
// node_modules/layerchart/dist/components/tooltip/TooltipSeparator.svelte
function wS(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = /* @__PURE__ */ K(t, TS), i = /* @__PURE__ */ N(void 0);
	dr(() => {
		n(F(i));
	});
	var a = ES();
	Ac(a, (e) => ({
		class: e,
		...r
	}), [() => W("lc-tooltip-separator", t.class)], void 0, void 0, "svelte-rriep1"), H(na(a), () => t.children ?? Ue), ve(a), nl(a, (e) => P(i, e), () => F(i)), V(e, a), A();
}
var TS, ES, DS = t((() => {
	R(), z(), Y(), bs(), TS = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref",
		"class",
		"children"
	]), ES = /* @__PURE__ */ To("<div><!></div>");
}));
// node_modules/@layerstack/svelte-actions/dist/portal.js
function OS(e, t = {}, n) {
	if ((typeof t == "boolean" ? t : t.enabled) === !1) return n.originalParent !== e.parentElement && n.originalParent?.appendChild(e), n.originalParent;
	let r = kS(t, n.fallbackTarget);
	return r?.appendChild(e), r;
}
function kS(e = {}, t) {
	let n = typeof e == "object" ? e.target : void 0;
	return n instanceof HTMLElement ? n : typeof n == "string" ? document.querySelector(n) : t ?? document.body;
}
var AS, jS = t((() => {
	AS = (e, t) => {
		let n = {
			fallbackTarget: e.closest(".PortalTarget") ?? document.querySelector(".PortalTarget"),
			originalParent: e.parentElement
		}, r = OS(e, t, n);
		return {
			update(t) {
				r = OS(e, t, n);
			},
			destroy() {
				r && e.parentElement === r && r.removeChild(e);
			}
		};
	};
}));
// node_modules/layerchart/dist/components/tooltip/Tooltip.svelte
function MS(e, t) {
	k(t, !0);
	let n = J(t, "classes", 19, () => ({})), r = J(t, "contained", 3, "container"), i = J(t, "fadeDuration", 3, 100), a = J(t, "motion", 3, "spring"), o = J(t, "pointerEvents", 3, !1), s = J(t, "portal", 3, !0), c = J(t, "variant", 3, "default"), l = J(t, "facetAll", 3, !1), u = J(t, "x", 3, "pointer"), d = J(t, "y", 3, "pointer"), f = J(t, "rootRef", 15), p = J(t, "props", 19, () => ({
		root: {},
		container: {},
		content: {}
	})), m = /* @__PURE__ */ N(void 0);
	dr(() => {
		f(F(m));
	});
	let h = x1(), g = /* @__PURE__ */ M(() => t.anchor === void 0 && (h.tooltip.pointerType === "touch" || h.tooltip.pointerType === "pen") && (u() === "pointer" && d() === "pointer" || l())), _ = /* @__PURE__ */ M(() => t.anchor ?? (F(g) ? "bottom" : "top-left")), v = /* @__PURE__ */ M(() => t.xOffset ?? (F(g) ? 0 : u() === "pointer" || l() ? 10 : 0)), y = /* @__PURE__ */ M(() => t.yOffset ?? (F(g) ? 32 : d() === "pointer" || l() ? 10 : 0)), b = /* @__PURE__ */ M(() => t.data ?? h.tooltip.data), x = /* @__PURE__ */ N(null), S = /* @__PURE__ */ N(null);
	function C(e, t, n, r) {
		let i = t === "center" ? r / 2 : t === "end" ? r : 0;
		return e + (t === "end" ? -n : n) - i;
	}
	function w(e, t, n) {
		return Math.max(t, Math.min(e, n));
	}
	function T(e, t, n, r, i) {
		let a = Math.max(e, n), o = Math.min(t, r);
		return o - a >= i ? [a, o] : o > a ? [n, r] : [e, t];
	}
	function ee(e) {
		let t = window.visualViewport;
		return t ? new DOMRect(e.x + window.scrollX - (t.pageLeft - t.offsetLeft), e.y + window.scrollY - (t.pageTop - t.offsetTop), e.width, e.height) : e;
	}
	function E() {
		let e = window.visualViewport;
		return e ? {
			left: e.offsetLeft,
			top: e.offsetTop,
			right: e.offsetLeft + e.width,
			bottom: e.offsetTop + e.height
		} : {
			left: 0,
			top: 0,
			right: window.innerWidth,
			bottom: window.innerHeight
		};
	}
	let D = /* @__PURE__ */ M(() => typeof s() == "boolean" ? s() : s()?.enabled !== !1), O = jo((e) => {
		let t = ao(window, "scroll", e, {
			capture: !0,
			passive: !0
		}), n = ao(window, "resize", e, { passive: !0 }), r = window.visualViewport, i = r ? ao(r, "scroll", e, { passive: !0 }) : void 0, a = r ? ao(r, "resize", e, { passive: !0 }) : void 0;
		return () => {
			t(), n(), i?.(), a?.();
		};
	}), te = /* @__PURE__ */ M(() => {
		if (!F(b) || F(x) === null || F(S) === null) return {
			x: null,
			y: null
		};
		(F(D) || r() === "window") && O();
		let e = F(D) ? h.containerRef?.getBoundingClientRect() : null, t = e ? ee(e) : null;
		if (F(D) && !t) return {
			x: null,
			y: null
		};
		let n = E(), i = u() === "data" || d() === "data" ? a2(h, F(b)) : null, a = typeof u() == "number" ? u() : u() === "data" ? i.x : h.tooltip.x, o = "start";
		switch (F(_)) {
			case "top-left":
			case "left":
			case "bottom-left":
				o = "start";
				break;
			case "top":
			case "center":
			case "bottom":
				o = "center";
				break;
			case "top-right":
			case "right":
			case "bottom-right": o = "end";
		}
		let s = typeof d() == "number" ? d() : d() === "data" ? i.y : h.tooltip.y, c = "start";
		switch (F(_)) {
			case "top-left":
			case "top":
			case "top-right":
				c = "start";
				break;
			case "left":
			case "center":
			case "right":
				c = "center";
				break;
			case "bottom-left":
			case "bottom":
			case "bottom-right": c = "end";
		}
		let l = {
			top: C(s, c, F(y), F(S)),
			left: C(a, o, F(v), F(x)),
			bottom: 0,
			right: 0
		};
		if (l.bottom = l.top + F(S), l.right = l.left + F(x), r() === "container") {
			if (F(D) && t) {
				let [e, r] = T(h.padding.left, t.width, n.left - t.left, n.right - t.left, F(x)), [i, f] = T(F(g) ? n.top - t.top : h.padding.top, t.height, n.top - t.top, n.bottom - t.top, F(S));
				typeof u() != "number" && ((o === "start" || o === "center") && l.right > r && (l.left = C(a, "end", F(v), F(x))), (o === "end" || o === "center") && l.left < e && (l.left = C(a, "start", F(v), F(x))), l.left = w(l.left, e, r - F(x))), l.right = l.left + F(x), typeof d() != "number" && ((c === "start" || c === "center") && l.bottom > f && (l.top = C(s, "end", F(y), F(S))), (c === "end" || c === "center") && l.top < i && (l.top = C(s, "start", F(y), F(S))), l.top = w(l.top, i, f - F(S))), l.bottom = l.top + F(S);
			} else typeof u() != "number" && ((o === "start" || o === "center") && l.right > h.containerWidth && (l.left = C(a, "end", F(v), F(x))), (o === "end" || o === "center") && l.left < h.padding.left && (l.left = C(a, "start", F(v), F(x))), l.left = w(l.left, h.padding.left, h.containerWidth - F(x))), l.right = l.left + F(x), typeof d() != "number" && ((c === "start" || c === "center") && l.bottom > h.containerHeight && (l.top = C(s, "end", F(y), F(S))), (c === "end" || c === "center") && l.top < h.padding.top && (l.top = C(s, "start", F(y), F(S))), l.top = w(l.top, h.padding.top, h.containerHeight - F(S))), l.bottom = l.top + F(S);
		} else if (r() === "window") {
			if (F(D) && t) typeof u() != "number" && ((o === "start" || o === "center") && t.left + l.right > n.right && (l.left = C(a, "end", F(v), F(x))), (o === "end" || o === "center") && t.left + l.left < n.left && (l.left = C(a, "start", F(v), F(x))), l.left = w(l.left, n.left - t.left, n.right - t.left - F(x))), l.right = l.left + F(x), typeof d() != "number" && ((c === "start" || c === "center") && t.top + l.bottom > n.bottom && (l.top = C(s, "end", F(y), F(S))), (c === "end" || c === "center") && t.top + l.top < n.top && (l.top = C(s, "start", F(y), F(S))), l.top = w(l.top, n.top - t.top, n.bottom - t.top - F(S))), l.bottom = l.top + F(S);
			else if (F(m)?.parentElement) {
				let e = ee(F(m).parentElement.getBoundingClientRect());
				typeof u() != "number" && ((o === "start" || o === "center") && e.left + l.right > n.right && (l.left = C(a, "end", F(v), F(x))), (o === "end" || o === "center") && e.left + l.left < n.left && (l.left = C(a, "start", F(v), F(x))), l.left = w(l.left, n.left - e.left, n.right - e.left - F(x))), l.right = l.left + F(x), typeof d() != "number" && ((c === "start" || c === "center") && e.top + l.bottom > n.bottom && (l.top = C(s, "end", F(y), F(S))), (c === "end" || c === "center") && e.top + l.top < n.top && (l.top = C(s, "start", F(y), F(S))), l.top = w(l.top, n.top - e.top, n.bottom - e.top - F(S))), l.bottom = l.top + F(S);
			}
		}
		let f = F(D) && t ? t.left : 0, p = F(D) && t ? t.top : 0;
		return {
			x: l.left + f,
			y: l.top + p
		};
	}), ne = !1, re = z_(null, () => F(te).x, a(), { instant: () => !ne }), ie = z_(null, () => F(te).y, a(), { instant: () => !ne });
	lr(() => {
		ne = !!F(b) && !h.tooltip.suppressed;
	}), lr(() => {
		h.tooltip.data || (h.tooltip.isHoveringTooltipContent = !1);
	});
	var ae = B(), oe = I(ae), se = (e) => {
		var f = B();
		Fs(I(f), 17, () => h.facet.panels, (e) => e.key, (e, f) => {
			let m = /* @__PURE__ */ M(() => o2(h, F(f), h.tooltip.data));
			var g = B(), _ = I(g), v = (e) => {
				{
					let f = /* @__PURE__ */ M(() => u() === "pointer" ? "data" : u()), h = /* @__PURE__ */ M(() => d() === "pointer" ? "data" : d());
					MS(e, {
						get data() {
							return F(m);
						},
						get x() {
							return F(f);
						},
						get y() {
							return F(h);
						},
						get facetAll() {
							return l();
						},
						get anchor() {
							return t.anchor;
						},
						get xOffset() {
							return t.xOffset;
						},
						get yOffset() {
							return t.yOffset;
						},
						get classes() {
							return n();
						},
						get contained() {
							return r();
						},
						get fadeDuration() {
							return i();
						},
						get motion() {
							return a();
						},
						get pointerEvents() {
							return o();
						},
						get portal() {
							return s();
						},
						get variant() {
							return c();
						},
						get props() {
							return p();
						},
						get class() {
							return t.class;
						},
						get children() {
							return t.children;
						}
					});
				}
			};
			U(_, (e) => {
				F(m) && e(v);
			}), V(e, g);
		}), V(e, f);
	}, ce = (e) => {
		var r = PS(), a = () => {
			h.tooltip.isHoveringTooltipContent = !0;
		}, l = (e) => {
			h.tooltip.isHoveringTooltipContent = !1, h.tooltip.hide(e);
		};
		Ac(r, (e) => ({
			...p().root,
			class: e,
			onpointerenter: a,
			onpointerleave: l,
			[Nc]: {
				disablePointerEvents: o() === !1,
				portaled: F(D)
			},
			[Pc]: {
				top: `${ie.current ?? ""}px`,
				left: `${re.current ?? ""}px`
			}
		}), [() => W("lc-tooltip-root", n().root, p().root?.class)], void 0, void 0, "svelte-crp5m6");
		var u = na(r);
		Ac(u, (e) => ({
			...p().container,
			class: e,
			"data-variant": c()
		}), [() => W("lc-tooltip-container", n().container, p().container?.class, t.class)], void 0, void 0, "svelte-crp5m6");
		var d = na(u), f = (e) => {
			var r = NS();
			Ac(r, (e) => ({
				...p().content,
				class: e
			}), [() => W("lc-tooltip-content", n().content)], void 0, void 0, "svelte-crp5m6"), H(na(r), () => t.children, () => ({ data: F(b) })), ve(r), V(e, r);
		};
		U(d, (e) => {
			t.children && e(f);
		}), ve(u), ve(r), uc(r, (e, t) => AS?.(e, t), s), mr(() => Zc(r, "clientWidth", (e) => P(x, e))), mr(() => Zc(r, "clientHeight", (e) => P(S, e))), nl(r, (e) => P(m, e), () => F(m)), nc(3, r, () => Q1, () => ({ duration: i() })), V(e, r);
	};
	U(oe, (e) => {
		l() && h.facet.enabled && t.data === void 0 ? e(se) : F(b) && !h.tooltip.suppressed && e(ce, 1);
	}), V(e, ae), A();
}
var NS, PS, FS = t((() => {
	R(), z(), Y(), t0(), T_(), v_(), bs(), jS(), s2(), D1(), Y_(), FS(), NS = /* @__PURE__ */ To("<div><!></div>"), PS = /* @__PURE__ */ To("<div><div><!></div></div>");
}));
// node_modules/layerchart/dist/utils/color.js
function* IS(e = 200) {
	let t = 0;
	for (; t < 1 << 21;) {
		let n = t & 127, r = t >> 7 & 127, i = t >> 14 & 127;
		t += e, yield {
			r: n * 2,
			g: r * 2,
			b: i * 2,
			a: 255
		};
	}
	return {
		r: 0,
		g: 0,
		b: 0,
		a: 255
	};
}
function LS(e) {
	let t = e.r & 254, n = e.g & 254, r = e.b & 254;
	return e.a === void 0 ? `rgb(${t},${n},${r})` : `rgba(${t},${n},${r},${e.a})`;
}
// node_modules/layerchart/dist/utils/brush.js
function RS(e, t) {
	if (t == null) return !0;
	let n = t[0], r = t[1];
	return !(n != null && e < n || r != null && e > r);
}
function zS(e, t) {
	return e == null || (t.x === void 0 || RS(t.x, e.x)) && (t.y === void 0 || RS(t.y, e.y));
}
Y(), es(), du(), s2(), r1(), g1();
function BS(e, t) {
	return e.length === t.length && e.every((e) => t.includes(e));
}
function VS(e, t) {
	return Array.isArray(e) && e.includes(t);
}
function HS(e) {
	return e.cGroups ?? e.series.series.map((e) => e.key);
}
function US(e, t) {
	let n = e.series.selectedKeys;
	return n.isEmpty() || n.isSelected(t);
}
function WS(e, t) {
	return e == null || e === !0 || e !== !1 && e.includes(t);
}
function GS(e, t) {
	let n = e(t);
	return Array.isArray(n) ? n[0] : n;
}
function KS(e, t, n) {
	let r = Jl(t), i = ql(t), a = e(n);
	return i === r || typeof a != "number" ? 0 : (a - r) / (i - r);
}
function qS(e, t, n) {
	let r = Jl(t);
	return d1(e, r + n * (ql(t) - r));
}
function JS(e, t, n) {
	let { match: r, axis: i } = n;
	return typeof r == "function" ? r(e, t) : r === "index" ? e.index >= 0 ? t.flatData[e.index] : void 0 : t2(t, r === "percent" ? {
		x: i === "y" ? void 0 : qS(t.xScale, t.xRange, e.percent.x),
		y: i === "x" ? void 0 : qS(t.yScale, t.yRange, e.percent.y)
	} : {
		x: i === "y" ? void 0 : e.x,
		y: i === "x" ? void 0 : e.y
	}, { mode: t.tooltip.mode });
}
function YS(e, t, n = () => void 0) {
	lr(() => t()?.join(e.id)), lr(() => {
		let r = t(), i = r?.pointerOptions, a = e.tooltipState;
		if (!r || !i || !a || !WS(n()?.publish, "pointer")) return;
		let o = () => {
			if (a.source !== e.id) return;
			let t = a.data;
			t == null ? r.clearPointer(e.id) : r.setPointer({
				x: GS(e.x, t),
				y: GS(e.y, t),
				percent: {
					x: KS(e.xScale, e.xRange, GS(e.x, t)),
					y: KS(e.yScale, e.yRange, GS(e.y, t))
				},
				index: e.flatData.indexOf(t),
				data: t,
				source: e.id
			});
		};
		return a.onChange = o, () => {
			a.onChange === o && (a.onChange = void 0);
		};
	}), lr(() => {
		let r = t(), i = r?.seriesOptions;
		if (!r || !i?.highlight || !WS(n()?.publish, "series")) return;
		let a = e.series, o = () => {
			if (a.highlightSource != null) return;
			let t = a.highlightKey;
			t == null ? r.clearHighlight(e.id) : r.setHighlight(t, e.id);
		};
		return a.onHighlightChange = o, () => {
			a.onHighlightChange === o && (a.onHighlightChange = void 0);
		};
	}), lr(() => {
		let r = t(), i = r?.seriesOptions;
		if (!r || !i?.highlight || !WS(n()?.subscribe, "series")) return;
		let a = r.series;
		a.highlightSource !== e.id && Di(() => {
			e.series.highlightKey !== a.highlightKey && e.series.setHighlight(a.highlightKey, a.highlightSource ?? r.id);
		});
	}), lr(() => {
		let r = t(), i = r?.seriesOptions;
		if (!r || !i?.visibility || !WS(n()?.publish, "series")) return;
		let a = HS(e), o = a.filter((t) => !US(e, t));
		Di(() => {
			let t = r.series.hiddenKeys;
			r.setHidden([...t.filter((e) => !a.includes(e)), ...o], e.id);
		});
	}), lr(() => {
		let r = t(), i = r?.seriesOptions;
		if (!r || !i?.visibility || !WS(n()?.subscribe, "series")) return;
		let a = r.series;
		if (a.visibilitySource === e.id) return;
		let o = HS(e), s = o.filter((e) => !a.hiddenKeys.includes(e)), c = s.length === o.length ? [] : s;
		Di(() => {
			let t = e.series.selectedKeys;
			BS(t.current, c) || (t.current = c);
		});
	}), lr(() => {
		let n = t();
		if (n) return () => {
			n.pointer.source === e.id && n.clearPointer(), n.brush.source === e.id && n.clearBrush(), n.domain.source === e.id && n.clearDomain(), n.series.highlightSource === e.id && n.clearHighlight();
		};
	});
	let r = !1;
	lr(() => {
		let i = t(), a = i?.domainOptions;
		if (!i || !a || !WS(n()?.subscribe, "domain")) return;
		let o = i.domain;
		o.source !== e.id && (Di(() => {
			e.brushXDomain = void 0, e.brushYDomain = void 0;
		}), Di(() => e.transformState?.mode === "domain") ? Di(() => {
			o.active ? (r = !0, e.zoomToBrush({
				x: o.x ?? [null, null],
				y: o.y ?? [null, null]
			}, a.axis)) : r && (r = !1, e.transform.reset());
		}) : (e.groupXDomain = a.axis === "y" ? void 0 : o.x, e.groupYDomain = a.axis === "x" ? void 0 : o.y));
	}), lr(() => {
		let r = t(), i = r?.domainOptions;
		if (!r || !i || !WS(n()?.publish, "domain") || e.transformState?.mode !== "domain") return;
		let a = i.axis === "y" ? void 0 : e._transformTargetXDomain, o = i.axis === "x" ? void 0 : e._transformTargetYDomain;
		Di(() => {
			let t = r.domain;
			e.transform.targetScale === 1 ? t.active && t.source === e.id && r.clearDomain(e.id) : $_(a?.[0], t.x?.[0]) && $_(a?.[1], t.x?.[1]) && $_(o?.[0], t.y?.[0]) && $_(o?.[1], t.y?.[1]) || r.setDomain({
				x: a,
				y: o,
				source: e.id
			});
		});
	}), lr(() => {
		let r = t(), i = r?.brushOptions, a = e.brushState;
		if (!r || !i || !a || !WS(n()?.subscribe, "brush")) return;
		let o = r.brush;
		o.source !== e.id && Di(() => {
			o.active ? a.move({
				...i.axis === "y" ? null : { x: o.x },
				...i.axis === "x" ? null : { y: o.y }
			}) : a.reset();
		});
	}), lr(() => {
		let r = t(), i = r?.pointerOptions;
		if (!r || !i || !WS(n()?.subscribe, "pointer")) return;
		let a = r.pointer;
		if (a.source === e.id) return;
		if (!a.active) {
			e.tooltip.hide();
			return;
		}
		let o = JS(a, e, i);
		o == null ? e.tooltip.hide() : e.tooltip.show({
			data: o,
			source: a.source ?? r.id,
			suppressed: !i.tooltip
		});
	});
	function i() {
		e.groupXDomain = void 0, e.groupYDomain = void 0;
	}
	return {
		publishBrush(r) {
			let a = t();
			if (!a) return;
			let o = n()?.publish;
			a.brushOptions && WS(o, "brush") && (r.active ? a.setBrush({
				x: r.x,
				y: r.y,
				source: e.id
			}) : a.clearBrush(e.id)), a.domainOptions && VS(o, "domain") && (r.active ? a.setDomain({
				x: r.x,
				y: r.y,
				source: e.id
			}) : a.clearDomain(e.id), i());
		},
		publishDomain(r, a) {
			let o = t();
			o?.domainOptions && WS(n()?.publish, "domain") && (r == null && a == null ? o.clearDomain(e.id) : o.setDomain({
				x: r,
				y: a,
				source: e.id
			}), i());
		}
	};
}
// node_modules/layerchart/dist/contexts/group.js
es();
var [XS, ZS, QS] = gt();
function $S() {
	return QS() ? XS() : void 0;
}
// node_modules/layerchart/dist/contexts/canvas.js
es();
var [eC, tC, nC] = gt(), rC = {
	register: (e) => () => {},
	invalidate: () => {}
};
function iC() {
	return nC() ? eC() : rC;
}
function aC(e) {
	return tC(e);
}
// node_modules/layerchart/dist/utils/filterObject.js
function oC(e, t = {}) {
	return Object.fromEntries(Object.entries(e).filter(([e, n]) => n !== void 0 && t[e] === void 0));
}
Ph(), Ty();
var sC = "    ";
function cC(e) {
	Object.entries(e).forEach(([e, t]) => {
		console.log(`${sC}${e}:`, t);
	});
}
function lC(e) {
	let { r: t, g: n, b: r, opacity: i } = Om(e);
	return [
		t,
		n,
		r
	].every((e) => e >= 0 && e <= 255) ? {
		r: t,
		g: n,
		b: r,
		o: i
	} : !1;
}
function uC(e, t, n = "") {
	let r = e[t](), i = fC(r);
	i ? dC(i, t, r) : console.log(`${sC}${sC}${vy(t)}:${n}`, r);
}
function dC(e, t, n) {
	console.log(`${sC}${sC}${vy(t)}:    %cArray%c(${n.length}) ` + e[0] + "%c ]", "color: #1377e4", "color: #737373", "color: #1478e4", ...e[1], "color: #1478e4");
}
function fC(e) {
	let t = [], n = e.map((n, r) => {
		let i = lC(n);
		return i === !1 ? n : (t.push(i), `%c ${n}${r === e.length - 1 ? " " : ""}`);
	});
	return t.length ? [`%c[ ${n.join(", ")}`, t.map((e) => `background-color: rgba(${e.r}, ${e.g}, ${e.b}, ${e.o}); color:${mC(e)};`)] : null;
}
function pC(e, t, n) {
	let r = My(t);
	console.log(`${sC}${e}:`), n != null && console.log(`${sC}${sC}Accessor: "${n.toString()}"`), console.log(`${sC}${sC}Type: ${r}`), uC(t, "domain"), uC(t, "range", " ");
}
function mC({ r: e, g: t, b: n }) {
	return (.2126 * e + .7152 * t + .0722 * n) / 255 > .6 ? "black" : "white";
}
function hC(e) {
	console.log("/********* LayerChart Debug ************/"), console.log("Bounding box:"), cC(e.boundingBox), console.log("Data:"), console.log(sC, e.data), e.flatData && (console.log("flatData:"), console.log(sC, e.flatData)), console.log("Scales:"), Object.keys(e.activeGetters).forEach((t) => {
		pC(t, e[`${t}Scale`], e[t]);
	}), console.log("/************ End LayerChart Debug ***************/\n");
}
// node_modules/layerchart/dist/views/camera.js
var gC = {
	rotate: -45,
	tilt: 60
};
// node_modules/layerchart/dist/states/geo.svelte.js
Y();
var _C = class {
	_propsGetter;
	_dimensionsGetter;
	#e = /* @__PURE__ */ M(() => this._propsGetter());
	get props() {
		return F(this.#e);
	}
	set props(e) {
		P(this.#e, e);
	}
	#t = /* @__PURE__ */ N(100);
	get chartWidth() {
		return F(this.#t);
	}
	set chartWidth(e) {
		P(this.#t, e, !0);
	}
	#n = /* @__PURE__ */ N(100);
	get chartHeight() {
		return F(this.#n);
	}
	set chartHeight(e) {
		P(this.#n, e, !0);
	}
	#r = /* @__PURE__ */ N(null);
	get transformState() {
		return F(this.#r);
	}
	set transformState(e) {
		P(this.#r, e, !0);
	}
	#i = /* @__PURE__ */ N(Gi({
		rotation: !1,
		scale: !0,
		translate: !0
	}));
	get transformApply() {
		return F(this.#i);
	}
	set transformApply(e) {
		P(this.#i, e, !0);
	}
	#a = /* @__PURE__ */ M(() => this.#s(!0));
	get projection() {
		return F(this.#a);
	}
	set projection(e) {
		P(this.#a, e);
	}
	#o = /* @__PURE__ */ M(() => this.#s(!1));
	get untransformedProjection() {
		return F(this.#o);
	}
	set untransformedProjection(e) {
		P(this.#o, e);
	}
	#s(e) {
		if (!this.props.projection) return;
		let t = e && this.transformState?.mode === "projection", n = this.props.projection();
		if (this.props.fitGeojson && "fitSize" in n && n.fitSize(this.fitSizeRange, this.props.fitGeojson), "scale" in n && (this.props.scale && n.scale(this.props.scale), t && this.transformApply.scale && n.scale(this.transformState.scale)), "rotate" in n && (this.props.rotate && n.rotate([
			this.props.rotate.yaw,
			this.props.rotate.pitch,
			this.props.rotate.roll
		]), t && this.transformApply.rotation && n.rotate([
			this.transformState.translate.x,
			this.transformState.translate.y,
			this.props.rotate?.roll ?? 0
		])), "translate" in n && (this.props.translate ? n.translate(this.props.translate) : this.props.fitGeojson || n.translate([(this._dimensionsGetter?.().width ?? this.chartWidth) / 2, (this._dimensionsGetter?.().height ?? this.chartHeight) / 2]), t && this.transformApply.translate && n.translate([this.transformState.translate.x, this.transformState.translate.y])), this.props.center && "center" in n && n.center(this.props.center), this.props.reflectX && n.reflectX(this.props.reflectX), this.props.reflectY && n.reflectY(this.props.reflectY), this.props.clipAngle && "clipAngle" in n && n.clipAngle(this.props.clipAngle), this.props.clipExtent && "clipExtent" in n) {
			let e = this.props.clipExtent === !0 ? [[0, 0], this.fitSizeRange] : this.props.clipExtent;
			n.clipExtent(e);
		}
		return n;
	}
	constructor(e, t) {
		this._propsGetter = e, this._dimensionsGetter = t;
	}
	#c = /* @__PURE__ */ M(() => this.props.fixedAspectRatio ? [100, 100 / this.props.fixedAspectRatio] : [this._dimensionsGetter?.().width ?? this.chartWidth, this._dimensionsGetter?.().height ?? this.chartHeight]);
	get fitSizeRange() {
		return F(this.#c);
	}
	set fitSizeRange(e) {
		P(this.#c, e);
	}
};
Y(), c_(), gm(), g1(), r1();
function vC(e, t) {
	return JSON.stringify([e ?? null, t ?? null]);
}
var yC = class {
	#e;
	#t = /* @__PURE__ */ M(() => this.#e());
	constructor(e) {
		this.#e = e;
	}
	#n = /* @__PURE__ */ M(() => h1(F(this.#t).props.fx));
	get x() {
		return F(this.#n);
	}
	set x(e) {
		P(this.#n, e);
	}
	#r = /* @__PURE__ */ M(() => h1(F(this.#t).props.fy));
	get y() {
		return F(this.#r);
	}
	set y(e) {
		P(this.#r, e);
	}
	#i = /* @__PURE__ */ M(() => xC(Z_(F(this.#t).data), this.x, F(this.#t).props.fxDomain));
	get xDomain() {
		return F(this.#i);
	}
	set xDomain(e) {
		P(this.#i, e);
	}
	#a = /* @__PURE__ */ M(() => xC(Z_(F(this.#t).data), this.y, F(this.#t).props.fyDomain));
	get yDomain() {
		return F(this.#a);
	}
	set yDomain(e) {
		P(this.#a, e);
	}
	#o = /* @__PURE__ */ M(() => this.xDomain.length > 0 || this.yDomain.length > 0);
	get enabled() {
		return F(this.#o);
	}
	set enabled(e) {
		P(this.#o, e);
	}
	tooltipLabel(e) {
		let t = F(this.#t).props.facet?.tooltip ?? !0;
		if (t === !1) return;
		if (typeof t == "function") return t(e) ?? void 0;
		let n = [this.x?.(e), this.y?.(e)].filter((e) => e != null);
		if (n.length) return n.length === 1 ? n[0] : n.join(" · ");
	}
	#s = /* @__PURE__ */ M(() => bC(this.xDomain, F(this.#t).plot.width, F(this.#t).props.facet?.paddingX ?? F(this.#t).props.facet?.padding ?? .1));
	get xScale() {
		return F(this.#s);
	}
	set xScale(e) {
		P(this.#s, e);
	}
	#c = /* @__PURE__ */ M(() => bC(this.yDomain, F(this.#t).plot.height, F(this.#t).props.facet?.paddingY ?? F(this.#t).props.facet?.padding ?? .1));
	get yScale() {
		return F(this.#c);
	}
	set yScale(e) {
		P(this.#c, e);
	}
	#l = /* @__PURE__ */ M(() => this.xScale ? this.xScale.bandwidth() : F(this.#t).plot.width);
	get width() {
		return F(this.#l);
	}
	set width(e) {
		P(this.#l, e);
	}
	#u = /* @__PURE__ */ M(() => this.yScale ? this.yScale.bandwidth() : F(this.#t).plot.height);
	get height() {
		return F(this.#u);
	}
	set height(e) {
		P(this.#u, e);
	}
	#d = /* @__PURE__ */ M(() => {
		let e = this.xDomain.length ? this.xDomain : [void 0], t = this.yDomain.length ? this.yDomain : [void 0], n = Z_(F(this.#t).data), r = /* @__PURE__ */ new Map();
		if (this.enabled) for (let e of n) {
			let t = vC(this.x ? this.x(e) : void 0, this.y ? this.y(e) : void 0), n = r.get(t);
			n ? n.push(e) : r.set(t, [e]);
		}
		let i = [];
		for (let a = 0; a < e.length; a++) for (let o = 0; o < t.length; o++) {
			let s = e[a], c = t[o], l = vC(s, c), u = this.enabled ? r.get(l) ?? [] : n;
			i.push({
				key: l,
				fx: s,
				fy: c,
				column: a,
				row: o,
				x: this.xScale?.(s) ?? 0,
				y: this.yScale?.(c) ?? 0,
				width: this.width,
				height: this.height,
				data: u,
				empty: u.length === 0,
				left: a === 0,
				right: a === e.length - 1,
				top: o === 0,
				bottom: o === t.length - 1,
				has: (e) => !this.enabled || vC(this.x?.(e), this.y?.(e)) === l
			});
		}
		return i;
	});
	get panels() {
		return F(this.#d);
	}
	set panels(e) {
		P(this.#d, e);
	}
	panelAt(e, t) {
		return this.panels.find((n) => e >= n.x && e <= n.x + n.width && t >= n.y && t <= n.y + n.height);
	}
};
function bC(e, t, n) {
	return e.length === 0 ? null : Fg().domain(e).range([0, t]).paddingInner(e.length > 1 ? n : 0).paddingOuter(0);
}
function xC(e, t, n) {
	return n ? [...n] : t ? Mu(e.map(t)) : [];
}
Y(), T_();
var SC = class {
	width(e) {
		return new C_(`(min-width: ${e}px)`);
	}
	height(e) {
		return new C_(`(min-height: ${e}px)`);
	}
	smScreen = this.width(640);
	mdScreen = this.width(768);
	lgScreen = this.width(1024);
	xlScreen = this.width(1280);
	xxlScreen = this.width(1536);
	screen = new C_("screen and (min-width: 0)");
	print = new C_("print and (min-width: 0)");
	dark = new C_("(prefers-color-scheme: dark)");
	light = new C_("(prefers-color-scheme: light)");
	motion = new C_("(prefers-reduced-motion: no-preference)");
	motionReduce = new C_("(prefers-reduced-motion: reduce)");
	landscape = new C_("(orientation: landscape)");
	portrait = new C_("(orientation: portrait)");
};
Y(), gm(), Y(), T_();
var CC = class {
	#e;
	current;
	constructor(e) {
		this.#e = e ?? [], this.current = new p_(e ?? []);
	}
	clear() {
		this.current.clear();
	}
	reset() {
		this.clear(), this.addEach(this.#e);
	}
	add(e) {
		this.current.add(e);
	}
	addEach(e) {
		for (let t of e) this.current.add(t);
	}
	delete(e) {
		this.current.delete(e);
	}
	toggle(e) {
		this.current.has(e) ? this.current.delete(e) : this.current.add(e);
	}
};
// node_modules/@layerstack/svelte-state/dist/selectionState.svelte.js
Y();
var wC = class {
	#e;
	#t;
	all;
	single;
	max;
	constructor(e = {}) {
		this.#e = e.initial ?? [], this.#t = new CC(this.#e), this.all = e.all ?? [], this.single = e.single ?? !1, this.max = e.max;
	}
	get current() {
		return this.single ? Array.from(this.#t.current)[0] ?? null : Array.from(this.#t.current);
	}
	set current(e) {
		if (Array.isArray(e)) {
			if (this.max == null || e.length < this.max) this.#t.clear(), this.#t.addEach(e);
			else throw Error(`Too many values selected.  Current: ${e.length}, max: ${this.max}`);
		} else e == null ? this.#t.clear() : (this.#t.clear(), this.#t.add(e));
	}
	isSelected(e) {
		return this.#t.current.has(e);
	}
	isEmpty() {
		return this.#t.current.size === 0;
	}
	isAllSelected() {
		return this.all.every((e) => this.#t.current.has(e));
	}
	isAnySelected() {
		return this.all.some((e) => this.#t.current.has(e));
	}
	isMaxSelected() {
		return this.max != null && this.#t.current.size >= this.max;
	}
	isDisabled(e) {
		return !this.isSelected(e) && this.isMaxSelected();
	}
	clear() {
		this.#t.clear();
	}
	reset() {
		this.#t.reset();
	}
	toggle(e) {
		if (this.#t.current.has(e)) {
			let t = [...this.#t.current];
			this.#t.clear(), this.#t.addEach(t.filter((t) => t != e));
		} else if (this.single) this.#t.clear(), this.#t.add(e);
		else if (this.max == null || this.#t.current.size < this.max) return this.#t.add(e);
	}
	toggleAll() {
		let e;
		e = this.isAllSelected() ? [...this.#t.current].filter((e) => !this.all.includes(e)) : [...this.#t.current, ...this.all], this.#t.clear(), this.#t.addEach(e);
	}
};
Y(), Y(), du(), O5(), c_(), r1();
var TC = "";
function EC(e, t) {
	c5(e, t);
	for (let t of e) for (let e of t) Math.abs(e[0] - 1) < 1e-9 && (e[0] = 1), Math.abs(e[1] - 1) < 1e-9 && (e[1] = 1);
}
var DC = class e {
	_getSeries;
	_getStackConfig;
	#e = /* @__PURE__ */ M(() => this._getSeries());
	#t = /* @__PURE__ */ M(() => this._getStackConfig());
	selectedKeys;
	#n = /* @__PURE__ */ N(null);
	get highlightKey() {
		return F(this.#n);
	}
	set highlightKey(e) {
		this.setHighlight(e);
	}
	#r = /* @__PURE__ */ N(null);
	get highlightSource() {
		return F(this.#r);
	}
	set highlightSource(e) {
		P(this.#r, e, !0);
	}
	setHighlight(e, t = null) {
		P(this.#n, this.isDefaultSeries && F(this.#e).some((t) => t.key === e) ? null : e, !0), this.highlightSource = t, this.onHighlightChange?.();
	}
	onHighlightChange;
	constructor(t, n) {
		this._getSeries = t, this._getStackConfig = n ?? (() => null);
		let r = e.#i(t());
		this.selectedKeys = new wC({ initial: r ?? void 0 }), lr(() => {
			let t = e.#i(F(this.#e));
			t && (this.selectedKeys.current = t);
		});
	}
	static #i(e) {
		return e.some((e) => e.selected === !1) ? e.filter((e) => e.selected !== !1).map((e) => e.key) : null;
	}
	get stacksByCategory() {
		return F(this.#t)?.seriesBy != null;
	}
	get stackLayout() {
		return F(this.#t)?.layout ?? null;
	}
	isStackTop(e, t) {
		let n = F(this.#t), r = n?.seriesBy ? F(this.#o) : this.visibleSeries.map((e) => e.key), i = n?.seriesBy ? n.seriesBy(t) : e, a = this.#u(i, t);
		if (a == null || a[0] === a[1]) return !1;
		let o = (e) => Math.abs(e[1]) >= Math.abs(e[0]) ? e[1] : e[0], s = o(a);
		return !r.some((e) => {
			if (e === i) return !1;
			let n = this.#u(e, t);
			if (n == null || n[0] === n[1]) return !1;
			let r = o(n);
			return Math.sign(r) === Math.sign(s) && Math.abs(r) > Math.abs(s);
		});
	}
	#a() {
		let e = F(this.#t);
		if (!e) return [];
		let t = X_(e.keyBy), n = this.visibleSeries, r = new ou();
		for (let i of n) {
			if (!i.data) continue;
			let n = X_(i.value ?? e.valueAccessor ?? i.key);
			for (let e of i.data) {
				let a = t(e);
				r.has(a) || r.set(a, { __key: a }), r.get(a)[i.key] = n(e) ?? 0;
			}
		}
		for (let e of r.values()) for (let t of n) t.key in e || (e[t.key] = 0);
		return Array.from(r.values());
	}
	#o = /* @__PURE__ */ M(() => {
		let e = F(this.#t)?.seriesKeys;
		return e ? this.selectedKeys.isEmpty() ? e : e.filter((e) => this.selectedKeys.isSelected(e)) : [];
	});
	#s(e) {
		let t = F(this.#t), n = X_(t.keyBy), r = X_(t.valueAccessor), i = t.seriesBy, a = new ou();
		for (let t of e) {
			let e = n(t), o = a.get(e);
			o || (o = { __key: e }, a.set(e, o)), o[i(t)] = r(t) ?? 0;
		}
		return Array.from(a.values());
	}
	#c(e) {
		let t = F(this.#t);
		if (!t) return null;
		let n = t.layout === "stackExpand" ? EC : t.layout === "stackDiverging" ? l5 : r5;
		if (t.seriesBy) {
			let r = F(this.#o), i = e ?? t.data ?? [];
			if (r.length === 0 || i.length === 0) return null;
			let a = this.#s(i), o = s5().keys(r).value((e, t) => e[t] ?? 0).offset(n)(a), s = new ou();
			for (let e = 0; e < a.length; e++) {
				let t = /* @__PURE__ */ new Map();
				for (let n = 0; n < r.length; n++) t.set(r[n], o[n][e]);
				s.set(a[e].__key, t);
			}
			return s;
		}
		let r = this.visibleSeries.map((e) => e.key), i = this.visibleSeries.some((e) => e.data != null), a = e ?? (i ? this.#a() : t.data ?? []);
		if (r.length === 0 || a.length === 0) return null;
		let o = X_(t.keyBy), s = s5().keys(r).value((e, n) => {
			if (i) return e[n] ?? 0;
			let r = F(this.#e).find((e) => e.key === n);
			return X_(r.value ?? t.valueAccessor ?? r.key)(e) ?? 0;
		}).offset(n)(a), c = new ou();
		for (let e = 0; e < a.length; e++) {
			let t = a[e], n = i ? t.__key : o(t), l = /* @__PURE__ */ new Map();
			for (let t = 0; t < r.length; t++) l.set(r[t], s[t][e]);
			c.set(n, l);
		}
		return c;
	}
	#l = /* @__PURE__ */ M(() => {
		let e = F(this.#t);
		if (!e) return null;
		let t = e.groupBy;
		if (!t) {
			let e = this.#c();
			return e && /* @__PURE__ */ new Map([[TC, e]]);
		}
		let n = this.visibleSeries.some((e) => e.data != null) ? this.#a() : e.data ?? [], r = /* @__PURE__ */ new Map();
		for (let [e, i] of zl(n, t)) {
			let t = this.#c(i);
			t && r.set(e, t);
		}
		return r.size > 0 ? r : null;
	});
	getStackValue(e, t) {
		let n = F(this.#t);
		return this.#u(n?.seriesBy ? n.seriesBy(t) : e, t);
	}
	getStackValueAt(e, t) {
		return F(this.#l)?.get(TC)?.get(t)?.get(e) ?? null;
	}
	#u(e, t) {
		if (!F(this.#l) || !F(this.#t)) return null;
		let n = F(this.#t), r = n.groupBy ? n.groupBy(t) : TC, i = X_(n.keyBy)(t);
		return F(this.#l).get(r)?.get(i)?.get(e) ?? null;
	}
	getStackedValues(e) {
		let t = F(this.#l), n = F(this.#t);
		if (!t || !n) return [];
		let r = X_(n.keyBy), i = n.groupBy, a = n.seriesBy ? F(this.#o) : this.visibleSeries.map((e) => e.key), o = [];
		for (let n of e) {
			let e = t.get(i ? i(n) : TC)?.get(r(n));
			if (e) for (let t of a) {
				let n = e.get(t);
				n && o.push(n[0], n[1]);
			}
		}
		return o;
	}
	getStackAccessors(e) {
		return {
			y0: (t) => this.getStackValue(e, t)?.[0] ?? 0,
			y1: (t) => this.getStackValue(e, t)?.[1] ?? 0,
			value: (t) => this.getStackValue(e, t)
		};
	}
	get series() {
		return F(this.#e);
	}
	valueAccessor(e) {
		let t = e == null ? void 0 : F(this.#e).find((t) => t.key === e);
		return t?.value ?? (t?.data ? void 0 : t?.key);
	}
	get visibleSeries() {
		return F(this.#e).filter((e) => this.isVisible(e.key));
	}
	isVisible(e) {
		return this.isDefaultSeries ? !0 : this.selectedKeys.isEmpty() || this.selectedKeys.isSelected(e);
	}
	get isDefaultSeries() {
		return F(this.#e).length === 0 || F(this.#e).length === 1 && F(this.#e)[0].key === "default";
	}
	isHighlighted(e, t = !1) {
		return F(this.#n) === null ? t : F(this.#n) === e;
	}
	get allSeriesData() {
		return F(this.#e).flatMap((e) => e.data?.map((t) => ({
			seriesKey: e.key,
			...t
		}))).filter((e) => e);
	}
	get visibleSeriesData() {
		return this.visibleSeries.flatMap((e) => e.data?.map((t) => ({
			seriesKey: e.key,
			...t
		}))).filter((e) => e);
	}
	#d = /* @__PURE__ */ M(() => {
		if (this.isDefaultSeries) return null;
		let e = F(this.#e).filter((e) => e.color != null);
		return e.length === 0 ? null : Pg().domain(e.map((e) => e.key)).range(e.map((e) => e.color)).unknown(void 0);
	});
	get cScale() {
		return F(this.#d);
	}
	set cScale(e) {
		P(this.#d, e);
	}
	get allSeriesColors() {
		return F(this.#e).map((e) => e.color).filter((e) => e != null);
	}
};
Y(), es(), c_(), du(), gm(), g1(), r1(), X1(), k0(), tv(), c0(), Y_();
var OC = {
	top: 0,
	right: 0,
	bottom: 0,
	left: 0
}, kC = [
	"top",
	"right",
	"bottom",
	"left"
], AC = [];
function jC(e) {
	return e === "auto" || typeof e == "function";
}
var MC = 150, NC = [], [PC, FC, IC] = gt();
function LC(e) {
	return e.column === 0 && e.row === 0;
}
function RC(e) {
	return Object.values(e).every((e) => !e);
}
function zC(e, t) {
	return t === 1 || !e ? e : e.map((e) => e * t);
}
function BC(e, t, n) {
	if (t == null || n == null) return;
	if (typeof e[0] == "string") {
		let r = e.indexOf(t), i = e.indexOf(n) + 1 - r;
		return i <= 0 || e.length === 0 ? void 0 : {
			scale: e.length / i,
			offset: r / e.length
		};
	}
	let r = +e[0], i = +e[1] - r, a = +n - t;
	if (!(a <= 0 || i <= 0)) return {
		scale: i / a,
		offset: (+t - r) / i
	};
}
function VC(e, t, n) {
	if (t !== "x" && t !== "both") return;
	let r = BC(n.xDomain, e.x[0], e.x[1]);
	if (!r) return;
	let i = 0;
	if (t === "both") {
		let t = BC(n.yDomain, e.y[0], e.y[1]);
		t && (i = -t.offset * n.height * r.scale);
	}
	return {
		scale: r.scale,
		translate: {
			x: -r.offset * n.width * r.scale,
			y: i
		}
	};
}
var HC = class e {
	id;
	props;
	#e = /* @__PURE__ */ N();
	get brushXDomain() {
		return F(this.#e);
	}
	set brushXDomain(e) {
		P(this.#e, e, !0);
	}
	#t = /* @__PURE__ */ N();
	get brushYDomain() {
		return F(this.#t);
	}
	set brushYDomain(e) {
		P(this.#t, e, !0);
	}
	#n = /* @__PURE__ */ N();
	get groupXDomain() {
		return F(this.#n);
	}
	set groupXDomain(e) {
		P(this.#n, e, !0);
	}
	#r = /* @__PURE__ */ N();
	get groupYDomain() {
		return F(this.#r);
	}
	set groupYDomain(e) {
		P(this.#r, e, !0);
	}
	geoState;
	#i = /* @__PURE__ */ N(null);
	get transformState() {
		return F(this.#i);
	}
	set transformState(e) {
		P(this.#i, e, !0);
	}
	#a = /* @__PURE__ */ N();
	#o = /* @__PURE__ */ N(null);
	get tooltipState() {
		return F(this.#o);
	}
	set tooltipState(e) {
		P(this.#o, e, !0);
	}
	#s = /* @__PURE__ */ N(null);
	get brushState() {
		return F(this.#s);
	}
	set brushState(e) {
		P(this.#s, e, !0);
	}
	seriesState;
	#c = /* @__PURE__ */ N(100);
	get _containerWidth() {
		return F(this.#c);
	}
	set _containerWidth(e) {
		P(this.#c, e, !0);
	}
	#l = /* @__PURE__ */ N(100);
	get _containerHeight() {
		return F(this.#l);
	}
	set _containerHeight(e) {
		P(this.#l, e, !0);
	}
	#u = /* @__PURE__ */ N(!1);
	get isMounted() {
		return F(this.#u);
	}
	set isMounted(e) {
		P(this.#u, e, !0);
	}
	#d = /* @__PURE__ */ N(!1);
	get isMeasured() {
		return F(this.#d);
	}
	set isMeasured(e) {
		P(this.#d, e, !0);
	}
	_markInfosRaw = [];
	#f = /* @__PURE__ */ N(0);
	get _markInfosVersion() {
		return F(this.#f);
	}
	set _markInfosVersion(e) {
		P(this.#f, e, !0);
	}
	#p = /* @__PURE__ */ N(0);
	get _markInfosPending() {
		return F(this.#p);
	}
	set _markInfosPending(e) {
		P(this.#p, e, !0);
	}
	_nextMarkId = 0;
	get _markInfos() {
		return this._markInfosVersion, this.geoState.props.projection ? this._markInfosRaw.map(({ _id: e, info: t }) => ({
			_id: e,
			info: {
				seriesKey: t.seriesKey,
				color: t.color,
				label: t.label,
				zExtent: t.zExtent
			}
		})) : this._markInfosRaw;
	}
	registerMark(e) {
		return this._addMark(e, () => this._markInfosVersion++);
	}
	_addMark(e, t) {
		let n = ++this._nextMarkId;
		return this._markInfosRaw.push({
			_id: n,
			info: e
		}), t(), () => {
			let e = this._markInfosRaw.findIndex((e) => e._id === n);
			e !== -1 && this._markInfosRaw.splice(e, 1), t();
		};
	}
	registerComponent(e) {
		let { name: t, kind: n, canvasRender: r, markInfo: i, paintByDepth: a } = e, o = IC() ? PC() : null, s = !1, c = o;
		for (; c;) {
			if (c.kind === "composite-mark") {
				s = !0;
				break;
			}
			c = c.parent;
		}
		let l = {
			id: Symbol(t),
			kind: n,
			name: t,
			parent: o,
			children: [],
			canvasRender: r,
			insideCompositeMark: s,
			paintByDepth: a
		};
		o && o.children.push(l), FC(l);
		let u = r ? iC() : null;
		r && (r.deps && dr(() => {
			r.deps?.(), u?.invalidate();
		}), u.invalidate()), dr(() => () => {
			this._removeComponentNode(l), u?.invalidate();
		});
		let d = n0(), f = d != null && !LC(d());
		return !i || s || f || RC(Di(i)) || lr(() => {
			let e = i();
			if (!RC(e)) return Di(() => this._addMark(e, () => this._markInfosPending++));
		}), l;
	}
	_removeComponentNode(e) {
		if (e.parent) {
			let t = e.parent.children.indexOf(e);
			t >= 0 && e.parent.children.splice(t, 1);
		}
	}
	#m = /* @__PURE__ */ N();
	get containerRef() {
		return F(this.#m);
	}
	set containerRef(e) {
		P(this.#m, e, !0);
	}
	_xDomainMotion = null;
	_yDomainMotion = null;
	_xDomainIsDate = !1;
	_yDomainIsDate = !1;
	#h = /* @__PURE__ */ M(() => this.props.meta ?? {});
	get meta() {
		return F(this.#h);
	}
	set meta(e) {
		P(this.#h, e);
	}
	constructor(e, t) {
		this.props = e, t && (this.#ie = t), this.id = e.id ?? Symbol("Chart");
		let n = 0;
		lr(() => {
			let e = this._markInfosPending;
			e !== n && (n = e, Di(() => this._markInfosVersion++));
		});
		let r = !1;
		dr(() => {
			let e = F(this.#se), t = F(this.#le);
			Di(() => {
				let n = !r || !!this.transformState?.dragging;
				if (r = !!e, !e) return;
				!F(this.#ue) && e.motion && P(this.#ue, B_(t, e.motion));
				let i = F(this.#ue);
				i && i.set(t, n ? i.type === "tween" ? { duration: 0 } : { instant: !0 } : void 0);
			});
		}), this.geoState = new _C(() => this.props.geo ?? {}, () => ({
			width: this.width,
			height: this.height
		})), this.facetState = new yC(() => this), this.seriesState = new DC(() => {
			let e = this.props.series;
			if (e) return e;
			let t = this.valueAxis, n = this.#Et, r = Array.isArray(n) ? n.filter((e) => typeof e == "string") : typeof n == "string" ? [n] : [], i = this.props.data != null && (!Array.isArray(this.props.data) || this.props.data.length > 0), a = [];
			for (let { info: e } of this._markInfos) {
				let n = t === "y" ? e.y : t === "z" ? e.z : e.x, o = e.seriesKey ?? (typeof n == "string" ? n : void 0);
				o && (!r.includes(o) || !i && e.data) && (a.some((e) => e.key === o) || a.push({
					key: o,
					color: e.color,
					label: e.label,
					value: n,
					data: e.data
				}));
			}
			return a.length > 0 ? a : NC;
		}, () => {
			let e = this.seriesLayout;
			if (!e || !e.startsWith("stack")) return null;
			let t = this.props.series ?? [], n = this.valueAxis === "x" ? this.props.y : this.props.x;
			return {
				layout: e,
				data: t.some((e) => e.data != null) ? void 0 : Z_(this.props.data),
				keyBy: n,
				valueAccessor: this.#Et,
				groupBy: F(this.#G),
				...this.cGroups ? {
					seriesBy: this.cKey,
					seriesKeys: this.cGroups ?? []
				} : null
			};
		}), lr(() => {
			this.isMounted = !0;
		}), lr(() => {
			this.geoState.chartWidth = this.width, this.geoState.chartHeight = this.height;
		}), lr(() => {
			this.transformState && (this.geoState.transformState = this.transformState);
		}), lr(() => {
			this.isMounted && this.props.onResize?.({
				width: this.width,
				height: this.height,
				containerWidth: this.containerWidth,
				containerHeight: this.containerHeight
			});
		}), lr(() => {
			if (this.isMounted && this.props.debug && (this.props.ssr || typeof window < "u") && this.box) {
				let e = {
					data: this.data,
					flatData: this.flatData,
					boundingBox: this.box,
					activeGetters: this.activeGetters,
					x: this.props.x,
					y: this.props.y,
					z: this.props.z,
					r: this.props.r,
					xScale: this.xScale,
					yScale: this.yScale,
					zScale: this.zScale,
					rScale: this.rScale
				}, t = setTimeout(() => hC(e), 200);
				return () => clearTimeout(t);
			}
		});
		let i = e.motion;
		if (i) {
			let e = G_(i);
			this._xDomainMotion = B_([], e), this._yDomainMotion = B_([], e);
			let t = !1, n = !1;
			lr(() => {
				let e = this._targetXDomain;
				if (!e || e.length < 2) return;
				let n = e[0] instanceof Date;
				this._xDomainIsDate = n;
				let r = n ? e.map((e) => e.getTime()) : [...e];
				if (t) this._xDomainMotion.set(r);
				else {
					t = !0;
					let e = this._xDomainMotion.type === "spring" ? { instant: !0 } : this._xDomainMotion.type === "tween" ? { duration: 0 } : void 0;
					this._xDomainMotion.set(r, e);
				}
			}), lr(() => {
				let e = this._targetYDomain;
				if (!e || e.length < 2) return;
				let t = e[0] instanceof Date;
				this._yDomainIsDate = t;
				let r = t ? e.map((e) => e.getTime()) : [...e];
				if (n) this._yDomainMotion.set(r);
				else {
					n = !0;
					let e = this._yDomainMotion.type === "spring" ? { instant: !0 } : this._yDomainMotion.type === "tween" ? { duration: 0 } : void 0;
					this._yDomainMotion.set(r, e);
				}
			});
		}
	}
	#g = /* @__PURE__ */ M(() => this.props.width ?? this._containerWidth);
	get containerWidth() {
		return F(this.#g);
	}
	set containerWidth(e) {
		P(this.#g, e);
	}
	#_ = /* @__PURE__ */ M(() => this.props.height ?? this._containerHeight);
	get containerHeight() {
		return F(this.#_);
	}
	set containerHeight(e) {
		P(this.#_, e);
	}
	#v = /* @__PURE__ */ M(() => {
		let e = this.props.data;
		return e != null && (!Array.isArray(e) || e.length > 0) ? e : this.seriesState?.visibleSeriesData?.length ? this.seriesState.visibleSeriesData : [];
	});
	#y = /* @__PURE__ */ M(() => {
		if (this.props.c != null) return;
		let e = Z_(F(this.#v))[0];
		if (e == null) return;
		let t;
		for (let { info: n } of this._markInfos) {
			let r = G1(n.color, e);
			if (r != null) {
				if (t != null && t !== r) return;
				t = r;
			}
		}
		return t;
	});
	#b = /* @__PURE__ */ M(() => this.props.c ?? F(this.#y));
	get cChannel() {
		return F(this.#b);
	}
	set cChannel(e) {
		P(this.#b, e);
	}
	#x = /* @__PURE__ */ M(() => {
		if (this.props.c == null) return null;
		let e = this.props.series ?? [];
		if (e.length > 1 || e.length === 1 && e[0].key !== "default" || typeof this.props.c != "string") return null;
		let t = Array.isArray(this.cDomain) ? this.cDomain : null, n = t?.[0];
		return typeof n == "string" || typeof n == "boolean" ? t : null;
	});
	get cGroups() {
		return F(this.#x);
	}
	set cGroups(e) {
		P(this.#x, e);
	}
	#S = /* @__PURE__ */ M(() => {
		let e = this.props.seriesLayout ?? "auto";
		if (e !== "auto") return e;
		let t = Z_(F(this.#v))[0];
		for (let e of [this.props.y, this.props.x]) if (Array.isArray(e) || e != null && t != null && Array.isArray(X_(e)(t))) return "overlap";
		let n = this.props.series ?? [];
		return this.#Et == null && n.length === 0 ? "overlap" : n.length > 1 || this.cGroups != null ? "stackDiverging" : "overlap";
	});
	get seriesLayout() {
		return F(this.#S);
	}
	set seriesLayout(e) {
		P(this.#S, e);
	}
	#C = /* @__PURE__ */ M(() => {
		if (this.seriesState.stackLayout == null) return !1;
		let e = this._markInfos;
		return e.length === 0 ? !this.seriesLayoutAuto : e.some(({ info: e }) => this.#w(e));
	});
	get isStacked() {
		return F(this.#C);
	}
	set isStacked(e) {
		P(this.#C, e);
	}
	#w(e) {
		return !!e.stacks && (e.seriesKey != null || this.seriesState.stacksByCategory) && !(this.seriesLayoutAuto && e.data != null);
	}
	#T = /* @__PURE__ */ M(() => (this.props.seriesLayout ?? "auto") === "auto");
	get seriesLayoutAuto() {
		return F(this.#T);
	}
	set seriesLayoutAuto(e) {
		P(this.#T, e);
	}
	stackAccessorsFor(e) {
		let { seriesKey: t, ownData: n = !1, stacksImplicitly: r = !1 } = e;
		return this.series.stackLayout == null || this.seriesLayoutAuto && (!r || n) || !t && !this.series.stacksByCategory ? null : this.series.getStackAccessors(t);
	}
	areaAccessorsFor(e) {
		let { seriesKey: t, ownData: n } = e, r = this.stackAccessorsFor({
			seriesKey: t,
			ownData: n,
			stacksImplicitly: !0
		});
		if (r) return {
			y0: r.y0,
			y1: r.y1
		};
		let i = this.series.valueAccessor(t);
		if (Array.isArray(i)) return {
			y0: X_(i[0]),
			y1: X_(i[1])
		};
		let [a, o] = Array.isArray(this.config.y) ? this.config.y : [];
		return {
			y0: a === 0 ? (e) => this.y(e)[0] : () => this.props.yBaseline ?? Jl(this.yScale.domain()),
			y1: i ? X_(i) : o === 1 ? (e) => this.y(e)[1] : this.y
		};
	}
	stackedValue(e, t, n) {
		return e == null || !this.isStacked ? n : this.series.getStackValueAt(e, t)?.[1] ?? n;
	}
	#E = /* @__PURE__ */ M(() => this.cGroups ? (e) => this.c(e) : () => null);
	get cKey() {
		return F(this.#E);
	}
	set cKey(e) {
		P(this.#E, e);
	}
	#D = /* @__PURE__ */ M(() => {
		let e = F(this.#v), t = this.seriesState?.selectedKeys;
		return !this.cGroups || !t || t.isEmpty() || !Array.isArray(e) ? e : e.filter((e) => t.isSelected(this.c(e)));
	});
	get data() {
		return F(this.#D);
	}
	set data(e) {
		P(this.#D, e);
	}
	#O = /* @__PURE__ */ M(() => {
		let e = this.props.flatData ?? this.data, t = [], n = /* @__PURE__ */ new Set();
		for (let { info: e } of this._markInfos) {
			if (!e.data || n.has(e.data)) continue;
			n.add(e.data);
			let r = e.seriesKey ?? (typeof e.y == "string" ? e.y : void 0);
			r && this.seriesState?.series.some((t) => t.key === r && t.data === e.data) || t.push(...e.data);
		}
		return t.length === 0 ? e : [...e, ...t];
	});
	get flatData() {
		return F(this.#O);
	}
	set flatData(e) {
		P(this.#O, e);
	}
	#k = /* @__PURE__ */ M(() => this.props.xScale ? this.props.xScale : this.props.xInterval ? a_() : this.props.bandPadding != null && this.valueAxis === "y" ? Fg().padding(this.props.bandPadding) : p1(this.brushXDomain ?? this.props.xDomain ?? this.groupXDomain, this.flatData, this.x));
	get _xScaleProp() {
		return F(this.#k);
	}
	set _xScaleProp(e) {
		P(this.#k, e);
	}
	#A = /* @__PURE__ */ M(() => this.props.yScale ? this.props.yScale : this.props.yInterval ? a_() : this.props.bandPadding != null && this.valueAxis === "x" ? Fg().padding(this.props.bandPadding) : p1(this.brushYDomain ?? this.props.yDomain ?? this.groupYDomain, this.flatData, this.y));
	get _yScaleProp() {
		return F(this.#A);
	}
	set _yScaleProp(e) {
		P(this.#A, e);
	}
	#j = /* @__PURE__ */ M(() => this.props.zScale ?? p1(this.props.zDomain, this.flatData, this.props.z));
	get _zScaleProp() {
		return F(this.#j);
	}
	set _zScaleProp(e) {
		P(this.#j, e);
	}
	#M = /* @__PURE__ */ M(() => this.props.rScale ?? t_());
	get _rScaleProp() {
		return F(this.#M);
	}
	set _rScaleProp(e) {
		P(this.#M, e);
	}
	#N = /* @__PURE__ */ M(() => this.props.xRange ? this.props.xRange : this.props.radial ? [0, 2 * Math.PI] : void 0);
	get xRangeProp() {
		return F(this.#N);
	}
	set xRangeProp(e) {
		P(this.#N, e);
	}
	#P = /* @__PURE__ */ M(() => this.props.yRange ?? (this.props.radial ? ({ height: e }) => [0, e / 2] : void 0));
	get yRangeProp() {
		return F(this.#P);
	}
	set yRangeProp(e) {
		P(this.#P, e);
	}
	#F = /* @__PURE__ */ M(() => {
		if (F(this.#Ne)?.mode === "domain" && (F(this.#Ne).axis === "x" || F(this.#Ne).axis === "both") && Q(this._xScaleProp) && this.width > 0) {
			let { scale: e, translate: t } = F(this.#Ne);
			return [t.x, t.x + this.width * e];
		}
		return this.xRangeProp;
	});
	get _xScaleRange() {
		return F(this.#F);
	}
	set _xScaleRange(e) {
		P(this.#F, e);
	}
	#I = /* @__PURE__ */ M(() => {
		if (F(this.#Ne)?.mode === "domain" && (F(this.#Ne).axis === "y" || F(this.#Ne).axis === "both") && Q(this._yScaleProp) && this.height > 0) {
			let { scale: e, translate: t } = F(this.#Ne);
			return [t.y, t.y + this.height * e];
		}
		return this.yRangeProp;
	});
	get _yScaleRange() {
		return F(this.#I);
	}
	set _yScaleRange(e) {
		P(this.#I, e);
	}
	#L = /* @__PURE__ */ M(() => !Q(this._yScaleProp) && !a1(this._yScaleProp));
	get yReverse() {
		return F(this.#L);
	}
	set yReverse(e) {
		P(this.#L, e);
	}
	resolveAccessor(e) {
		let t = e === "x" ? this.props.x : this.props.y;
		if (t) return h1(t);
		if (this.valueAxis === e && this.seriesState && !this.seriesState.isDefaultSeries) return X_(this.seriesState.series.map((e) => e.value ?? e.key));
		let n = [];
		for (let { info: t } of this._markInfos) {
			let r = e === "x" ? t.x : t.y;
			typeof r == "string" && !n.includes(r) && n.push(r);
		}
		return n.length > 0 ? X_(n.length === 1 ? n[0] : n) : h1(t);
	}
	#R = /* @__PURE__ */ M(() => this.resolveAccessor("x"));
	get x() {
		return F(this.#R);
	}
	set x(e) {
		P(this.#R, e);
	}
	#z = /* @__PURE__ */ M(() => this.resolveAccessor("y"));
	get y() {
		return F(this.#z);
	}
	set y(e) {
		P(this.#z, e);
	}
	#B = /* @__PURE__ */ M(() => h1(this.props.z));
	get z() {
		return F(this.#B);
	}
	set z(e) {
		P(this.#B, e);
	}
	#V = /* @__PURE__ */ M(() => h1(this.props.r));
	get r() {
		return F(this.#V);
	}
	set r(e) {
		P(this.#V, e);
	}
	#H = /* @__PURE__ */ M(() => X_(this.cChannel));
	get c() {
		return F(this.#H);
	}
	set c(e) {
		P(this.#H, e);
	}
	#U = /* @__PURE__ */ M(() => h1(this.props.x1));
	get x1() {
		return F(this.#U);
	}
	set x1(e) {
		P(this.#U, e);
	}
	#W = /* @__PURE__ */ M(() => h1(this.props.y1));
	get y1() {
		return F(this.#W);
	}
	set y1(e) {
		P(this.#W, e);
	}
	#G = /* @__PURE__ */ M(() => {
		let e = this.facetState.enabled ? this.facetState : null, t = this.props.x1 == null ? this.props.y1 == null ? null : this.y1 : this.x1, n = this.valueAxis === "z" ? this.y : null;
		if (e || t || n) return (r) => JSON.stringify([
			e ? vC(e.x?.(r), e.y?.(r)) : null,
			t ? t(r) ?? null : null,
			n ? n(r) ?? null : null
		]);
	});
	#K = /* @__PURE__ */ M(() => oC(Mt(this.props.extents ?? {})));
	get filteredExtents() {
		return F(this.#K);
	}
	set filteredExtents(e) {
		P(this.#K, e);
	}
	#q = /* @__PURE__ */ M(() => ({
		x: this.x,
		y: this.y,
		z: this.z,
		r: this.r
	}));
	get activeGetters() {
		return F(this.#q);
	}
	set activeGetters(e) {
		P(this.#q, e);
	}
	#J = /* @__PURE__ */ M(() => {
		let e = this.props.padding;
		if (e === "auto" || typeof e == "function") return kC;
		if (typeof e != "object" || !e) return AC;
		let t = kC.filter((t) => jC(e[t]));
		return t.length ? t : AC;
	});
	get autoPaddingSides() {
		return F(this.#J);
	}
	set autoPaddingSides(e) {
		P(this.#J, e);
	}
	#Y = /* @__PURE__ */ new Map();
	#X = /* @__PURE__ */ N(null);
	#Z;
	_reportAutoPadding(e, t) {
		let n = this.#Y.get(e);
		if (t) {
			if (n && kC.every((e) => n[e] === t[e])) return;
			this.#Y.set(e, { ...t });
		} else if (!this.#Y.delete(e)) return;
		clearTimeout(this.#Z);
		let r = this.#Q(), i = Di(() => F(this.#X));
		!r || !i ? P(this.#X, r, !0) : (kC.some((e) => r[e] > i[e]) && P(this.#X, Object.fromEntries(kC.map((e) => [e, Math.max(i[e], r[e])])), !0), kC.some((e) => r[e] < i[e]) && (this.#Z = setTimeout(() => {
			P(this.#X, this.#Q(), !0);
		}, MC)));
	}
	#Q() {
		let e = [...this.#Y.values()];
		return e.length ? Object.fromEntries(kC.map((t) => [t, Math.max(0, ...e.map((e) => e[t]))])) : null;
	}
	#$ = /* @__PURE__ */ M(() => {
		let e = this.props.padding, t = !this.props.children, n = this.props.axis ?? !!t, r = !this.props.radial && n ? Q_({
			axis: n,
			legend: this.props.legend
		}) : void 0, i = this.autoPaddingSides;
		if (i !== AC) {
			let t = F(this.#X), n = typeof e == "object" ? e : {}, a = { ...OC };
			for (let o of kC) {
				let s = typeof e == "object" ? n[o] : e;
				if (!i.includes(o)) {
					a[o] = s ?? 0;
					continue;
				}
				let c = t?.[o] ?? r?.[o] ?? 0;
				o === "bottom" && t && this.props.legend && (c += Q_({
					axis: "y",
					legend: !0
				}).bottom), a[o] = typeof s == "function" ? s(c) : c;
			}
			return a;
		}
		return e ??= r, e ??= {}, typeof e == "number" ? {
			...OC,
			top: e,
			right: e,
			bottom: e,
			left: e
		} : {
			...OC,
			...e
		};
	});
	get padding() {
		return F(this.#$);
	}
	set padding(e) {
		P(this.#$, e);
	}
	#ee = /* @__PURE__ */ M(() => {
		let e = this.padding.top, t = this.containerWidth - this.padding.right, n = this.containerHeight - this.padding.bottom, r = this.padding.left, i = t - r, a = n - e;
		return this.props.verbose === !0 && (i <= 0 && this.isMounted === !0 && console.warn(`[LayerChart] Target div has zero or negative width (${i}). Did you forget to set an explicit width in CSS on the container?`), a <= 0 && this.isMounted === !0 && console.warn(`[LayerChart] Target div has zero or negative height (${a}). Did you forget to set an explicit width in CSS on the container?`)), {
			top: e,
			left: r,
			bottom: n,
			right: t,
			width: i,
			height: a
		};
	});
	get box() {
		return F(this.#ee);
	}
	set box(e) {
		P(this.#ee, e);
	}
	facetState;
	get facet() {
		return this.facetState;
	}
	#te = /* @__PURE__ */ M(() => this.facetState.enabled && this.tooltip.mode === "facet" && this.seriesState.isDefaultSeries);
	get facetBand() {
		return F(this.#te);
	}
	set facetBand(e) {
		P(this.#te, e);
	}
	#ne = /* @__PURE__ */ M(() => this.facetState.width);
	get width() {
		return F(this.#ne);
	}
	set width(e) {
		P(this.#ne, e);
	}
	#re = /* @__PURE__ */ M(() => this.facetState.height);
	get height() {
		return F(this.#re);
	}
	set height(e) {
		P(this.#re, e);
	}
	#ie = c2;
	#ae = /* @__PURE__ */ M(() => Y0(this.props.view === void 0 ? this.#ie.view : this.props.view));
	get view() {
		return F(this.#ae);
	}
	set view(e) {
		P(this.#ae, e);
	}
	#oe = /* @__PURE__ */ M(() => this.view?.type === "isometric" ? this.view.isometric : null);
	get isometric() {
		return F(this.#oe);
	}
	set isometric(e) {
		P(this.#oe, e);
	}
	#se = /* @__PURE__ */ M(() => this.view?.options ?? null);
	#ce = /* @__PURE__ */ M(() => !!this.view && !!this.props.transform?.mode && this.props.transform.mode !== "none" && (!this.props.geo?.projection || this.props.transform.mode === "canvas"));
	get viewTransform() {
		return F(this.#ce);
	}
	set viewTransform(e) {
		P(this.#ce, e);
	}
	get isometricTransform() {
		return this.viewTransform && !!this.isometric;
	}
	#le = /* @__PURE__ */ M(() => {
		let e = F(this.#se) ?? {}, t = this.view?.type === "isometric" ? {
			rotate: -45,
			tilt: O0
		} : gC;
		return {
			rotate: e.rotate ?? t.rotate,
			tilt: e.tilt ?? t.tilt
		};
	});
	#ue = /* @__PURE__ */ N(null);
	get viewAngles() {
		return F(this.#ue)?.current ?? F(this.#le);
	}
	get isometricAngles() {
		return this.viewAngles;
	}
	get viewRotation() {
		let e = this.viewTransform ? this.transformState?.rotation : null;
		return e ? {
			rotate: e.x,
			tilt: e.y
		} : this.viewAngles;
	}
	#de = /* @__PURE__ */ M(() => {
		let e = this.isometric, t = this.view?.type === "isometric" ? this.view.options : null;
		return !e || !t ? null : (t = {
			...t,
			...this.viewRotation
		}, typeof t.aspect == "number" ? t : {
			...t,
			aspect: e.autoIsometricAspect({
				scale: this._xScaleProp,
				domain: this._baseXDomain
			}, {
				scale: this._yScaleProp,
				domain: this._baseYDomain
			})
		});
	});
	isometricPivot(e, t, n, r) {
		let i = this.isometric, a = F(this.#de);
		return !i || !a ? n : i.isometricPivot({
			options: a,
			box: this.box,
			footprint: F(this.#fe),
			depthAt: (e) => this.#ye(e)
		}, e, t, n, r);
	}
	#fe = /* @__PURE__ */ M(() => this.props.radial ? "disc" : "rect");
	#pe = /* @__PURE__ */ M(() => {
		let e = F(this.#de);
		return !e || !this.isometric ? null : this.isometric.fitIsometricFloor(e, this.box.width, this.box.height, {
			footprint: F(this.#fe),
			depthAt: (e) => this.#ye(e)
		});
	});
	get isometricFloor() {
		return F(this.#pe);
	}
	set isometricFloor(e) {
		P(this.#pe, e);
	}
	#me = /* @__PURE__ */ M(() => {
		let e = this.view;
		return !e || e.type === "isometric" ? null : e.camera.floor(e.options, {
			box: this.box,
			radial: !!this.props.radial,
			projected: !!this.props.geo?.projection,
			x: () => ({
				scale: this._xScaleProp,
				domain: this._baseXDomain
			}),
			y: () => ({
				scale: this._yScaleProp,
				domain: this._baseYDomain
			})
		});
	});
	#he = /* @__PURE__ */ M(() => this.isometricFloor ?? F(this.#me) ?? {
		width: this.box.width,
		height: this.box.height
	});
	get plot() {
		return F(this.#he);
	}
	set plot(e) {
		P(this.#he, e);
	}
	#ge = /* @__PURE__ */ N(null);
	get _viewFloorMatrix() {
		return F(this.#ge);
	}
	set _viewFloorMatrix(e) {
		P(this.#ge, e, !0);
	}
	#_e = /* @__PURE__ */ N(null);
	get _viewTurnRate() {
		return F(this.#_e);
	}
	set _viewTurnRate(e) {
		P(this.#_e, e, !0);
	}
	#ve = /* @__PURE__ */ M(() => {
		let e = F(this.#de);
		return !e || !this.isometric ? null : this.isometric.createIsometricMatrix(e, this.plot, this.box, {
			depth: this.zDepth,
			footprint: F(this.#fe)
		});
	});
	get isometricMatrix() {
		return F(this.#ve);
	}
	set isometricMatrix(e) {
		P(this.#ve, e);
	}
	#ye(e) {
		if (!F(this.#xe)) return 0;
		let t = this.props.zRange, n = (typeof t == "function" ? t(e) : t ?? [0, Math.min(e.width, e.height) / 2]).filter((e) => typeof e == "number");
		return n.length ? Math.max(0, ...n) : 0;
	}
	#be = /* @__PURE__ */ M(() => {
		let e = F(this.#de);
		return e && this.isometric ? this.isometric.isometricLift(e) : null;
	});
	get isometricLift() {
		return F(this.#be);
	}
	set isometricLift(e) {
		P(this.#be, e);
	}
	backToFront(e, t) {
		let n = [...e], r = this.isometricMatrix;
		if (!r) return n;
		let i = new Map(n.map((e) => {
			let [n, i] = t(e);
			return [e, r.b * n + r.d * i];
		}));
		return n.sort((e, t) => i.get(e) - i.get(t));
	}
	#xe = /* @__PURE__ */ M(() => this.props.z != null || this.props.zRange != null);
	#Se = /* @__PURE__ */ M(() => {
		if (!F(this.#xe)) return 0;
		let e = this.zScale.range().filter((e) => typeof e == "number");
		return e.length ? Math.max(0, ...e) : 0;
	});
	get zDepth() {
		return F(this.#Se);
	}
	set zDepth(e) {
		P(this.#Se, e);
	}
	#Ce = /* @__PURE__ */ M(() => {
		let e = this.isometricMatrix, t = this.transform;
		if (t.mode !== "canvas") return e;
		let { scale: n, translate: r } = t, i = {
			a: n,
			b: 0,
			c: 0,
			d: n,
			e: r.x,
			f: r.y
		};
		return e ? S0(i, e) : i;
	});
	layerMatrix({ ignoreTransform: e = !1, center: t = !1 } = {}) {
		let n = e ? null : F(this.#Ce), r = t === !0 || t === "x" ? this.width / 2 : 0, i = t === !0 || t === "y" ? this.height / 2 : 0;
		if (!r && !i) return n;
		let a = {
			a: 1,
			b: 0,
			c: 0,
			d: 1,
			e: r,
			f: i
		};
		return n ? S0(n, a) : a;
	}
	#we = /* @__PURE__ */ M(() => {
		let e = {
			x: {
				scale: this._xScaleProp,
				sort: this.props.xDomainSort
			},
			y: {
				scale: this._yScaleProp,
				sort: this.props.yDomainSort
			},
			z: {
				scale: this._zScaleProp,
				sort: this.props.zDomainSort
			},
			r: {
				scale: this._rScaleProp,
				sort: this.props.rDomainSort
			}
		}, t = oC(this.activeGetters, this.filteredExtents), n = Object.fromEntries(Object.keys(t).map((t) => [t, e[t]]));
		return Object.keys(t).length > 0 ? {
			...Py(this.flatData, t, n),
			...this.filteredExtents
		} : {};
	});
	get extents() {
		return F(this.#we);
	}
	set extents(e) {
		P(this.#we, e);
	}
	_computeTransformDomain(e, t, n, r) {
		if (e.length < 2 || r <= 0) return e;
		let i = e[0], a = e[1], o = i instanceof Date;
		if (!o && typeof i != "number") return e;
		let s = o ? i.getTime() : i, c = (o ? a.getTime() : a) - s;
		if (!isFinite(c) || c === 0) return e;
		let l = -t / n / r, u = (r - t) / n / r, d = s + l * c, f = s + u * c;
		return o ? [new Date(d), new Date(f)] : [d, f];
	}
	_autoBaseline(e) {
		let t = this.props.valueAxis;
		if (t != null && this.props.bandPadding != null && t === e) return a1(e === "x" ? this._xScaleProp : this._yScaleProp) ? void 0 : 0;
	}
	#Te(e) {
		let t = this.seriesState;
		if (!t || t.isDefaultSeries) return [];
		let n = e === "x" ? this.props.x : this.props.y, r = [];
		for (let e of t.visibleSeries) {
			let t = X_(e.value ?? n ?? e.key);
			for (let n of e.data ?? Z_(this.data)) {
				let e = t(n);
				if (Array.isArray(e)) for (let t of e) t != null && r.push(t);
				else e != null && r.push(e);
			}
		}
		return r;
	}
	#Ee = /* @__PURE__ */ M(() => this.#Te("x"));
	#De = /* @__PURE__ */ M(() => this.#Te("y"));
	resolveDomain(e) {
		let t = e === "x" ? this.brushXDomain : this.brushYDomain, n = e === "x" ? this.props.xDomain : this.props.yDomain, r = e === "x" ? this.groupXDomain : this.groupYDomain, i = t ?? (n === void 0 ? r : n), a = e === "x" ? this.props.xInterval : this.props.yInterval, o = e === "x" ? this.props.xBaseline : this.props.yBaseline, s = o === void 0 ? this._autoBaseline(e) : o, c = e === "x" ? this.props.x : this.props.y;
		if (i !== void 0) return i;
		if (this.valueAxis === e && this.seriesState) {
			if (this.isStacked) {
				let t = this._markInfos, n = this.seriesState.getStackedValues(Z_(this.data)), r = [];
				for (let { info: n } of t) {
					if (this.#w(n)) continue;
					let t = e === "y" ? n.y : n.x;
					if (!t) continue;
					let i = n.data ?? Z_(this.data);
					r.push(...i.flatMap(X_(t)));
				}
				let i = r.length ? [...n, ...r].filter((e) => e != null) : n;
				if (i.length > 0) return Nl(i);
			}
			if (!this.seriesState.isDefaultSeries) {
				let t = F(e === "x" ? this.#Ee : this.#De), n = [];
				for (let { info: t } of this._markInfos) {
					if (!t.data) continue;
					let r = t.seriesKey ?? (typeof t.y == "string" ? t.y : void 0);
					if (r && this.seriesState.visibleSeries.some((e) => e.key === r && e.data === t.data)) continue;
					let i = (e === "y" ? t.y : t.x) ?? c;
					i && n.push(...t.data.flatMap(X_(i)));
				}
				let r = n.length ? [...t, ...n].filter((e) => e != null) : t;
				if (r.length > 0) return s == null ? Nl(r) : [Jl([s, Jl(r)]), ql([s, ql(r)])];
			}
		}
		if (a != null && Array.isArray(this.data) && this.data.length > 0) {
			let e = X_(c)(this.data[this.data.length - 1]);
			return [null, a.offset(e)];
		}
		if (s != null && Array.isArray(this.data)) {
			let e = this.data.flatMap(X_(c));
			return [Jl([s, Jl(e)]), ql([s, ql(e)])];
		}
	}
	#Oe = /* @__PURE__ */ M(() => this.resolveDomain("x"));
	get _xDomain() {
		return F(this.#Oe);
	}
	set _xDomain(e) {
		P(this.#Oe, e);
	}
	#ke = /* @__PURE__ */ M(() => this.resolveDomain("y"));
	get _yDomain() {
		return F(this.#ke);
	}
	set _yDomain(e) {
		P(this.#ke, e);
	}
	#Ae = /* @__PURE__ */ M(() => Ey("x", this.extents, this._xDomain));
	get _baseXDomain() {
		return F(this.#Ae);
	}
	set _baseXDomain(e) {
		P(this.#Ae, e);
	}
	#je = /* @__PURE__ */ M(() => Ey("y", this.extents, this._yDomain));
	get _baseYDomain() {
		return F(this.#je);
	}
	set _baseYDomain(e) {
		P(this.#je, e);
	}
	#Me = /* @__PURE__ */ M(() => {
		let e = F(this.#a) ?? (this.props.transform?.initialDomain ? {
			brush: {
				x: this.props.transform.initialDomain.x ?? [null, null],
				y: this.props.transform.initialDomain.y ?? [null, null]
			},
			axis: this.props.transform.axis ?? "x"
		} : void 0);
		if (e) return VC(e.brush, e.axis, {
			xDomain: this._baseXDomain,
			yDomain: this._baseYDomain,
			width: this.width,
			height: this.height
		});
	});
	get _initialTransform() {
		return F(this.#Me);
	}
	set _initialTransform(e) {
		P(this.#Me, e);
	}
	#Ne = /* @__PURE__ */ M(() => {
		if (this.transformState) return this.transformState;
		let e = this.props.transform, t = this._initialTransform;
		if (e && t) return {
			mode: e.mode ?? "none",
			axis: e.axis ?? "both",
			scale: t.scale,
			translate: t.translate
		};
	});
	#Pe(e, t) {
		let n = e === "x" ? this._baseXDomain : this._baseYDomain, r = F(this.#Ne);
		if (r?.mode !== "domain" || r.axis !== e && r.axis !== "both") return n;
		let i = e === "x" ? this.width : this.height;
		if (!(i > 0)) return n;
		let a = t === "target" && this.transformState ? this.transformState : null, o = a ? a.targetScale : r.scale, s = a ? a.targetTranslate : r.translate;
		return this._computeTransformDomain(n, s[e], o, i);
	}
	#Fe = /* @__PURE__ */ M(() => this.#Pe("x", "current"));
	get _targetXDomain() {
		return F(this.#Fe);
	}
	set _targetXDomain(e) {
		P(this.#Fe, e);
	}
	#Ie = /* @__PURE__ */ M(() => this.#Pe("y", "current"));
	get _targetYDomain() {
		return F(this.#Ie);
	}
	set _targetYDomain(e) {
		P(this.#Ie, e);
	}
	#Le = /* @__PURE__ */ M(() => this.#Pe("x", "target"));
	get _transformTargetXDomain() {
		return F(this.#Le);
	}
	set _transformTargetXDomain(e) {
		P(this.#Le, e);
	}
	#Re = /* @__PURE__ */ M(() => this.#Pe("y", "target"));
	get _transformTargetYDomain() {
		return F(this.#Re);
	}
	set _transformTargetYDomain(e) {
		P(this.#Re, e);
	}
	#ze = /* @__PURE__ */ M(() => {
		if (this._xDomainMotion) {
			let e = this._xDomainMotion.current;
			return this._xDomainIsDate ? e.map((e) => new Date(e)) : e;
		}
		return this._targetXDomain;
	});
	get xDomain() {
		return F(this.#ze);
	}
	set xDomain(e) {
		P(this.#ze, e);
	}
	#Be = /* @__PURE__ */ M(() => {
		if (this._yDomainMotion) {
			let e = this._yDomainMotion.current;
			return this._yDomainIsDate ? e.map((e) => new Date(e)) : e;
		}
		return this._targetYDomain;
	});
	get yDomain() {
		return F(this.#Be);
	}
	set yDomain(e) {
		P(this.#Be, e);
	}
	#Ve = /* @__PURE__ */ M(() => {
		if (this.props.zDomain === void 0 && this.valueAxis === "z" && this.isStacked) {
			let e = this.seriesState.getStackedValues(Z_(this.data));
			if (e.length > 0) {
				let [t, n] = Nl(e);
				return [Math.min(0, t), Math.max(0, n)];
			}
		}
		let e = Ey("z", this.extents, this.props.zDomain);
		if (this.props.zDomain !== void 0) return e;
		let t = F(this.#He);
		if (!Array.isArray(e) || e.length !== 2) return t ? [Math.min(0, t[0]), Math.max(0, t[1])] : e;
		let [n, r] = e;
		return typeof n != "number" || typeof r != "number" ? e : [Math.min(0, n, t?.[0] ?? n), Math.max(0, r, t?.[1] ?? r)];
	});
	get zDomain() {
		return F(this.#Ve);
	}
	set zDomain(e) {
		P(this.#Ve, e);
	}
	#He = /* @__PURE__ */ M(() => {
		let e = null;
		for (let { info: t } of this._markInfos) {
			let n = t.zExtent;
			n && (e = e ? [Math.min(e[0], n[0]), Math.max(e[1], n[1])] : [n[0], n[1]]);
		}
		return e;
	});
	#Ue = /* @__PURE__ */ M(() => Ey("r", this.extents, this.props.rDomain));
	get rDomain() {
		return F(this.#Ue);
	}
	set rDomain(e) {
		P(this.#Ue, e);
	}
	#We(e) {
		let t = Z_(this.data).map(e);
		return t.length > 0 && typeof t[0] == "number" ? Nl(t) : Mu(t);
	}
	#Ge(e) {
		if (!Array.isArray(e)) return e;
		let t = new Set(this.seriesState.series.map((e) => e.key));
		if (t.size === 0) return e;
		let n = new Set(this.seriesState.visibleSeries.map((e) => e.key));
		return e.filter((e) => !t.has(e) || n.has(e));
	}
	#Ke = /* @__PURE__ */ M(() => {
		if (this.props.x1Domain) return this.#Ge(this.props.x1Domain);
		if (this.x1) return this.#We(this.x1);
		if (this.seriesLayout === "group" && this.valueAxis === "y") return this.seriesState.visibleSeries.map((e) => e.key);
	});
	get x1Domain() {
		return F(this.#Ke);
	}
	set x1Domain(e) {
		P(this.#Ke, e);
	}
	#qe = /* @__PURE__ */ M(() => {
		if (this.props.y1Domain) return this.#Ge(this.props.y1Domain);
		if (this.y1) return this.#We(this.y1);
		if (this.seriesLayout === "group" && this.valueAxis === "x") return this.seriesState.visibleSeries.map((e) => e.key);
	});
	get y1Domain() {
		return F(this.#qe);
	}
	set y1Domain(e) {
		P(this.#qe, e);
	}
	#Je = /* @__PURE__ */ M(() => {
		if (this.props.cDomain) return this.props.cDomain;
		let e = Z_(F(this.#v)).map(this.c);
		return e.length > 0 && typeof e[0] == "number" ? Nl(e) : Mu(e);
	});
	get cDomain() {
		return F(this.#Je);
	}
	set cDomain(e) {
		P(this.#Je, e);
	}
	#Ye = /* @__PURE__ */ M(() => Mt(this.props.xPadding));
	get snappedPadding() {
		return F(this.#Ye);
	}
	set snappedPadding(e) {
		P(this.#Ye, e);
	}
	#Xe = /* @__PURE__ */ M(() => {
		let e = this.isometricFloor;
		return !e || !this.box.width || !this.box.height ? 1 : Math.max(e.width / this.box.width, e.height / this.box.height);
	});
	get floorScale() {
		return F(this.#Xe);
	}
	set floorScale(e) {
		P(this.#Xe, e);
	}
	#Ze = /* @__PURE__ */ M(() => zC(this.snappedPadding, this.floorScale));
	#Qe = /* @__PURE__ */ M(() => zC(this.props.yPadding, this.floorScale));
	#$e = /* @__PURE__ */ M(() => Mt(this.extents));
	get snappedExtents() {
		return F(this.#$e);
	}
	set snappedExtents(e) {
		P(this.#$e, e);
	}
	#et = /* @__PURE__ */ M(() => Oy("x", {
		scale: this._xScaleProp,
		domain: this.xDomain,
		padding: F(this.#Ze),
		nice: this.xNice,
		reverse: this.props.xReverse ?? !1,
		percentRange: this.props.percentRange ?? !1,
		range: this._xScaleRange,
		height: this.height,
		width: this.width,
		extents: this.snappedExtents
	}));
	get xScale() {
		return F(this.#et);
	}
	set xScale(e) {
		P(this.#et, e);
	}
	#tt = /* @__PURE__ */ M(() => Ky(this.x, this.xScale));
	get xGet() {
		return F(this.#tt);
	}
	set xGet(e) {
		P(this.#tt, e);
	}
	#nt = /* @__PURE__ */ M(() => Oy("y", {
		scale: this._yScaleProp,
		domain: this.yDomain,
		padding: F(this.#Qe),
		nice: this.yNice,
		reverse: this.yReverse,
		percentRange: this.props.percentRange ?? !1,
		range: this._yScaleRange,
		height: this.height,
		width: this.width,
		extents: this.filteredExtents
	}));
	get yScale() {
		return F(this.#nt);
	}
	set yScale(e) {
		P(this.#nt, e);
	}
	#rt = /* @__PURE__ */ M(() => Ky(this.y, this.yScale));
	get yGet() {
		return F(this.#rt);
	}
	set yGet(e) {
		P(this.#rt, e);
	}
	#it = /* @__PURE__ */ M(() => Oy("x", {
		scale: this._xScaleProp,
		domain: this._baseXDomain,
		padding: F(this.#Ze),
		nice: this.xNice,
		reverse: this.props.xReverse ?? !1,
		percentRange: this.props.percentRange ?? !1,
		range: this.xRangeProp,
		height: this.height,
		width: this.width,
		extents: this.snappedExtents
	}));
	get baseXScale() {
		return F(this.#it);
	}
	set baseXScale(e) {
		P(this.#it, e);
	}
	#at = /* @__PURE__ */ M(() => Oy("y", {
		scale: this._yScaleProp,
		domain: this._baseYDomain,
		padding: F(this.#Qe),
		nice: this.yNice,
		reverse: this.yReverse,
		percentRange: this.props.percentRange ?? !1,
		range: this.yRangeProp,
		height: this.height,
		width: this.width,
		extents: this.filteredExtents
	}));
	get baseYScale() {
		return F(this.#at);
	}
	set baseYScale(e) {
		P(this.#at, e);
	}
	#ot = /* @__PURE__ */ M(() => Oy("z", {
		scale: this._zScaleProp,
		domain: this.zDomain,
		padding: this.props.zPadding,
		nice: this.props.zNice ?? !1,
		reverse: this.props.zReverse ?? !1,
		percentRange: this.props.percentRange ?? !1,
		range: this.props.zRange,
		height: this.height,
		width: this.width,
		extents: this.filteredExtents
	}));
	get zScale() {
		return F(this.#ot);
	}
	set zScale(e) {
		P(this.#ot, e);
	}
	#st = /* @__PURE__ */ M(() => Ky(this.z, this.zScale));
	get zGet() {
		return F(this.#st);
	}
	set zGet(e) {
		P(this.#st, e);
	}
	#ct = /* @__PURE__ */ M(() => this.valueAxis === "z" ? this.stackAccessorsFor({ stacksImplicitly: !0 })?.value ?? null : null);
	heightOf(e, t) {
		if (Array.isArray(t)) return t;
		if (t != null) return [0, V1(t, e, this.zScale, 0)];
		let n = F(this.#ct)?.(e) ?? this.z(e), r = (e) => Number(this.zScale(Number(e) || 0)) || 0;
		return Array.isArray(n) ? [r(n[0]), r(n[1])] : [0, r(n)];
	}
	#lt = /* @__PURE__ */ M(() => Oy("r", {
		scale: this._rScaleProp,
		domain: this.rDomain,
		padding: this.props.rPadding,
		nice: this.props.rNice ?? !1,
		reverse: this.props.rReverse ?? !1,
		percentRange: this.props.percentRange ?? !1,
		range: this.props.rRange,
		height: this.height,
		width: this.width,
		extents: this.filteredExtents
	}));
	get rScale() {
		return F(this.#lt);
	}
	set rScale(e) {
		P(this.#lt, e);
	}
	#ut = /* @__PURE__ */ M(() => Ky(this.r, this.rScale));
	get rGet() {
		return F(this.#ut);
	}
	set rGet(e) {
		P(this.#ut, e);
	}
	#dt = /* @__PURE__ */ M(() => {
		if (this.props.x1Range) return f1(this.props.x1Scale ?? p1(this.props.x1Domain, this.flatData, this.props.x1), this.x1Domain, this.props.x1Range, {
			xScale: this.xScale,
			width: this.width,
			height: this.height
		});
		if (this.seriesLayout === "group" && this.valueAxis === "y" && this.x1Domain) {
			let e = this.props.groupPadding ?? 0;
			return f1(Fg().padding(e), this.x1Domain, ({ xScale: e }) => [0, e.bandwidth()], {
				xScale: this.xScale,
				width: this.width,
				height: this.height
			});
		}
		return null;
	});
	get x1Scale() {
		return F(this.#dt);
	}
	set x1Scale(e) {
		P(this.#dt, e);
	}
	#ft = /* @__PURE__ */ M(() => this.x1 ? Ky(this.x1, this.x1Scale) : null);
	get x1Get() {
		return F(this.#ft);
	}
	set x1Get(e) {
		P(this.#ft, e);
	}
	#pt = /* @__PURE__ */ M(() => {
		if (this.props.y1Range) return f1(this.props.y1Scale ?? p1(this.props.y1Domain, this.flatData, this.props.y1), this.y1Domain, this.props.y1Range, {
			yScale: this.yScale,
			width: this.width,
			height: this.height
		});
		if (this.seriesLayout === "group" && this.valueAxis === "x" && this.y1Domain) {
			let e = this.props.groupPadding ?? 0;
			return f1(Fg().padding(e), this.y1Domain, ({ yScale: e }) => [0, e.bandwidth()], {
				yScale: this.yScale,
				width: this.width,
				height: this.height
			});
		}
		return null;
	});
	get y1Scale() {
		return F(this.#pt);
	}
	set y1Scale(e) {
		P(this.#pt, e);
	}
	#mt = /* @__PURE__ */ M(() => this.y1 ? Ky(this.y1, this.y1Scale) : null);
	get y1Get() {
		return F(this.#mt);
	}
	set y1Get(e) {
		P(this.#mt, e);
	}
	#ht = /* @__PURE__ */ M(() => this.props.cScale || this.props.cRange ? f1(this.props.cScale ?? Pg(), this.cDomain, this.props.cRange, {
		width: this.width,
		height: this.height
	}) : this.seriesState?.cScale ?? null);
	get cScale() {
		return F(this.#ht);
	}
	set cScale(e) {
		P(this.#ht, e);
	}
	#gt = /* @__PURE__ */ M(() => (e) => this.cScale?.(this.c(e)));
	get cGet() {
		return F(this.#gt);
	}
	set cGet(e) {
		P(this.#gt, e);
	}
	#_t = /* @__PURE__ */ M(() => this.xScale.domain());
	get xDomainPossiblyNice() {
		return F(this.#_t);
	}
	set xDomainPossiblyNice(e) {
		P(this.#_t, e);
	}
	#vt = /* @__PURE__ */ M(() => this.yScale.domain());
	get yDomainPossiblyNice() {
		return F(this.#vt);
	}
	set yDomainPossiblyNice(e) {
		P(this.#vt, e);
	}
	#yt = /* @__PURE__ */ M(() => this.zScale.domain());
	get zDomainPossiblyNice() {
		return F(this.#yt);
	}
	set zDomainPossiblyNice(e) {
		P(this.#yt, e);
	}
	#bt = /* @__PURE__ */ M(() => this.rScale.domain());
	get rDomainPossiblyNice() {
		return F(this.#bt);
	}
	set rDomainPossiblyNice(e) {
		P(this.#bt, e);
	}
	#xt = /* @__PURE__ */ M(() => F(this.#Ne)?.mode === "domain" && (F(this.#Ne).axis === "x" || F(this.#Ne).axis === "both") && Q(this._xScaleProp) ? l1(this.baseXScale) : l1(this.xScale));
	get xRange() {
		return F(this.#xt);
	}
	set xRange(e) {
		P(this.#xt, e);
	}
	#St = /* @__PURE__ */ M(() => F(this.#Ne)?.mode === "domain" && (F(this.#Ne).axis === "y" || F(this.#Ne).axis === "both") && Q(this._yScaleProp) ? l1(this.baseYScale) : l1(this.yScale));
	get yRange() {
		return F(this.#St);
	}
	set yRange(e) {
		P(this.#St, e);
	}
	#Ct = /* @__PURE__ */ M(() => l1(this.zScale));
	get zRange() {
		return F(this.#Ct);
	}
	set zRange(e) {
		P(this.#Ct, e);
	}
	#wt = /* @__PURE__ */ M(() => l1(this.rScale));
	get rRange() {
		return F(this.#wt);
	}
	set rRange(e) {
		P(this.#wt, e);
	}
	#Tt = /* @__PURE__ */ M(() => this.width / this.height);
	get aspectRatio() {
		return F(this.#Tt);
	}
	set aspectRatio(e) {
		P(this.#Tt, e);
	}
	get percentRange() {
		return this.props.percentRange ?? !1;
	}
	get xNice() {
		return this.props.xNice === void 0 ? this.props.valueAxis === "x" : this.props.xNice;
	}
	get yNice() {
		return this.props.yNice === void 0 ? this.props.valueAxis === "y" : this.props.yNice;
	}
	get zNice() {
		return this.props.zNice ?? !1;
	}
	get rNice() {
		return this.props.rNice ?? !1;
	}
	get xDomainSort() {
		return this.props.xDomainSort ?? !1;
	}
	get yDomainSort() {
		return this.props.yDomainSort ?? !1;
	}
	get zDomainSort() {
		return this.props.zDomainSort ?? !1;
	}
	get rDomainSort() {
		return this.props.rDomainSort ?? !1;
	}
	get xReverse() {
		return this.props.xReverse ?? !1;
	}
	get zReverse() {
		return this.props.zReverse ?? !1;
	}
	get rReverse() {
		return this.props.rReverse ?? !1;
	}
	get xPadding() {
		return this.props.xPadding;
	}
	get yPadding() {
		return this.props.yPadding;
	}
	get zPadding() {
		return this.props.zPadding;
	}
	get rPadding() {
		return this.props.rPadding;
	}
	get cRange() {
		return this.props.cRange;
	}
	get x1Range() {
		return this.props.x1Range;
	}
	get y1Range() {
		return this.props.y1Range;
	}
	get xInterval() {
		return this.props.xInterval ?? null;
	}
	get yInterval() {
		return this.props.yInterval ?? null;
	}
	get radial() {
		return this.props.radial ?? !1;
	}
	get #Et() {
		let e = this.valueAxis;
		return e === "y" ? this.props.y : e === "z" ? this.props.z : this.props.x;
	}
	get valueAxis() {
		return this.props.valueAxis ?? (this.props.yScale && Q(this.props.yScale) ? "x" : (this.props.xScale && Q(this.props.xScale), "y"));
	}
	static #Dt = {
		x: 0,
		y: 0,
		data: null,
		series: [],
		config: {},
		isHoveringTooltipArea: !1,
		isHoveringTooltipContent: !1,
		mode: "manual",
		show: () => {},
		hide: () => {}
	};
	static #Ot = {
		mode: "none",
		scale: 1,
		translate: {
			x: 0,
			y: 0
		},
		moving: !1,
		dragging: !1,
		setScale: () => {},
		setTranslate: () => {},
		setScrollMode: () => {},
		reset: () => {},
		zoomIn: () => {},
		zoomOut: () => {},
		zoomTo: () => {},
		scaleTo: () => {},
		translateCenter: () => {}
	};
	static #kt = {
		series: [],
		visibleSeries: [],
		highlightKey: null,
		highlightSource: null,
		setHighlight: () => {},
		isVisible: () => !0,
		isHighlighted: () => !1,
		isDefaultSeries: !0,
		allSeriesData: [],
		allSeriesColors: [],
		cScale: null,
		selectedKeys: {
			current: [],
			isEmpty: () => !0,
			isSelected: () => !1
		}
	};
	static #At = {
		x: [null, null],
		y: [null, null],
		active: !1,
		axis: "x",
		handleSize: 0,
		range: {
			x: 0,
			y: 0,
			width: 0,
			height: 0
		},
		reset: () => {},
		selectAll: () => {},
		move: () => {},
		contains: () => !0
	};
	get tooltip() {
		return this.tooltipState ?? e.#Dt;
	}
	get geo() {
		return this.geoState;
	}
	get brush() {
		return this.brushState ?? e.#At;
	}
	get transform() {
		return this.transformState ?? e.#Ot;
	}
	get series() {
		return this.seriesState ?? e.#kt;
	}
	zoomToBrush(e, t = "x") {
		if (!this.transformState) {
			P(this.#a, {
				brush: e,
				axis: t
			}, !0);
			return;
		}
		let n = VC(e, t, {
			xDomain: this._baseXDomain,
			yDomain: this._baseYDomain,
			width: this.width,
			height: this.height
		});
		if (!n) return;
		this.transform.setScale(n.scale);
		let r = this.transform.targetScale ?? n.scale, i = n.scale === 0 ? 1 : r / n.scale;
		this.transform.setTranslate({
			x: n.translate.x * i,
			y: n.translate.y * i
		});
	}
	get config() {
		return {
			x: this.props.x,
			y: this.props.y,
			z: this.props.z,
			r: this.props.r,
			c: this.props.c,
			x1: this.props.x1,
			y1: this.props.y1,
			xDomain: this._xDomain,
			yDomain: this._yDomain,
			zDomain: this.props.zDomain,
			rDomain: this.props.rDomain,
			x1Domain: this.props.x1Domain,
			y1Domain: this.props.y1Domain,
			cDomain: this.props.cDomain,
			xRange: this.props.xRange,
			yRange: this.props.yRange,
			zRange: this.props.zRange,
			rRange: this.props.rRange,
			cRange: this.props.cRange,
			x1Range: this.props.x1Range,
			y1Range: this.props.y1Range
		};
	}
};
// node_modules/layerchart/dist/states/brush.svelte.js
function UC(e, t) {
	if (e[0] == null || e[1] == null || typeof e[0] != "string") return e;
	let n = t.indexOf(e[0]), r = t.indexOf(e[1]);
	return n === -1 || r === -1 ? e : t.slice(n, r + 1);
}
function WC(e) {
	return e.length > 0 && typeof e[0] == "string";
}
function GC(e, t, n) {
	return n.indexOf(e) <= n.indexOf(t) ? e : t;
}
function KC(e, t, n) {
	return n.indexOf(e) >= n.indexOf(t) ? e : t;
}
function qC(e, t, n, r) {
	let i = r.indexOf(e), a = r.indexOf(t), o = r.indexOf(n);
	return i === -1 || i < a ? t : i > o ? n : e;
}
var JC, YC = t((() => {
	Y(), gm(), du(), r1(), JC = class {
		ctx;
		#e = /* @__PURE__ */ N(Gi([null, null]));
		get x() {
			return F(this.#e);
		}
		set x(e) {
			P(this.#e, e, !0);
		}
		#t = /* @__PURE__ */ N(Gi([null, null]));
		get y() {
			return F(this.#t);
		}
		set y(e) {
			P(this.#t, e, !0);
		}
		#n = /* @__PURE__ */ N();
		get active() {
			return F(this.#n);
		}
		set active(e) {
			P(this.#n, e, !0);
		}
		#r = /* @__PURE__ */ N("x");
		get axis() {
			return F(this.#r);
		}
		set axis(e) {
			P(this.#r, e, !0);
		}
		#i = /* @__PURE__ */ N(0);
		get handleSize() {
			return F(this.#i);
		}
		set handleSize(e) {
			P(this.#i, e, !0);
		}
		#a = /* @__PURE__ */ N();
		get minExtent() {
			return F(this.#a);
		}
		set minExtent(e) {
			P(this.#a, e, !0);
		}
		#o = /* @__PURE__ */ N();
		get maxExtent() {
			return F(this.#o);
		}
		set maxExtent(e) {
			P(this.#o, e, !0);
		}
		#s = /* @__PURE__ */ N();
		get constrain() {
			return F(this.#s);
		}
		set constrain(e) {
			P(this.#s, e, !0);
		}
		#c = /* @__PURE__ */ N(!0);
		get constrainToDomain() {
			return F(this.#c);
		}
		set constrainToDomain(e) {
			P(this.#c, e, !0);
		}
		constructor(e, t) {
			this.ctx = e, this.x = t?.x ?? [null, null], this.y = t?.y ?? [null, null], this.active = t?.active, this.axis = t?.axis ?? "x", this.minExtent = t?.minExtent, this.maxExtent = t?.maxExtent, this.constrain = t?.constrain, this.constrainToDomain = t?.constrainToDomain ?? !0;
		}
		get xDomainMin() {
			return this.ctx?.baseXScale.domain()[0];
		}
		get xDomainMax() {
			return this.ctx?.baseXScale.domain().at(-1);
		}
		get yDomainMin() {
			return this.ctx?.baseYScale.domain()[0];
		}
		get yDomainMax() {
			return this.ctx?.baseYScale.domain().at(-1);
		}
		get range() {
			if (!this.ctx) return {
				x: 0,
				y: 0,
				width: 0,
				height: 0
			};
			let e = this.ctx.xScale.bandwidth?.() ?? 0, t = this.ctx.yScale.bandwidth?.() ?? 0, n = this.ctx.xScale(this.x?.[0]), r = this.ctx.xScale(this.x?.[1]) + e, i = this.ctx.yScale(this.y?.[1]), a = this.ctx.yScale(this.y?.[0]) + t;
			return {
				x: this.axis === "both" || this.axis === "x" ? n : 0,
				y: this.axis === "both" || this.axis === "y" ? i : 0,
				width: this.axis === "both" || this.axis === "x" ? r - n : this.ctx.width,
				height: this.axis === "both" || this.axis === "y" ? a - i : this.ctx.height
			};
		}
		contains(e) {
			return zS(this, e);
		}
		reset() {
			this.active = !1, this.x = [null, null], this.y = [null, null];
		}
		selectAll() {
			this.active = !0, this.x = [this.xDomainMin, this.xDomainMax], this.y = [this.yDomainMin, this.yDomainMax], this._applyConstraints({
				x: this.xDomainMin,
				y: this.yDomainMin
			});
		}
		move(e) {
			"x" in e && (this.x = e.x ?? [null, null]), "y" in e && (this.y = e.y ?? [null, null]), this._applyConstraints({
				x: this.x[0],
				y: this.y[0]
			});
			let t = this.x[0] != null && this.x[1] != null, n = this.y[0] != null && this.y[1] != null;
			this.active = this.axis === "x" ? t : this.axis === "y" ? n : t || n;
		}
		setRange(e, t) {
			this.active = !0;
			let n = this.ctx?.baseXScale.domain() ?? [], r = this.ctx?.baseYScale.domain() ?? [];
			this.x = WC(n) ? [qC(GC(e.x, t.x, n), this.xDomainMin, this.xDomainMax, n), qC(KC(e.x, t.x, n), this.xDomainMin, this.xDomainMax, n)] : [Xp(Jl([e.x, t.x]), this.xDomainMin, this.xDomainMax), Xp(ql([e.x, t.x]), this.xDomainMin, this.xDomainMax)], this.y = WC(r) ? [qC(GC(e.y, t.y, r), this.yDomainMin, this.yDomainMax, r), qC(KC(e.y, t.y, r), this.yDomainMin, this.yDomainMax, r)] : [Xp(Jl([e.y, t.y]), this.yDomainMin, this.yDomainMax), Xp(ql([e.y, t.y]), this.yDomainMin, this.yDomainMax)], this._applyConstraints({
				x: e.x,
				y: e.y
			});
		}
		moveRange(e, t) {
			let n = this.ctx?.baseXScale.domain() ?? [], r = this.ctx?.baseYScale.domain() ?? [];
			if (WC(n)) {
				let r = n.indexOf(e.value.x), i = n.indexOf(t.x), a = n.indexOf(e.x[0]), o = n.indexOf(e.x[1]), s = Math.max(-a, Math.min(n.length - 1 - o, i - r));
				this.x = [n[a + s], n[o + s]];
			} else {
				let n = Xp(t.x - e.value.x, this.xDomainMin - +e.x[0], this.xDomainMax - +e.x[1]);
				this.x = [qv(e.x[0], n), qv(e.x[1], n)];
			}
			if (WC(r)) {
				let n = r.indexOf(e.value.y), i = r.indexOf(t.y), a = r.indexOf(e.y[0]), o = r.indexOf(e.y[1]), s = Math.max(-a, Math.min(r.length - 1 - o, i - n));
				this.y = [r[a + s], r[o + s]];
			} else {
				let n = Xp(t.y - e.value.y, this.yDomainMin - +e.y[0], this.yDomainMax - +e.y[1]);
				this.y = [qv(e.y[0], n), qv(e.y[1], n)];
			}
			this._applyConstraints({
				x: null,
				y: null
			});
		}
		adjustEdge(e, t, n) {
			let r = this.ctx?.baseXScale.domain() ?? [], i = this.ctx?.baseYScale.domain() ?? [], a = WC(r), o = WC(i), s = (e) => a ? qC(e, this.xDomainMin, this.xDomainMax, r) : Xp(e, this.xDomainMin, this.xDomainMax), c = (e) => o ? qC(e, this.yDomainMin, this.yDomainMax, i) : Xp(e, this.yDomainMin, this.yDomainMax), l = (e, t) => a ? r.indexOf(e) < r.indexOf(t) : e < +t, u = (e, t) => a ? r.indexOf(e) > r.indexOf(t) : e > +t, d = (e, t) => o ? i.indexOf(e) < i.indexOf(t) : e < +t, f = (e, t) => o ? i.indexOf(e) > i.indexOf(t) : e > +t;
			switch (e) {
				case "top":
					this.y = [c(d(n.y, t.y[0]) ? n.y : t.y[0]), c(d(n.y, t.y[0]) ? t.y[0] : n.y)];
					break;
				case "bottom":
					this.y = [c(f(n.y, t.y[1]) ? t.y[1] : n.y), c(f(n.y, t.y[1]) ? n.y : t.y[1])];
					break;
				case "left":
					this.x = [s(u(n.x, t.x[1]) ? t.x[1] : n.x), s(u(n.x, t.x[1]) ? n.x : t.x[1])];
					break;
				case "right": this.x = [s(l(n.x, t.x[0]) ? n.x : t.x[0]), s(l(n.x, t.x[0]) ? t.x[0] : n.x)];
			}
			switch (e) {
				case "left":
					this._applyConstraints({ x: t.x[1] });
					break;
				case "right":
					this._applyConstraints({ x: t.x[0] });
					break;
				case "top":
					this._applyConstraints({ y: t.y[0] });
					break;
				case "bottom": this._applyConstraints({ y: t.y[1] });
			}
		}
		_anchorIndex(e, t) {
			if (t == null) return null;
			let n = t?.valueOf?.() ?? t;
			return (e[0]?.valueOf?.() ?? e[0]) === n ? 0 : (e[1]?.valueOf?.() ?? e[1]) === n ? 1 : null;
		}
		_clampExtent(e, t, n) {
			let r = this.minExtent?.[e], i = this.maxExtent?.[e];
			if (r == null && i == null || t[0] == null || t[1] == null) return t;
			let a = (e === "x" ? this.ctx?.baseXScale : this.ctx?.baseYScale)?.domain() ?? [], o = e === "x" ? this.xDomainMin : this.yDomainMin, s = e === "x" ? this.xDomainMax : this.yDomainMax, c = this._anchorIndex(t, n);
			if (WC(a)) {
				let e = a.indexOf(t[0]), n = a.indexOf(t[1]);
				if (e === -1 || n === -1) return t;
				e > n && ([e, n] = [n, e]);
				let o = n - e + 1;
				if (i != null && o > i) {
					if (c === 1) e = n - (i - 1);
					else if (c === 0) n = e + (i - 1);
					else {
						let t = o - i;
						e += Math.ceil(t / 2), n -= Math.floor(t / 2);
					}
				} else if (r != null && o < r) {
					if (c === 1) e = n - (r - 1);
					else if (c === 0) n = e + (r - 1);
					else {
						let t = r - o;
						e -= Math.floor(t / 2), n += Math.ceil(t / 2);
					}
				}
				let s = a.length - 1;
				return e < 0 && (n += -e, e = 0), n > s && (e -= n - s, n = s), e = Math.max(0, e), n = Math.min(s, n), [a[e], a[n]];
			}
			let l = t[0], u = t[1], d = +u - l;
			if (i != null && d > i) {
				if (c === 1) l = qv(u, -i);
				else if (c === 0) u = qv(l, i);
				else {
					let e = (d - i) / 2;
					l = qv(l, e), u = qv(u, -e);
				}
			} else if (r != null && d < r) {
				if (c === 1) l = qv(u, -r);
				else if (c === 0) u = qv(l, r);
				else {
					let e = (r - d) / 2;
					l = qv(l, -e), u = qv(u, e);
				}
				o != null && +l < +o && (u = qv(u, +o - l), l = o), s != null && +u > +s && (l = qv(l, +s - u), u = s), l = Xp(l, o, s), u = Xp(u, o, s);
			}
			return [l, u];
		}
		_clampToDomain(e, t) {
			if (t[0] == null || t[1] == null) return t;
			let n = (e === "x" ? this.ctx?.baseXScale : this.ctx?.baseYScale)?.domain() ?? [], r = e === "x" ? this.xDomainMin : this.yDomainMin, i = e === "x" ? this.xDomainMax : this.yDomainMax;
			return WC(n) ? [qC(t[0], r, i, n), qC(t[1], r, i, n)] : [Xp(t[0], r, i), Xp(t[1], r, i)];
		}
		_applyConstraints(e) {
			if ("x" in e && this.x[0] != null && this.x[1] != null && (this.x = this._clampExtent("x", [this.x[0], this.x[1]], e.x)), "y" in e && this.y[0] != null && this.y[1] != null && (this.y = this._clampExtent("y", [this.y[0], this.y[1]], e.y)), this.constrain) {
				let e = this.constrain({
					x: this.x,
					y: this.y
				});
				this.x = e.x, this.y = e.y;
			}
			this.constrainToDomain && (this.x = this._clampToDomain("x", this.x), this.y = this._clampToDomain("y", this.y));
		}
		syncFromExternal(e, t) {
			let n = e ?? [null, null], r = t ?? [null, null];
			$_(this.x[0], n[0]) && $_(this.x[1], n[1]) || (this.x = n), $_(this.y[0], r[0]) && $_(this.y[1], r[1]) || (this.y = r);
			let i = e != null && e[0] != null && e[1] != null && (!$_(e[0], this.xDomainMin) || !$_(e[1], this.xDomainMax)), a = t != null && t[0] != null && t[1] != null && (!$_(t[0], this.yDomainMin) || !$_(t[1], this.yDomainMax)), o = this.axis === "x" ? i : this.axis === "y" ? a : i || a;
			this.active !== o && (this.active = o);
		}
	};
}));
// node_modules/layerchart/dist/states/transform.svelte.js
function XC(e) {
	return e === "domain" ? "scale" : "none";
}
var ZC, QC, $C = t((() => {
	Y(), es(), Y_(), gm(), k0(), ZC = {
		x: 0,
		y: 0
	}, QC = class {
		ctx;
		#e = /* @__PURE__ */ N("none");
		get mode() {
			return F(this.#e);
		}
		set mode(e) {
			P(this.#e, e, !0);
		}
		axis;
		processTranslate;
		disablePointer;
		clickDistance;
		initialTranslate;
		initialScale;
		onTransform;
		processRotate;
		pivotRotate;
		dragSwitchKey;
		ondragstart;
		ondragend;
		scrollActivationKey;
		scaleExtent;
		translateExtent;
		rotationExtent;
		rotateExtent;
		tiltExtent;
		constrain;
		inertia;
		pinch;
		#t = /* @__PURE__ */ N("translate");
		get drag() {
			return F(this.#t);
		}
		set drag(e) {
			P(this.#t, e, !0);
		}
		#n = /* @__PURE__ */ N(null);
		get initialRotation() {
			return F(this.#n);
		}
		set initialRotation(e) {
			P(this.#n, e, !0);
		}
		#r = /* @__PURE__ */ N(!1);
		get pointerDown() {
			return F(this.#r);
		}
		set pointerDown(e) {
			P(this.#r, e, !0);
		}
		#i = /* @__PURE__ */ N(!1);
		get dragging() {
			return F(this.#i);
		}
		set dragging(e) {
			P(this.#i, e, !0);
		}
		#a = /* @__PURE__ */ N(!1);
		get pinching() {
			return F(this.#a);
		}
		set pinching(e) {
			P(this.#a, e, !0);
		}
		#o = /* @__PURE__ */ N("none");
		get scrollMode() {
			return F(this.#o);
		}
		set scrollMode(e) {
			P(this.#o, e, !0);
		}
		#s = /* @__PURE__ */ N(Gi({
			x: 0,
			y: 0
		}));
		get startPoint() {
			return F(this.#s);
		}
		set startPoint(e) {
			P(this.#s, e, !0);
		}
		#c = /* @__PURE__ */ N(Gi({
			x: 0,
			y: 0
		}));
		get startTranslate() {
			return F(this.#c);
		}
		set startTranslate(e) {
			P(this.#c, e, !0);
		}
		startRotation = {
			x: 0,
			y: 0
		};
		_dragging = "translate";
		_suppressClick = !1;
		_dragEndedAt = -1e400;
		_pointerSamples = [];
		_pointers = /* @__PURE__ */ new Map();
		_pinchStart = null;
		_translate;
		_scale;
		_rotation;
		_translating;
		_scaling;
		constructor(e, t = {}) {
			this.ctx = e, this.mode = t.mode ?? "none", this.axis = t.axis ?? "both", this.processTranslate = t.processTranslate, this.disablePointer = t.disablePointer ?? !1, this.clickDistance = t.clickDistance ?? 10, this.initialTranslate = t.initialTranslate ?? ZC, this.initialScale = t.initialScale ?? 1, this.onTransform = t.onTransform ?? (() => {}), this.initialRotation = t.initialRotation ?? null, this.processRotate = t.processRotate, this.pivotRotate = t.pivotRotate, this.drag = t.drag ?? "translate", this.dragSwitchKey = t.dragSwitchKey ?? "shift", this.ondragstart = t.ondragstart ?? (() => {}), this.ondragend = t.ondragend ?? (() => {}), this.scrollActivationKey = t.scrollActivationKey, this.scaleExtent = t.scaleExtent, this.translateExtent = t.translateExtent, this.rotationExtent = t.rotationExtent, this.rotateExtent = t.rotateExtent, this.tiltExtent = t.tiltExtent, this.constrain = t.constrain, this.pinch = t.pinch ?? !0;
			let n = t.inertia;
			this.inertia = n === !0 ? {
				enabled: !0,
				decay: .99,
				minVelocity: .1,
				maxVelocity: 1e400,
				velocityWindow: 160
			} : typeof n == "object" ? {
				enabled: !0,
				decay: n.decay ?? .99,
				minVelocity: n.minVelocity ?? .1,
				maxVelocity: n.maxVelocity ?? 1e400,
				velocityWindow: n.velocityWindow ?? 160
			} : {
				enabled: !1,
				decay: .99,
				minVelocity: .1,
				maxVelocity: 1e400,
				velocityWindow: 160
			}, this.scrollMode = t.scrollMode ?? XC(this.mode);
			let r = G_(t.motion);
			this._translate = B_(this.initialTranslate, r), this._scale = B_(this.initialScale, r), this._rotation = B_(this.initialRotation ?? {
				x: 0,
				y: 0
			}, r), this._translating = V_(), this._scaling = V_(), lr(() => {
				let e = this._scale.current, t = this._translate.current;
				this._rotation.current, Di(() => {
					this.onTransform({
						scale: e,
						translate: t,
						rotation: this.rotation
					});
				});
			});
		}
		_applyTranslate(e, t, n, r) {
			if (this.processTranslate) return this.processTranslate(e, t, n, r);
			if (this.mode === "domain") {
				let i = this.#l();
				return i && ({x: n, y: r} = b0({
					...i,
					e: 0,
					f: 0
				}, {
					x: n,
					y: r
				})), this.axis === "x" ? {
					x: e + n,
					y: 0
				} : this.axis === "y" ? {
					x: 0,
					y: t - r
				} : {
					x: e + n,
					y: t - r
				};
			}
			return {
				x: e + n,
				y: t + r
			};
		}
		_clampScale(e) {
			return this.scaleExtent && (e = Math.max(this.scaleExtent[0], Math.min(this.scaleExtent[1], e))), e;
		}
		_clampTranslate(e) {
			let { x: t, y: n } = e;
			if (this.translateExtent) {
				let [[e, r], [i, a]] = this.translateExtent;
				t = Math.max(e, Math.min(i, t)), n = Math.max(r, Math.min(a, n));
			}
			return {
				x: t,
				y: n
			};
		}
		_applyConstraints(e, t) {
			if (e = this._clampScale(e), t = this._clampTranslate(t), this.constrain) {
				let n = this.constrain({
					scale: e,
					translate: t,
					rotation: this.rotation
				});
				e = n.scale, t = n.translate;
			}
			return {
				scale: e,
				translate: t
			};
		}
		_constrainRotation(e) {
			let [[t, n], [r, i]] = this.rotationExtent ?? [[-1e400, -1e400], [1e400, 1e400]], [a, o] = this.rotateExtent ?? [t, r], [s, c] = this.tiltExtent ?? [n, i];
			return e = {
				x: Math.max(a, Math.min(o, e.x)),
				y: Math.max(s, Math.min(c, e.y))
			}, this.constrain && (e = this.constrain({
				scale: this._scale.current,
				translate: this._translate.current,
				rotation: e
			}).rotation ?? e), e;
		}
		_instantMotion(e) {
			return e.type === "spring" ? { instant: !0 } : e.type === "tween" ? { duration: 0 } : void 0;
		}
		#l() {
			let e = this.mode === "domain" ? this.ctx?.isometricMatrix ?? this.ctx?._viewFloorMatrix : null;
			return e ? x0(e) : null;
		}
		_domainPoint(e) {
			if (!this.ctx || this.mode !== "domain") return e;
			let { top: t, left: n } = this.ctx.padding, r = this.#l();
			if (r) {
				let i = b0(r, {
					x: e.x - n,
					y: e.y - t
				});
				e = {
					x: i.x + n,
					y: i.y + t
				};
			}
			return this.axis === "x" ? e : {
				x: e.x,
				y: t + this.ctx.height - (e.y - t)
			};
		}
		get moving() {
			return this.dragging || this.pinching || this._translating.current || this._scaling.current;
		}
		get targetScale() {
			return this._scale.target;
		}
		get targetTranslate() {
			return this._translate.target;
		}
		get scale() {
			return this._scale.current;
		}
		set scale(e) {
			this.setScale(e);
		}
		get translate() {
			return this._translate.current;
		}
		get rotation() {
			return this.initialRotation ? this._rotation.current : null;
		}
		setRotation(e, t) {
			this._rotation.set(e, t);
		}
		resetRotation({ instant: e = !1 } = {}) {
			this.initialRotation && (e ? this._rotation.set(this.initialRotation, this._instantMotion(this._rotation)) : this._rotation.target = this.initialRotation);
		}
		set translate(e) {
			this.setTranslate(e);
		}
		setScrollMode(e) {
			this.scrollMode = e;
		}
		reset({ instant: e = !1 } = {}) {
			this.resetRotation({ instant: e }), e ? (this._translate.set(this.initialTranslate, this._instantMotion(this._translate)), this._scale.set(this.initialScale, this._instantMotion(this._scale))) : (this._translate.target = this.initialTranslate, this._scale.target = this.initialScale);
		}
		#u(e) {
			return {
				x: e.padding.left + e.box.width / 2,
				y: e.padding.top + e.box.height / 2
			};
		}
		zoomIn() {
			this.ctx && this.scaleTo(1.25, this.#u(this.ctx));
		}
		zoomOut() {
			this.ctx && this.scaleTo(.8, this.#u(this.ctx));
		}
		translateCenter() {
			if (this.mode === "canvas" && this.ctx) {
				let e = this._scale.target;
				this._translate.target = {
					x: this.ctx.box.width / 2 * (1 - e),
					y: this.ctx.box.height / 2 * (1 - e)
				};
			} else this._translate.target = {
				x: 0,
				y: 0
			};
		}
		zoomTo(e, t) {
			if (!this.ctx) return;
			let n = t ? Math.min(this.ctx.width / t.width, this.ctx.height / t.height) : 1;
			n = this._clampScale(n);
			let r = {
				x: this.ctx.width / 2 - e.x * n,
				y: this.ctx.height / 2 - e.y * n
			}, i = this._applyConstraints(n, r);
			this._translate.target = i.translate, t && (this._scale.target = i.scale);
		}
		setTranslate(e, t) {
			let n = this._applyConstraints(this._scale.current, e);
			this._translating.handle(this._translate.set(n.translate, t));
		}
		setScale(e, t) {
			let n = this._clampScale(e);
			this._scaling.handle(this._scale.set(n, t));
		}
		scaleTo(e, t, n = void 0) {
			if (!this.ctx) return;
			t = this._domainPoint(t);
			let r = this._scale.current, i = this._clampScale(this._scale.current * e);
			if (this.setScale(i, n), !this.processTranslate) {
				let e = {
					x: (t.x - this.ctx.padding.left - this._translate.current.x) / r,
					y: (t.y - this.ctx.padding.top - this._translate.current.y) / r
				}, a = {
					x: t.x - this.ctx.padding.left - e.x * i,
					y: t.y - this.ctx.padding.top - e.y * i
				};
				this.mode === "domain" && (this.axis === "x" && (a.y = 0), this.axis === "y" && (a.x = 0)), this.setTranslate(a, n);
			}
		}
		_capturePointer(e) {
			try {
				e.currentTarget?.setPointerCapture(e.pointerId);
			} catch {}
		}
		_pinchPoints() {
			if (this._pointers.size < 2) return null;
			let [e, t] = [...this._pointers.values()];
			return [e, t];
		}
		_pinchDistance(e, t) {
			let n = t.x - e.x, r = t.y - e.y;
			if (this.mode === "domain") {
				if (this.axis === "x") return Math.abs(n);
				if (this.axis === "y") return Math.abs(r);
			}
			return Math.hypot(n, r);
		}
		_startPinch() {
			let e = this._pinchPoints();
			if (!e) return;
			let t = this._pinchDistance(e[0], e[1]);
			t !== 0 && (this._pinchStart = {
				distance: t,
				midpoint: {
					x: (e[0].x + e[1].x) / 2,
					y: (e[0].y + e[1].y) / 2
				},
				scale: this._scale.current,
				translate: this._translate.current
			}, this.pinching = !0, this.pointerDown = !0, this.dragging = !0, this._pointerSamples = []);
		}
		_endPinch() {
			this._pinchStart = null, this.pinching = !1;
		}
		_updatePinch() {
			let e = this._pinchStart, t = this._pinchPoints();
			if (!e || !t || !this.ctx) return;
			let n = this._pinchDistance(t[0], t[1]);
			if (n === 0) return;
			let r = {
				x: (t[0].x + t[1].x) / 2,
				y: (t[0].y + t[1].y) / 2
			}, i = this._clampScale(e.scale * (n / e.distance));
			this.setScale(i, this._instantMotion(this._scale));
			let a = this._instantMotion(this._translate);
			if (this.processTranslate) this.setTranslate(this._applyTranslate(e.translate.x, e.translate.y, r.x - e.midpoint.x, r.y - e.midpoint.y), a);
			else {
				let t = this._domainPoint(e.midpoint), n = this._domainPoint(r), o = {
					x: (t.x - this.ctx.padding.left - e.translate.x) / e.scale,
					y: (t.y - this.ctx.padding.top - e.translate.y) / e.scale
				}, s = {
					x: n.x - this.ctx.padding.left - o.x * i,
					y: n.y - this.ctx.padding.top - o.y * i
				};
				this.mode === "domain" && (this.axis === "x" && (s.y = 0), this.axis === "y" && (s.x = 0)), this.setTranslate(s, a);
			}
		}
		onPointerDown(e) {
			if (this.mode === "none" || this.disablePointer) return;
			if (e.preventDefault(), this._pointers.set(e.pointerId, Gp(e)), this.pinch && this._pointers.size >= 2) {
				this._startPinch();
				return;
			}
			this.pointerDown = !0, this.dragging = !1, this._suppressClick = !1, this.startPoint = Gp(e), this.startTranslate = this._translate.current, this.startRotation = this._rotation.current, this._pointerSamples = [];
			let t = this._isKeyHeld(e, this.dragSwitchKey) ? this.drag === "rotate" ? "translate" : "rotate" : this.drag;
			this._dragging = t === "rotate" && this.initialRotation ? "rotate" : "translate", this.ondragstart?.();
		}
		onPointerMove(e) {
			let t = this._pointers.has(e.pointerId) ? Gp(e) : null;
			if (t && this._pointers.set(e.pointerId, t), this.pinch && !this._pinchStart && this._pointers.size >= 2 && this._startPinch(), this._pinchStart) {
				e.preventDefault(), e.stopPropagation(), this._capturePointer(e), this._updatePinch();
				return;
			}
			if (!this.pointerDown || !t) return;
			e.preventDefault();
			let n = t.x - this.startPoint.x, r = t.y - this.startPoint.y;
			if (this.dragging ||= n * n + r * r > this.clickDistance, this.dragging) {
				if (e.stopPropagation(), this._capturePointer(e), this._dragging === "rotate") {
					let { x: e, y: t } = this.startRotation, i = this._constrainRotation(this.processRotate ? this.processRotate(e, t, n, r) : {
						x: e + n,
						y: t + r
					});
					this.setRotation(i, this._instantMotion(this._rotation)), this.pivotRotate && this.setTranslate(this.pivotRotate(this.startRotation, i, this.startTranslate, this._scale.current), this._instantMotion(this._translate));
					return;
				}
				if (this.inertia.enabled) {
					let e = performance.now();
					this._pointerSamples.push({
						x: t.x,
						y: t.y,
						t: e
					});
					let n = e - this.inertia.velocityWindow * 2;
					for (; this._pointerSamples.length > 2 && this._pointerSamples[0].t < n;) this._pointerSamples.shift();
				}
				this.setTranslate(this._applyTranslate(this.startTranslate.x, this.startTranslate.y, n, r), this._instantMotion(this._translate));
			}
		}
		onPointerUp(e) {
			if (this._pointers.delete(e.pointerId), this._pinchStart) {
				if (this._pointers.size >= 2) {
					this._startPinch();
					return;
				}
				this._endPinch();
				let e = [...this._pointers.values()][0];
				if (e) {
					this.startPoint = e, this.startTranslate = this._translate.current, this.startRotation = this._rotation.current, this._pointerSamples = [];
					return;
				}
				this.pointerDown = !1, this.dragging = !1, this._suppressClick = !0, this._dragEndedAt = performance.now(), this.ondragend?.();
				return;
			}
			let t = this.dragging;
			if (this.pointerDown = !1, this.dragging = !1, t && (this._suppressClick = !0, this._dragEndedAt = performance.now()), this.inertia.enabled && t && this._pointerSamples.length >= 2) {
				let e = performance.now() - this.inertia.velocityWindow, t = this._pointerSamples.filter((t) => t.t >= e);
				if (t.length >= 2) {
					let n = 0, r = 0, i = 0;
					for (let a = 1; a < t.length; a++) {
						let o = t[a - 1], s = t[a], c = s.t - o.t;
						if (c <= 0) continue;
						let l = (s.x - o.x) / c, u = (s.y - o.y) / c, d = (s.t - e) / this.inertia.velocityWindow, f = d * d;
						n += l * f, r += u * f, i += f;
					}
					if (i > 0) {
						let e = n / i, t = r / i, a = Math.sqrt(e * e + t * t);
						if (a > this.inertia.maxVelocity) {
							let n = this.inertia.maxVelocity / a;
							e *= n, t *= n, a = this.inertia.maxVelocity;
						}
						if (a > this.inertia.minVelocity) {
							let n = 1 / (1 - this.inertia.decay), r = this._translate.current, i = r.x + e * n, o = r.y + t * n, s = this._translate.type === "tween" ? { duration: Math.min(a * 500, 1200) } : void 0;
							this.setTranslate(this._applyTranslate(r.x, r.y, i - r.x, o - r.y), s);
						}
					}
				}
				this._pointerSamples = [];
			}
			this.ondragend?.();
		}
		onPointerCancel(e) {
			if (this._pointers.delete(e.pointerId), this._pinchStart) {
				if (this._pointers.size >= 2) {
					this._startPinch();
					return;
				}
				this._endPinch();
			}
			let t = [...this._pointers.values()][0];
			t ? (this.startPoint = t, this.startTranslate = this._translate.current, this.startRotation = this._rotation.current, this._pointerSamples = []) : this.pointerDown && (this.pointerDown = !1, this.dragging = !1, this._pointerSamples = [], this.ondragend?.());
		}
		onClickCapture(e) {
			(this.dragging || this._suppressClick) && e.detail !== 0 && e.stopPropagation(), this._suppressClick = !1;
		}
		onDoubleClick(e) {
			if (this.mode === "none" || performance.now() - this._dragEndedAt < 500) return;
			let t = Gp(e);
			this.scaleTo(e.shiftKey ? .5 : 2, t);
		}
		_isActivationKeyHeld(e) {
			return !this.scrollActivationKey || this._isKeyHeld(e, this.scrollActivationKey);
		}
		_isKeyHeld(e, t) {
			switch (t) {
				case "meta": return e.metaKey;
				case "alt": return e.altKey;
				case "control": return e.ctrlKey;
				case "shift": return e.shiftKey;
			}
		}
		onWheel(e) {
			if (this.mode === "none" || this.scrollMode === "none" || !this._isActivationKeyHeld(e)) return;
			e.preventDefault();
			let t = this.startPoint = Gp(e), n = e.ctrlKey, r = this._instantMotion(this._scale);
			if (this.scrollMode === "scale" || n) {
				let n = this.scrollActivationKey === "shift", i = n && Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, a = n ? 0 : e.deltaX, o = -i * (e.deltaMode === 1 ? .05 : e.deltaMode ? 1 : .002) * (e.ctrlKey ? 10 : 1);
				if (this.scaleTo(2 ** o, t, r), this.mode === "domain" && a !== 0) {
					let e = this._translate.current;
					this.setTranslate(this._applyTranslate(e.x, e.y, -a, 0), r);
				}
			} else if (this.scrollMode === "translate") {
				let t = this._translate.current;
				this._translate.set(this._applyTranslate(t.x, t.y, -e.deltaX, -e.deltaY), r).then(() => {}).catch(() => {});
			}
		}
	};
})), ew = /* @__PURE__ */ n({ default: () => tw });
function tw(e, t) {
	k(t, !0);
	let n = J(t, "state", 15), r = J(t, "onwheel", 3, () => {}), i = J(t, "onpointerdown", 3, () => {}), a = J(t, "onpointermove", 3, () => {}), o = J(t, "ontouchmove", 3, () => {}), s = J(t, "onpointerup", 3, () => {}), c = J(t, "onpointercancel", 3, () => {}), l = J(t, "ondblclick", 3, () => {}), u = J(t, "onclickcapture", 3, () => {}), d = J(t, "ref", 15), f = /* @__PURE__ */ K(t, nw), p = {
		mode: t.mode,
		axis: t.axis,
		motion: t.motion,
		processTranslate: t.processTranslate,
		disablePointer: t.disablePointer,
		scrollMode: t.scrollMode,
		clickDistance: t.clickDistance,
		initialTranslate: t.initialTranslate,
		initialScale: t.initialScale,
		onTransform: t.onTransform,
		ondragstart: t.ondragstart,
		ondragend: t.ondragend,
		scaleExtent: t.scaleExtent,
		translateExtent: t.translateExtent,
		rotationExtent: t.rotationExtent,
		rotateExtent: t.rotateExtent,
		tiltExtent: t.tiltExtent,
		constrain: t.constrain,
		inertia: t.inertia,
		pinch: t.pinch,
		scrollActivationKey: t.scrollActivationKey,
		initialRotation: t.initialRotation,
		processRotate: t.processRotate,
		pivotRotate: t.pivotRotate,
		drag: t.drag,
		dragSwitchKey: t.dragSwitchKey
	}, m = /* @__PURE__ */ N(void 0);
	dr(() => {
		d(F(m));
	});
	let h = x1(), g = new QC(h, p);
	dr(() => {
		let e = t.initialTranslate ?? {
			x: 0,
			y: 0
		}, n = t.initialScale ?? 1, r = t.mode ?? "none", i = r !== g.mode;
		g.mode = r;
		let a = e.x !== g.initialTranslate.x || e.y !== g.initialTranslate.y || n !== g.initialScale;
		g.initialTranslate = e, g.initialScale = n, i ? (g.reset({ instant: !0 }), t.scrollMode === void 0 && (g.scrollMode = XC(r))) : a && g.reset();
	}), dr(() => {
		let e = t.initialRotation ?? null, n = g.initialRotation;
		(e?.x !== n?.x || e?.y !== n?.y) && (g.initialRotation = e, g.resetRotation({ instant: !0 }));
	}), dr(() => {
		g.processRotate = t.processRotate, g.pivotRotate = t.pivotRotate;
	}), dr(() => {
		t.drag !== void 0 && (g.drag = t.drag);
	}), dr(() => {
		g.dragSwitchKey = t.dragSwitchKey ?? "shift";
	}), dr(() => {
		t.scrollMode !== void 0 && (g.scrollMode = t.scrollMode);
	}), dr(() => {
		g.processTranslate = t.processTranslate;
	}), dr(() => {
		g.disablePointer = t.disablePointer ?? !1;
	}), dr(() => {
		g.constrain = t.constrain;
	}), dr(() => {
		g.scaleExtent = t.scaleExtent;
	}), dr(() => {
		g.translateExtent = t.translateExtent;
	}), dr(() => {
		g.rotationExtent = t.rotationExtent, g.rotateExtent = t.rotateExtent, g.tiltExtent = t.tiltExtent;
	}), dr(() => {
		t.inertia === !0 ? g.inertia = {
			enabled: !0,
			decay: .99,
			minVelocity: .1,
			maxVelocity: 1e400,
			velocityWindow: 160
		} : typeof t.inertia == "object" ? g.inertia = {
			enabled: !0,
			decay: t.inertia.decay ?? .99,
			minVelocity: t.inertia.minVelocity ?? .1,
			maxVelocity: t.inertia.maxVelocity ?? 1e400,
			velocityWindow: t.inertia.velocityWindow ?? 160
		} : g.inertia = {
			enabled: !1,
			decay: .99,
			minVelocity: .1,
			maxVelocity: 1e400,
			velocityWindow: 160
		};
	}), dr(() => {
		g.pinch = t.pinch ?? !0;
	}), dr(() => {
		g.scrollActivationKey = t.scrollActivationKey;
	}), n(g);
	function _(e) {
		i()?.(e), g.onPointerDown(e);
	}
	function v(e) {
		a()?.(e), g.onPointerMove(e);
	}
	function y(e) {
		s()?.(e), g.onPointerUp(e);
	}
	function b(e) {
		c()?.(e), g.onPointerCancel(e);
	}
	function x(e) {
		u()?.(e), g.onClickCapture(e);
	}
	function S(e) {
		l()?.(e), g.onDoubleClick(e);
	}
	function C(e) {
		r()?.(e), g.onWheel(e);
	}
	var w = rw(), T = (e) => {
		o()?.(e), g.mode !== "none" && !g.disablePointer && e.preventDefault();
	};
	Ac(w, () => ({
		onwheel: C,
		onpointerdown: _,
		onpointermove: v,
		ontouchmove: T,
		onpointerup: y,
		onpointercancel: b,
		ondblclick: S,
		onclickcapture: x,
		class: ["lc-transform-context", t.class],
		...f,
		[Pc]: { "touch-action": t.mode && t.mode !== "none" && !t.disablePointer ? "none" : void 0 }
	}), void 0, void 0, void 0, "svelte-kdqcuo"), H(na(w), () => t.children ?? Ue, () => ({ transformState: g })), ve(w), nl(w, (e) => P(m, e), () => F(m)), V(e, w), A();
}
var nw, rw, iw = t((() => {
	R(), z(), $C(), Y(), D1(), nw = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.state.onwheel.onpointerdown.onpointermove.ontouchmove.onpointerup.onpointercancel.ondblclick.onclickcapture.ref.children.class.mode.axis.motion.processTranslate.disablePointer.scrollMode.clickDistance.initialTranslate.initialScale.onTransform.ondragstart.ondragend.scaleExtent.translateExtent.rotationExtent.rotateExtent.tiltExtent.constrain.inertia.pinch.scrollActivationKey.initialRotation.processRotate.pivotRotate.drag.dragSwitchKey".split(".")), rw = /* @__PURE__ */ To("<div><!></div>");
})), aw = /* @__PURE__ */ n({ default: () => ow });
function ow(e, t) {
	k(t, !0);
	let n = x1(), r = J(t, "state", 15), i = J(t, "axis", 3, "x"), a = J(t, "handleSize", 3, 5), o = J(t, "clickToReset", 3, !0), s = J(t, "disabled", 3, !1), c = J(t, "constrainToDomain", 3, !0), l = J(t, "range", 19, () => ({})), u = J(t, "handle", 19, () => ({})), d = J(t, "classes", 19, () => ({})), f = J(t, "onBrushEnd", 3, () => {}), p = J(t, "onBrushStart", 3, () => {}), m = J(t, "onChange", 3, () => {}), h = /* @__PURE__ */ N(void 0), g = new JC(n, {
		x: t.x,
		y: t.y,
		axis: i(),
		minExtent: t.minExtent,
		maxExtent: t.maxExtent,
		constrain: t.constrain,
		constrainToDomain: c()
	});
	r(g), lr(() => {
		g.handleSize = a();
	}), lr(() => {
		g.minExtent = t.minExtent, g.maxExtent = t.maxExtent, g.constrain = t.constrain, g.constrainToDomain = c();
	});
	let _ = new lm("BrushContext"), v = /* @__PURE__ */ M(() => n.layerMatrix?.() ?? null), y = /* @__PURE__ */ M(() => F(v) ? x0(F(v)) : null);
	function b(e) {
		return _1({
			state: g,
			axis: i(),
			mode: e,
			bounds: () => F(h)?.getBoundingClientRect(),
			toPlot: (e) => F(y) ? b0(F(y), e) : e,
			origin: (e) => {
				let t = n.facet.panelAt(e.x, e.y);
				return t ? {
					x: t.x,
					y: t.y
				} : (_.debug("ignoring drag as outside of chart bounds", { offset: e }), null);
			},
			clearThreshold: +!!o(),
			onChange: ({ phase: e }) => {
				e === "start" ? p()({ brush: g }) : e === "brush" ? m()({ brush: g }) : f()({ brush: g });
			}
		});
	}
	dr(() => {
		if (t.x !== void 0 || t.y !== void 0) {
			let e = t.x, n = t.y;
			Di(() => g.syncFromExternal(e, n));
		}
	});
	var x = B(), S = I(x), C = (e) => {
		var n = B();
		H(I(n), () => t.children ?? Ue, () => ({ state: g })), V(e, n);
	}, w = (e) => {
		var r = uw();
		let o;
		var s = na(r);
		let c;
		H(na(s), () => t.children ?? Ue, () => ({ state: g })), ve(s);
		var f = L(s, 2), p = (e) => {
			var t = lw();
			let r;
			Fs(t, 21, () => n.facet.panels, (e) => e.key, (e, t) => {
				var n = cw();
				let r;
				var o = na(n), s = (e) => {
					e.stopPropagation(), g.reset(), m()({ brush: g });
				};
				Ac(o, (e) => ({
					...l(),
					class: e,
					ondblclick: s,
					[Pc]: {
						left: `${g.range.x ?? ""}px`,
						top: `${g.range.y ?? ""}px`,
						width: `${g.range.width ?? ""}px`,
						height: `${g.range.height ?? ""}px`
					}
				}), [() => W("lc-brush-range", d().range, l()?.class)], void 0, void 0, "svelte-1ewn9ow"), fc(o, () => b("move"));
				var c = L(o, 2), f = (e) => {
					var t = sw(), n = I(t), r = (e) => {
						e.stopPropagation(), g.y[0] && (g.y[0] = g.yDomainMin, m()({ brush: g }));
					};
					Ac(n, (e) => ({
						...u(),
						"data-position": "top",
						class: e,
						ondblclick: r,
						[Pc]: {
							left: `${g.range.x ?? ""}px`,
							top: `${g.range.y ?? ""}px`,
							width: `${g.range.width ?? ""}px`,
							height: `${a() ?? ""}px`
						}
					}), [() => W("lc-brush-handle", d().handle, u()?.class)], void 0, void 0, "svelte-1ewn9ow"), fc(n, () => b("top"));
					var i = L(n, 2), o = (e) => {
						e.stopPropagation(), g.y[1] && (g.y[1] = g.yDomainMax, m()({ brush: g }));
					};
					Ac(i, (e) => ({
						...u(),
						"data-position": "bottom",
						class: e,
						ondblclick: o,
						[Pc]: {
							left: `${g.range.x ?? ""}px`,
							top: `${g.range.y + g.range.height - a()}px`,
							width: `${g.range.width ?? ""}px`,
							height: `${a() ?? ""}px`
						}
					}), [() => W("lc-brush-handle", d().handle, u()?.class)], void 0, void 0, "svelte-1ewn9ow"), fc(i, () => b("bottom")), V(e, t);
				};
				U(c, (e) => {
					(i() === "both" || i() === "y") && e(f);
				});
				var p = L(c, 2), h = (e) => {
					var t = sw(), n = I(t), r = (e) => {
						e.stopPropagation(), g.x[0] && (g.x[0] = g.xDomainMin, m()({ brush: g }));
					};
					Ac(n, (e) => ({
						...u(),
						"data-position": "left",
						class: e,
						ondblclick: r,
						[Pc]: {
							left: `${g.range.x ?? ""}px`,
							top: `${g.range.y ?? ""}px`,
							width: `${a() ?? ""}px`,
							height: `${g.range.height ?? ""}px`
						}
					}), [() => W("lc-brush-handle", d().handle, u()?.class)], void 0, void 0, "svelte-1ewn9ow"), fc(n, () => b("left"));
					var i = L(n, 2), o = (e) => {
						e.stopPropagation(), g.x[1] && (g.x[1] = g.xDomainMax, m()({ brush: g }));
					};
					Ac(i, (e) => ({
						...u(),
						"data-position": "right",
						class: e,
						ondblclick: o,
						[Pc]: {
							left: `${g.range.x + g.range.width - a() + 1}px`,
							top: `${g.range.y ?? ""}px`,
							width: `${a() ?? ""}px`,
							height: `${g.range.height ?? ""}px`
						}
					}), [() => W("lc-brush-handle", d().handle, u()?.class)], void 0, void 0, "svelte-1ewn9ow"), fc(i, () => b("right")), V(e, t);
				};
				U(p, (e) => {
					(i() === "both" || i() === "x") && e(h);
				}), ve(n), _r(() => r = _c(n, "", r, {
					left: `${F(t).x ?? ""}px`,
					top: `${F(t).y ?? ""}px`
				})), V(e, n);
			}), ve(t), _r((e) => r = _c(t, "", r, { transform: e }), [() => F(v) ? C0(F(v)) : void 0]), V(e, t);
		};
		U(f, (e) => {
			g.active && e(p);
		}), ve(r), nl(r, (e) => P(h, e), () => F(h)), fc(r, () => b("create")), _r((e, t) => {
			mc(r, 1, e, "svelte-1ewn9ow"), o = _c(r, "", o, {
				top: `${n.padding.top ?? ""}px`,
				left: `${n.padding.left ?? ""}px`,
				width: `${n.box.width ?? ""}px`,
				height: `${n.box.height ?? ""}px`
			}), mc(s, 1, t, "svelte-1ewn9ow"), c = _c(s, "", c, {
				top: `-${n.padding.top ?? 0 ?? ""}px`,
				left: `-${n.padding.left ?? 0 ?? ""}px`,
				width: `${n.containerWidth ?? ""}px`,
				height: `${n.containerHeight ?? ""}px`
			});
		}, [() => xs(W("lc-brush-context")), () => xs(W("lc-brush-container"))]), so("dblclick", r, (e) => {
			g.selectAll(), e.stopPropagation();
		}), V(e, r);
	};
	U(S, (e) => {
		s() ? e(C) : e(w, -1);
	}), V(e, x), A();
}
var sw, cw, lw, uw, dw = t((() => {
	R(), z(), YC(), Y(), es(), y1(), bs(), k0(), gm(), D1(), sw = /* @__PURE__ */ To("<div></div> <div></div>", 1), cw = /* @__PURE__ */ To("<div class=\"lc-brush-panel svelte-1ewn9ow\"><div></div> <!> <!></div>"), lw = /* @__PURE__ */ To("<div class=\"lc-brush-plot svelte-1ewn9ow\"></div>"), uw = /* @__PURE__ */ To("<div><div><!></div> <!></div>"), co(["dblclick"]);
}));
R(), z(), Y(), es(), N1(), D1(), g1(), r1(), YC();
var fw = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"ChartChildren",
	"ref",
	"context"
]), pw = /* @__PURE__ */ To("<div><!></div>");
function mw(e, t) {
	k(t, !0);
	let n = (e) => {
		var n = B(), r = I(n), i = (e) => {
			var n = B();
			G(I(n), () => t.ChartChildren, (e, t) => {
				t(e, q({
					get children() {
						return F(f);
					},
					get tooltipContext() {
						return F(m);
					}
				}, () => F(ee)));
			}), V(e, n);
		}, a = (e) => {
			var t = B();
			H(I(t), () => F(f) ?? Ue, () => ({ context: D })), V(e, t);
		};
		U(r, (e) => {
			t.ChartChildren ? e(i) : e(a, -1);
		}), V(e, n);
	}, r = (e) => {
		var t = B(), r = I(t), i = (e) => {
			var t = B();
			G(I(t), () => F(we), (e, t) => {
				t(e, q(() => F(Se), {
					get state() {
						return D.brushState;
					},
					set state(e) {
						D.brushState = e;
					},
					children: (e, t) => {
						{
							let t = /* @__PURE__ */ M(() => t1(F(m)));
							lS(e, q({ get onclick() {
								return F(w);
							} }, () => F(t), {
								get state() {
									return D.tooltipState;
								},
								set state(e) {
									D.tooltipState = e;
								},
								children: (e, t) => {
									n(e);
								},
								$$slots: { default: !0 }
							}));
						}
					},
					$$slots: { default: !0 }
				}));
			}), V(e, t);
		}, a = (e) => {
			{
				let t = /* @__PURE__ */ M(() => t1(F(m)));
				lS(e, q({ get onclick() {
					return F(w);
				} }, () => F(t), {
					get state() {
						return D.tooltipState;
					},
					set state(e) {
						D.tooltipState = e;
					},
					children: (e, t) => {
						n(e);
					},
					$$slots: { default: !0 }
				}));
			}
		};
		U(r, (e) => {
			F(y) && F(we) ? e(i) : e(a, -1);
		}), V(e, t);
	}, i = J(t, "ref", 15), a = J(t, "context", 15), o = /* @__PURE__ */ K(t, fw), s = /* @__PURE__ */ M(() => ke(t.ssr, !1)), c = /* @__PURE__ */ M(() => ke(t.pointerEvents, !0)), l = /* @__PURE__ */ M(() => t.width), u = /* @__PURE__ */ M(() => t.height), d = /* @__PURE__ */ M(() => ke(t.position, "relative")), f = /* @__PURE__ */ M(() => t.children), p = /* @__PURE__ */ M(() => t.geo), m = /* @__PURE__ */ M(() => t.tooltipContext), h = /* @__PURE__ */ M(() => t.transform), g = /* @__PURE__ */ M(() => t.onTransform), _ = /* @__PURE__ */ M(() => t.ondragend), v = /* @__PURE__ */ M(() => t.ondragstart), y = /* @__PURE__ */ M(() => t.brush), b = /* @__PURE__ */ M(() => t.group), x = /* @__PURE__ */ M(() => t.groupOptions), S = /* @__PURE__ */ M(() => ke(t.debug, !1)), C = /* @__PURE__ */ M(() => ke(t.clip, !1)), w = /* @__PURE__ */ M(() => t.onTooltipClick), T = /* @__PURE__ */ M(() => t.class), ee = /* @__PURE__ */ M(() => Ae(o, [
		"ssr",
		"pointerEvents",
		"width",
		"height",
		"position",
		"children",
		"geo",
		"tooltipContext",
		"transform",
		"onTransform",
		"ondragend",
		"ondragstart",
		"brush",
		"group",
		"groupOptions",
		"motion",
		"debug",
		"clip",
		"onTooltipClick",
		"class"
	])), E = f2(), D = new HC(o, E), O = /* @__PURE__ */ N(void 0);
	dr(() => {
		i(F(O)), D.containerRef = F(O);
	}), a(D), S1(D), k1(D.geoState);
	let te = $S(), ne = /* @__PURE__ */ M(() => F(b) ?? te), re = YS(D, () => F(ne), () => F(x));
	lr(() => {
		E.debug = F(S);
	});
	let ie = /* @__PURE__ */ M(() => {
		if (F(h)?.mode !== "projection") return {
			rotation: !1,
			scale: !1,
			translate: !1
		};
		let e = !1;
		F(p)?.projection && (e = (F(p).projection().clipAngle?.() ?? 0) > 0);
		let t = {
			...e ? {
				rotation: !0,
				scale: !0,
				translate: !1
			} : {
				rotation: !1,
				scale: !0,
				translate: !0
			},
			...F(h)?.apply
		};
		return F(h)?.apply?.rotation === !0 && F(h)?.apply?.translate == null && (t.translate = !1), F(h)?.apply?.translate === !0 && F(h)?.apply?.rotation == null && (t.rotation = !1), t;
	});
	dr(() => {
		D.geoState && (D.geoState.transformApply = F(ie));
	});
	let ae = /* @__PURE__ */ M(() => {
		if (F(h)?.mode !== "projection" || !(F(ie).translate || F(ie).scale)) return;
		let e = D.geoState.untransformedProjection;
		if (!e) return;
		let t = e.translate();
		return {
			translate: {
				x: t[0],
				y: t[1]
			},
			scale: e.scale()
		};
	}), oe = /* @__PURE__ */ M(() => {
		if (F(Ce)) return Di(() => D._initialTransform);
	}), se = /* @__PURE__ */ M(() => {
		if (!D.viewTransform) return null;
		let { rotate: e, tilt: t } = D.viewAngles;
		return {
			x: e,
			y: t
		};
	});
	function ce(e, t, n, r) {
		if (!D.isometric) {
			let i = D._viewTurnRate ?? 360 / Math.max(D.containerHeight, 1);
			return {
				x: e - n * i,
				y: t - r * i
			};
		}
		return {
			x: e - n / 2,
			y: t - r * .3
		};
	}
	let le = /* @__PURE__ */ M(() => {
		let [[e, t], [n, r]] = ue([[-1e400, 0], [1e400, 90]]);
		return [[e, Math.max(0, t)], [n, Math.min(D.isometric ? 89 : 180, r)]];
	});
	function ue(e) {
		let [[t, n], [r, i]] = F(h)?.rotationExtent ?? e, [a, o] = F(h)?.rotateExtent ?? [t, r], [s, c] = F(h)?.tiltExtent ?? [n, i];
		return [[a, s], [o, c]];
	}
	let de = /* @__PURE__ */ M(() => D.isometric ? (e, t, n, r) => D.isometricPivot(e, t, n, r) : void 0), fe = /* @__PURE__ */ M(() => F(h)?.mode === "projection" ? {
		translate: F(ie).translate ? F(ae)?.translate : F(ie).rotation && F(p)?.rotate ? {
			x: F(p).rotate.yaw,
			y: F(p).rotate.pitch
		} : void 0,
		scale: F(ie).scale ? F(ae)?.scale : void 0
	} : {
		translate: F(oe)?.translate,
		scale: F(oe)?.scale
	}), pe = /* @__PURE__ */ M(() => {
		if (F(ie).rotation && D.geoState?.projection) return (e, t, n, r) => {
			let i = D.geoState.projection.scale() ?? 0;
			return {
				x: e + 75 / i * n,
				y: t + 75 / i * r * -1
			};
		};
	}), me = /* @__PURE__ */ M(() => {
		let e = F(h)?.domainExtent;
		if (e) return (t) => {
			let { scale: n, translate: r } = t, i = (e, t) => {
				if (e !== void 0) return e === "data" ? t instanceof Date ? t.getTime() : t : e instanceof Date ? e.getTime() : e;
			}, a = (e, t, n, r, a) => {
				if (!a || r.length < 2 || n <= 0) return e;
				let o = r[0], s = r[1];
				if (typeof o == "string") return e;
				let c = o instanceof Date, l = c ? o.getTime() : o, u = c ? s.getTime() : s, d = Math.abs(u - l);
				if (!isFinite(d) || d === 0) return e;
				let f = l > u, p = f ? n * t - e - n : e, m = Math.min(l, u), h = i(a.min, r[0]), g = i(a.max, r[1]), _ = h != null && g != null ? Math.min(h, g) : h, v = h != null && g != null ? Math.max(h, g) : g, y = -p / t / n, b = (n - p) / t / n, x = m + y * d, S = m + b * d, C = S - x;
				if (a.minRange != null && C < a.minRange) {
					let e = (x + S) / 2;
					x = e - a.minRange / 2, S = e + a.minRange / 2;
				}
				_ != null && x < _ && (x = _, S = x + (a.minRange != null && C < a.minRange ? a.minRange : C)), v != null && S > v && (S = v, x = S - (a.minRange != null && C < a.minRange ? a.minRange : C), _ != null && x < _ && (x = _));
				let w = -((x - m) / d) * t * n;
				return f ? n * t - w - n : w;
			}, o = F(h)?.axis ?? "both";
			if (e.x && (o === "x" || o === "both") && D.width > 0) {
				if (e.x.minRange != null && D._baseXDomain.length >= 2) {
					let t = D._baseXDomain[0], r = D._baseXDomain[1], i = t instanceof Date, a = i ? t.getTime() : t, o = i ? r.getTime() : r, s = Math.abs(o - a);
					if (s > 0) {
						let t = s / e.x.minRange;
						n = Math.min(n, t);
					}
				}
				r = {
					...r,
					x: a(r.x, n, D.width, D._baseXDomain, e.x)
				};
			}
			if (e.y && (o === "y" || o === "both") && D.height > 0) {
				if (e.y.minRange != null && D._baseYDomain.length >= 2) {
					let t = D._baseYDomain[0], r = D._baseYDomain[1], i = t instanceof Date, a = i ? t.getTime() : t, o = i ? r.getTime() : r, s = Math.abs(o - a);
					if (s > 0) {
						let t = s / e.y.minRange;
						n = Math.min(n, t);
					}
				}
				r = {
					...r,
					y: a(r.y, n, D.height, D._baseYDomain, e.y)
				};
			}
			return {
				scale: n,
				translate: r
			};
		};
	}), he = /* @__PURE__ */ M(() => F(h)?.mode === "domain" && ((F(h).axis ?? "both") !== "y" && Q(D._xScaleProp) || (F(h).axis ?? "both") !== "x" && Q(D._yScaleProp))), ge = /* @__PURE__ */ M(() => {
		if (F(h)?.mode === "projection" && F(h)?.scaleExtent && F(ae)) {
			let e = F(ae).scale;
			return [F(h).scaleExtent[0] * e, F(h).scaleExtent[1] * e];
		}
		if (!F(he)) return F(h)?.scaleExtent;
		let e = F(h)?.scaleExtent;
		return [Math.max(1, e?.[0] ?? 1), e?.[1] ?? 1e400];
	}), _e = /* @__PURE__ */ M(() => {
		if (F(h)?.mode === "projection" && F(ie).rotation) {
			if (!F(h).rotationExtent && !F(h).rotateExtent && !F(h).tiltExtent) return F(h).translateExtent;
			let [[e, t], [n, r]] = F(h).translateExtent ?? [[-1e400, -1e400], [1e400, 1e400]], [[i, a], [o, s]] = ue([[-1e400, -1e400], [1e400, 1e400]]);
			return [[Math.max(e, i), Math.max(t, a)], [Math.min(n, o), Math.min(r, s)]];
		}
		if (!(F(h)?.mode === "projection" && F(h)?.translateExtent)) return F(h)?.translateExtent;
	}), ye = /* @__PURE__ */ M(() => {
		if (F(h)?.mode !== "projection" || !F(h)?.translateExtent || !F(ae) || F(ie).rotation) return;
		let e = F(ae).scale, t = F(ae).translate, [[n, r], [i, a]] = F(h).translateExtent;
		return (o) => {
			let { scale: s, translate: c } = o, l = s / e;
			return c = {
				x: Math.max(t.x + n * l, Math.min(t.x + i * l, c.x)),
				y: Math.max(t.y + r * l, Math.min(t.y + a * l, c.y))
			}, {
				scale: s,
				translate: c
			};
		};
	}), be = /* @__PURE__ */ M(() => {
		if (!F(he)) return;
		let e = (F(h).axis ?? "both") !== "y" && Q(D._xScaleProp), t = (F(h).axis ?? "both") !== "x" && Q(D._yScaleProp);
		return (n) => {
			let { scale: r, translate: i } = n, a = i.x, o = i.y;
			return e && (a = Math.max(D.width * (1 - r), Math.min(0, a))), t && (o = Math.max(D.height * (1 - r), Math.min(0, o))), {
				scale: r,
				translate: {
					x: a,
					y: o
				}
			};
		};
	}), xe = /* @__PURE__ */ M(() => {
		let e = F(h)?.constrain, t = [
			F(be),
			F(me),
			F(ye),
			e
		].filter(Boolean);
		if (t.length !== 0) return t.length === 1 ? t[0] : (e) => t.reduce((e, t) => ({
			...e,
			...t(e)
		}), e);
	}), Se = /* @__PURE__ */ M(() => {
		if (!F(y)) return { disabled: !0 };
		let e = typeof F(y) == "object" ? F(y) : {}, t = e.onChange, n = e.onBrushEnd, r = "zoomOnBrush" in e && e.zoomOnBrush, i = F(h)?.mode === "domain" || r, a = F(ne)?.brushOptions != null;
		return !i && !a ? e : {
			...e,
			onChange: (e) => {
				re.publishBrush(e.brush), t?.(e);
			},
			onBrushEnd: (t) => {
				if (!i) n?.(t);
				else {
					if (t.brush.active) {
						if (F(h)?.mode === "domain") D.zoomToBrush(t.brush, e.axis ?? "x");
						else if (r) {
							let n = e.axis ?? "x";
							(n === "x" || n === "both") && (D.brushXDomain = UC(t.brush.x, D._baseXDomain)), (n === "y" || n === "both") && (D.brushYDomain = UC(t.brush.y, D._baseYDomain)), re.publishDomain(D.brushXDomain, D.brushYDomain);
						}
						n?.(t), t.brush.reset();
					} else F(h)?.mode === "domain" ? D.transform.reset() : r && (D.brushXDomain = void 0, D.brushYDomain = void 0, re.publishDomain(void 0, void 0)), n?.(t);
					re.publishBrush(t.brush);
				}
			}
		};
	}), Ce = /* @__PURE__ */ N(void 0), we = /* @__PURE__ */ N(void 0);
	lr(() => {
		F(h) && !F(Ce) && Promise.resolve().then(() => (iw(), ew)).then((e) => P(Ce, e.default, !0));
	}), lr(() => {
		F(y) && !F(we) && Promise.resolve().then(() => (dw(), aw)).then((e) => P(we, e.default, !0));
	});
	let Te = /* @__PURE__ */ M(() => typeof window < "u" && (F(l) == null || F(u) == null));
	lr(() => {
		F(Te) && F(O) && (D._containerWidth = F(O).clientWidth, D._containerHeight = F(O).clientHeight, D.isMeasured = !0);
	});
	var Ee = B(), De = I(Ee), Oe = (e) => {
		var t = pw();
		Ac(t, () => ({
			class: ["lc-root-container", F(T)],
			...F(ee),
			[Pc]: {
				position: F(d),
				top: F(d) === "absolute" ? 0 : null,
				right: F(d) === "absolute" ? 0 : null,
				bottom: F(d) === "absolute" ? 0 : null,
				left: F(d) === "absolute" ? 0 : null,
				"pointer-events": F(c) === !1 ? "none" : null,
				overflow: F(C) ? "hidden" : null,
				width: F(l) ? `${F(l)}px` : "100%",
				height: F(u) ? `${F(u)}px` : "100%"
			}
		}), void 0, void 0, void 0, "svelte-1r8f065");
		var n = na(t), i = (e) => {
			var t = B(), n = I(t), i = (e) => {
				let t = /* @__PURE__ */ M(() => {
					let { domainExtent: e, constrain: t, apply: n, scaleExtent: r, translateExtent: i, rotationExtent: a, rotateExtent: o, tiltExtent: s, ...c } = F(h);
					return {
						_de: e,
						_uc: t,
						_apply: n,
						_se: r,
						_te: i,
						_re: a,
						_rte: o,
						_tie: s,
						transformProps: c
					};
				});
				var n = B(), i = I(n);
				{
					let e = /* @__PURE__ */ M(() => F(h).mode ?? "none"), n = /* @__PURE__ */ M(() => F(y) === !0 || typeof F(y) == "object" && !F(y).disabled || F(h).disablePointer);
					G(i, () => F(Ce), (i, a) => {
						a(i, q({
							get mode() {
								return F(e);
							},
							get initialTranslate() {
								return F(fe).translate;
							},
							get initialScale() {
								return F(fe).scale;
							},
							get initialRotation() {
								return F(se);
							},
							processRotate: ce,
							get pivotRotate() {
								return F(de);
							},
							get processTranslate() {
								return F(pe);
							}
						}, () => F(t).transformProps, {
							get scaleExtent() {
								return F(ge);
							},
							get translateExtent() {
								return F(_e);
							},
							get rotationExtent() {
								return F(le);
							},
							get constrain() {
								return F(xe);
							},
							get disablePointer() {
								return F(n);
							},
							get ondragstart() {
								return F(v);
							},
							get onTransform() {
								return F(g);
							},
							get ondragend() {
								return F(_);
							},
							get state() {
								return D.transformState;
							},
							set state(e) {
								D.transformState = e;
							},
							children: (e, t) => {
								r(e);
							},
							$$slots: { default: !0 }
						}));
					});
				}
				V(e, n);
			}, a = (e) => {
				r(e);
			};
			U(n, (e) => {
				F(h) && F(Ce) ? e(i) : e(a, -1);
			}), V(e, t);
		};
		U(n, (e) => {
			(!F(Te) || D.isMeasured) && e(i);
		}), ve(t), nl(t, (e) => P(O, e), () => F(O)), Zc(t, "clientWidth", (e) => D._containerWidth = e), Zc(t, "clientHeight", (e) => D._containerHeight = e), V(e, t);
	};
	U(De, (e) => {
		(F(s) === !0 || typeof window < "u") && e(Oe);
	}), V(e, Ee), A();
}
// node_modules/layerchart/dist/utils/occlusion.js
function hw(e, t, n = {}) {
	let { priority: r, padding: i = 0 } = n, a = r ? [...e].sort(dm(r, "desc")) : e, o = [], s = [];
	for (let e of a) {
		let n = t(e), r = !1;
		for (let e of s) if (n.x - i < e.x + e.width && n.x + n.width + i > e.x && n.y - i < e.y + e.height && n.y + n.height + i > e.y) {
			r = !0;
			break;
		}
		r || (o.push(e), s.push(n));
	}
	return o;
}
var gw = t((() => {
	gm();
}));
// node_modules/layerchart/dist/utils/fonts.svelte.js
function _w() {
	return typeof document < "u" && document.fonts && yw(), vw;
}
var vw, yw, bw = t((() => {
	Y(), T_(), Ty(), vw = 0, yw = jo((e) => {
		let t = document.fonts, n = () => {
			my(), vw++, e();
		};
		return t.addEventListener("loadingdone", n), () => t.removeEventListener("loadingdone", n);
	});
}));
Td(), gm(), Wp(), g1();
function xw(e, t = { multiline: !1 }) {
	let { multiline: n = !1, placement: r = "bottom" } = t;
	return function(t, i) {
		let a = "";
		if (+e >= +new em({ duration: { years: 1 } })) a = nm(t, "year");
		else if (+e >= +new em({ duration: { days: 28 } })) {
			let e = i === 0 || +yd.floor(t) == +t;
			a = n ? [nm(t, "month", { variant: "short" }), e && nm(t, "year")] : nm(t, "month", { variant: "short" }) + (e ? ` '${nm(t, "year", { variant: "short" })}` : "");
		} else if (+e >= +new em({ duration: { days: 1 } })) {
			let r = i === 0 || t.getDate() <= e.days;
			a = n ? [nm(t, "custom", { custom: Z.DayOfMonth_numeric }), r && nm(t, "month", { variant: "short" })] : nm(t, "day", { variant: "short" });
		} else if (+e >= +new em({ duration: { hours: 1 } })) {
			let e = i === 0 || +ed.floor(t) == +t;
			a = n ? [nm(t, "custom", { custom: Z.Hour_numeric }), e && nm(t, "day", { variant: "short" })] : e ? nm(t, "day", { variant: "short" }) : nm(t, "custom", { custom: Z.Hour_numeric });
		} else if (+e >= +new em({ duration: { minutes: 1 } })) {
			let e = i === 0 || +ed.floor(t) == +t;
			a = n ? [nm(t, "time", { variant: "short" }), e && nm(t, "day", { variant: "short" })] : nm(t, "time", { variant: "short" });
		} else if (+e >= +new em({ duration: { seconds: 1 } })) {
			let e = i === 0 || +ed.floor(t) == +t;
			a = [nm(t, "time"), n && e && nm(t, "day", { variant: "short" })];
		} else if (+e >= +new em({ duration: { milliseconds: 1 } })) {
			let e = i === 0 || +ed.floor(t) == +t;
			a = [nm(t, "custom", { custom: [
				Z.Hour_2Digit,
				Z.Minute_2Digit,
				Z.Second_2Digit,
				Z.MiliSecond_3,
				Z.Hour_woAMPM
			] }), n && e && nm(t, "day", { variant: "short" })];
		} else a = t.toString();
		if (Array.isArray(a)) switch (r) {
			case "top": return a.filter(Boolean).reverse().join("\n");
			case "bottom": return a.filter(Boolean).join("\n");
			case "left": return a.filter(Boolean).reverse().join(" ");
			case "right": return a.filter(Boolean).join(" ");
			default: return a.filter(Boolean).join("\n");
		}
		else return a;
	};
}
function Sw(e, t, n) {
	if (Array.isArray(t)) return t;
	if (typeof t == "function") return t(e) ?? [];
	if (Tu(t) && "interval" in t) return t.interval === null || !("ticks" in e) || typeof e.ticks != "function" ? [] : e.ticks(t.interval);
	if (Q(e)) {
		let r = e.domain(), i = typeof t == "number" ? t : n;
		if (i != null && i < r.length) {
			let e = Math.max(1, Math.ceil(r.length / i));
			return r.filter((t, n) => n % e === 0);
		}
		return r;
	}
	return e.ticks && typeof e.ticks == "function" ? e.ticks(n ?? (typeof t == "number" ? t : void 0)) : [];
}
function Cw(e, t, n = {}) {
	let r = n.utc ?? !1, i = Tu(t) ? t.type : t, a = r ? bd : yd, o = r ? td : ed, s = r ? $u : Qu, c = r ? Zu : Xu, l = Yu, u = Vu, d = (e) => (t) => +e.floor(t) == +t;
	return i === "integer" ? e.filter(Number.isInteger) : i === "year" || i === X.CalendarYear ? e.filter(d(a)) : i === "month" || i === X.Month || i === X.MonthYear ? e.filter((e) => (r ? e.getUTCDate() : e.getDate()) < 7) : i === "day" || i === X.Day ? e.filter(d(o)) : i === "hour" || i === X.Hour ? e.filter(d(s)) : i === "minute" || i === X.Minute ? e.filter(d(c)) : i === "second" || i === X.Second ? e.filter(d(l)) : i === "millisecond" || i === X.Millisecond ? e.filter(d(u)) : e;
}
function ww(e) {
	let { scale: t, ticks: n, count: r, formatType: i, multiline: a, placement: o } = e;
	if (i) {
		if (o1(t)) {
			let e = Tu(i) ? i : { type: i };
			return (t) => nm(t, {
				...e,
				options: {
					...e.options,
					utc: !0
				}
			});
		}
		return (e) => nm(e, i);
	}
	if (a1(t) && r) {
		let e;
		if (Tu(n) && "interval" in n && n.interval != null) {
			let t = n.interval.floor(/* @__PURE__ */ new Date()), r = n.interval.ceil(/* @__PURE__ */ new Date());
			e = xw(new em({
				start: t,
				end: r
			}), {
				multiline: a,
				placement: o
			});
		} else {
			let [n, i] = Cd(t.domain()[0], t.domain()[1], r);
			e = xw(new em({
				start: n,
				end: i
			}), {
				multiline: a,
				placement: o
			});
		}
		return o1(t) ? (t, n) => e(Ap(t), n) : e;
	}
	return t.tickFormat ? t.tickFormat(r) : (e) => `${e}`;
}
Y(), du(), O5(), gm(), bs(), g1(), gw(), Ty(), bw(), D1(), m0(), c0();
var Tw = class {
	#e = () => ({});
	#t = /* @__PURE__ */ M(() => this.#e());
	ctx = x1();
	#n = n0();
	#r = l0();
	#i(e) {
		let t = this.#r();
		if (!e || !t) return;
		let n = {
			top: {
				x: 0,
				y: -1
			},
			bottom: {
				x: 0,
				y: 1
			},
			left: {
				x: -1,
				y: 0
			},
			right: {
				x: 1,
				y: 0
			}
		}[F(this.#t).placement];
		return n ? this.ctx.isometric.viewportAnchors(t, n) : void 0;
	}
	#a = /* @__PURE__ */ M(() => {
		let e = this.#r(), t = this.ctx.isometricLift;
		if (!e || !t || this.ctx.props.z == null) return null;
		let n = this.ctx.isometric, r = n.floorCorner({
			width: this.ctx.width,
			height: this.ctx.height
		}, e, "left"), i = n.screenToFloor(e, {
			x: -1,
			y: 0
		}), a = n.screenToFloor(e, {
			x: 0,
			y: -1
		});
		if (!i || !a) return null;
		let o = (e) => ({
			x: r.x + t.x * e,
			y: r.y + t.y * e
		});
		return {
			corner: r,
			raise: o,
			left: i,
			up: a,
			top: o(this.ctx.zDepth)
		};
	});
	get back() {
		return F(this.#a);
	}
	set back(e) {
		P(this.#a, e);
	}
	#o = /* @__PURE__ */ M(() => {
		if (F(this.#t).placement === "back" && !this.back) return !1;
		let e = this.#n?.();
		if (!e || F(this.#t).facetAll) return !0;
		switch (F(this.#t).placement) {
			case "left":
			case "radius": return e.left;
			case "right": return e.right;
			case "top": return e.top;
			case "bottom":
			case "angle": return e.bottom;
		}
		return !0;
	});
	get visible() {
		return F(this.#o);
	}
	set visible(e) {
		P(this.#o, e);
	}
	constructor(e) {
		this.#e = e, this.ctx.registerComponent({
			name: "Axis",
			kind: "composite-mark"
		});
		let t = Symbol("Axis");
		dr(() => {
			this.ctx._reportAutoPadding(t, this.autoPaddingOverflow);
		}), dr(() => () => this.ctx._reportAutoPadding(t, null));
	}
	#s = /* @__PURE__ */ M(() => {
		let e = F(this.#t).placement;
		if (this.ctx.autoPaddingSides.length === 0 || ![
			"top",
			"right",
			"bottom",
			"left"
		].includes(e) || this.ctx.view || this.ctx.props.radial || !this.visible) return null;
		let t = this.ctx.width, n = this.ctx.height, r = {
			top: 0,
			right: 0,
			bottom: 0,
			left: 0
		}, i = F(this.#f);
		for (let e of this.tickItems) {
			let a = this.#N(e.tickLabelProps, i);
			r.left = Math.max(r.left, -a.x), r.top = Math.max(r.top, -a.y), r.right = Math.max(r.right, a.x + a.width - t), r.bottom = Math.max(r.bottom, a.y + a.height - n);
		}
		let a = this.resolvedLabelProps;
		if (a.value) {
			let { labelPlacement: t = "middle" } = F(this.#t), n = _y(String(a.value), 0, 0, {
				style: F(this.#p),
				fontSize: Number.parseFloat(String(a.fontSize ?? 10)) || 10,
				rotate: Number(a.rotate) || 0
			});
			if (this.orientation === "vertical" && t !== "middle") r[t === "start" ? "top" : "bottom"] += n.height + 4;
			else {
				let t = e;
				r[t] += (this.orientation === "vertical" ? n.width : n.height) + 4;
			}
		}
		let o = (e) => e > 0 ? Math.ceil(e + 2) : 0;
		return {
			top: o(r.top),
			right: o(r.right),
			bottom: o(r.bottom),
			left: o(r.left)
		};
	});
	get autoPaddingOverflow() {
		return F(this.#s);
	}
	set autoPaddingOverflow(e) {
		P(this.#s, e);
	}
	#c = /* @__PURE__ */ M(() => W("lc-axis-tick-label", F(this.#t).classes?.tickLabel, F(this.#t).tickLabelProps?.class));
	#l = /* @__PURE__ */ M(() => F(this.#t).tickLabelProps?.fontSize);
	#u = /* @__PURE__ */ M(() => W("lc-axis-label", F(this.#t).classes?.label, F(this.#t).labelProps?.class));
	#d = /* @__PURE__ */ M(() => F(this.#t).labelProps?.fontSize);
	#f = /* @__PURE__ */ M(() => (_w(), this.ctx.containerWidth, hy(this.ctx.containerRef, F(this.#c), F(this.#l))));
	#p = /* @__PURE__ */ M(() => (_w(), this.ctx.containerWidth, hy(this.ctx.containerRef, F(this.#u), F(this.#d))));
	#m = /* @__PURE__ */ M(() => {
		let e = F(this.#t).placement;
		return e === "back" ? "back" : e === "angle" ? "angle" : e === "radius" ? "radius" : ["top", "bottom"].includes(e) ? "horizontal" : "vertical";
	});
	get orientation() {
		return F(this.#m);
	}
	set orientation(e) {
		P(this.#m, e);
	}
	#h = /* @__PURE__ */ M(() => {
		let e = F(this.#t).scale ?? (this.orientation === "back" ? this.ctx.zScale : ["horizontal", "angle"].includes(this.orientation) ? this.ctx.xScale : this.ctx.yScale), t = F(this.#t).domain;
		return t && e ? e.copy().domain(t) : e;
	});
	get scale() {
		return F(this.#h);
	}
	set scale(e) {
		P(this.#h, e);
	}
	#g = /* @__PURE__ */ M(() => this.orientation === "back" ? null : ["horizontal", "angle"].includes(this.orientation) ? this.ctx.xInterval : this.ctx.yInterval);
	get interval() {
		return F(this.#g);
	}
	set interval(e) {
		P(this.#g, e);
	}
	#_ = /* @__PURE__ */ M(() => {
		let e = F(this.#t).placement;
		return this.ctx.view ? 50 : [
			"top",
			"bottom",
			"angle"
		].includes(e) ? 80 : [
			"left",
			"right",
			"radius",
			"back"
		].includes(e) ? 50 : void 0;
	});
	get defaultTickSpacing() {
		return F(this.#_);
	}
	set defaultTickSpacing(e) {
		P(this.#_, e);
	}
	#v = /* @__PURE__ */ M(() => {
		let e = F(this.#t).tickSpacing;
		return e === void 0 ? Q(this.scale) && this.interval == null ? null : this.defaultTickSpacing : e;
	});
	get tickSpacing() {
		return F(this.#v);
	}
	set tickSpacing(e) {
		P(this.#v, e);
	}
	#y = /* @__PURE__ */ M(() => {
		let e = F(this.#t).format;
		if (e !== void 0) return e;
		if (this.ctx.series.stackLayout === "stackExpand" && (this.ctx.valueAxis === "x" && ["horizontal", "angle"].includes(this.orientation) || this.ctx.valueAxis === "y" && ["vertical", "radius"].includes(this.orientation))) return "percentRound";
	});
	get resolvedFormat() {
		return F(this.#y);
	}
	set resolvedFormat(e) {
		P(this.#y, e);
	}
	#b = /* @__PURE__ */ M(() => Nl(this.ctx.xRange));
	get xRangeMinMax() {
		return F(this.#b);
	}
	set xRangeMinMax(e) {
		P(this.#b, e);
	}
	#x = /* @__PURE__ */ M(() => Nl(this.ctx.yRange));
	get yRangeMinMax() {
		return F(this.#x);
	}
	set yRangeMinMax(e) {
		P(this.#x, e);
	}
	#S = /* @__PURE__ */ M(() => {
		if (this.orientation === "vertical") return this.ctx.height;
		if (this.orientation === "horizontal") return this.ctx.width;
		if (this.orientation === "radius") return this.ctx.height / 2;
		if (this.orientation === "back") return this.ctx.zDepth;
		if (this.orientation === "angle") {
			let [e, t] = this.xRangeMinMax, n = Math.max(...this.yRangeMinMax.map(Math.abs)), r = Math.abs(t - e) * n;
			return Number.isFinite(r) && r > 0 ? r : null;
		}
		return null;
	});
	get ctxSize() {
		return F(this.#S);
	}
	set ctxSize(e) {
		P(this.#S, e);
	}
	#C = /* @__PURE__ */ M(() => {
		if (!this.ctxSize) return this.ctxSize;
		let e = this.ctx.transformState;
		return e?.mode === "domain" && Q(this.scale) && e.scale > 1 ? this.ctxSize * e.scale : this.ctxSize;
	});
	get effectiveSize() {
		return F(this.#C);
	}
	set effectiveSize(e) {
		P(this.#C, e);
	}
	#w = /* @__PURE__ */ M(() => {
		let e = F(this.#t).ticks;
		if (typeof e == "number") return e;
		if (this.tickSpacing && this.effectiveSize) return Math.round(this.effectiveSize / this.tickSpacing);
	});
	get tickCount() {
		return F(this.#w);
	}
	set tickCount(e) {
		P(this.#w, e);
	}
	#T = /* @__PURE__ */ M(() => {
		let e = F(this.#t).ticks;
		if (typeof e == "number") return e;
		if (this.defaultTickSpacing && this.effectiveSize) return Math.round(this.effectiveSize / this.defaultTickSpacing);
	});
	get formatCount() {
		return F(this.#T);
	}
	set formatCount(e) {
		P(this.#T, e);
	}
	#E = /* @__PURE__ */ M(() => {
		let e = F(this.#t).ticks, t = Sw(this.scale, e, this.tickCount);
		if (this.interval != null) {
			let e = t[t.length - 1], n = this.scale.domain()[1];
			e != null && +e >= +n && t.pop();
		}
		return t = Cw(t, this.resolvedFormat, { utc: o1(this.scale) }), Mu(t);
	});
	get tickVals() {
		return F(this.#E);
	}
	set tickVals(e) {
		P(this.#E, e);
	}
	#D = /* @__PURE__ */ M(() => ww({
		scale: this.scale,
		ticks: F(this.#t).ticks,
		count: this.formatCount,
		formatType: this.resolvedFormat,
		multiline: F(this.#t).tickMultiline ?? !1,
		placement: F(this.#t).placement
	}));
	get tickFormat() {
		return F(this.#D);
	}
	set tickFormat(e) {
		P(this.#D, e);
	}
	getCoords(e) {
		let t = F(this.#t).placement, n = this.scale;
		switch (t) {
			case "top":
			case "bottom": return {
				x: n(e) + (Q(n) ? n.bandwidth() / 2 : this.ctx.xInterval ? (n(this.ctx.xInterval.offset(e)) - n(e)) / 2 : 0),
				y: t === "top" ? this.yRangeMinMax[0] : this.yRangeMinMax[1]
			};
			case "left":
			case "right": return {
				x: t === "left" ? this.xRangeMinMax[0] : this.xRangeMinMax[1],
				y: n(e) + (Q(n) ? n.bandwidth() / 2 : this.ctx.yInterval ? (n(this.ctx.yInterval.offset(e)) - n(e)) / 2 : 0)
			};
			case "angle": return {
				x: n(e),
				y: this.yRangeMinMax[1]
			};
			case "radius": return {
				x: this.xRangeMinMax[0],
				y: n(e) + (Q(n) ? n.bandwidth() / 2 : 0)
			};
			case "back": return this.back ? this.back.raise(n(e)) : {
				x: 0,
				y: 0
			};
		}
		return {
			x: 0,
			y: 0
		};
	}
	getDefaultTickLabelProps(e) {
		let { placement: t, tickLength: n = 4 } = F(this.#t);
		switch (t) {
			case "top": return {
				textAnchor: "middle",
				verticalAnchor: "end",
				dy: -(n + 2)
			};
			case "bottom": return {
				textAnchor: "middle",
				verticalAnchor: "start",
				dy: n + 2
			};
			case "left": return {
				textAnchor: "end",
				verticalAnchor: "middle",
				dx: -n
			};
			case "right": return {
				textAnchor: "start",
				verticalAnchor: "middle",
				dx: n
			};
			case "angle": {
				let t = this.scale(e);
				return {
					textAnchor: t === 0 || Math.abs(t - Math.PI) < .01 || Math.abs(t - Math.PI * 2) < .01 ? "middle" : t > Math.PI ? "end" : "start",
					verticalAnchor: "middle",
					dx: Math.sin(t) * n,
					dy: -Math.cos(t) * (n + 4)
				};
			}
			case "radius": return {
				textAnchor: "middle",
				verticalAnchor: "middle",
				dx: 2
			};
			case "back": {
				let e = n + 2;
				return {
					textAnchor: "end",
					verticalAnchor: "middle",
					dx: (this.back?.left.x ?? 0) * e,
					dy: (this.back?.left.y ?? 0) * e,
					viewport: !0
				};
			}
		}
		return {};
	}
	#O = /* @__PURE__ */ M(() => {
		let { placement: e, labelPlacement: t = "middle" } = F(this.#t);
		return e === "left" || this.orientation === "horizontal" && t === "start" ? -this.ctx.padding.left : e === "right" || this.orientation === "horizontal" && t === "end" ? this.ctx.width + this.ctx.padding.right : this.ctx.width / 2;
	});
	get resolvedLabelX() {
		return F(this.#O);
	}
	set resolvedLabelX(e) {
		P(this.#O, e);
	}
	#k = /* @__PURE__ */ M(() => {
		let { placement: e, labelPlacement: t = "middle" } = F(this.#t);
		return e === "top" || this.orientation === "vertical" && t === "start" ? -this.ctx.padding.top : this.orientation === "vertical" && t === "middle" ? this.ctx.height / 2 : e === "bottom" || t === "end" ? this.ctx.height + this.ctx.padding.bottom : "0";
	});
	get resolvedLabelY() {
		return F(this.#k);
	}
	set resolvedLabelY(e) {
		P(this.#k, e);
	}
	#A = /* @__PURE__ */ M(() => {
		let { placement: e, labelPlacement: t = "middle" } = F(this.#t);
		return t === "middle" ? "middle" : e === "right" || this.orientation === "horizontal" && t === "end" ? "end" : "start";
	});
	get resolvedLabelTextAnchor() {
		return F(this.#A);
	}
	set resolvedLabelTextAnchor(e) {
		P(this.#A, e);
	}
	#j = /* @__PURE__ */ M(() => {
		let { placement: e, labelPlacement: t = "middle" } = F(this.#t);
		return e === "top" || this.orientation === "vertical" && t === "start" || e === "left" && t === "middle" ? "start" : "end";
	});
	get resolvedLabelVerticalAnchor() {
		return F(this.#j);
	}
	set resolvedLabelVerticalAnchor(e) {
		P(this.#j, e);
	}
	#M = /* @__PURE__ */ M(() => {
		let { label: e = "", labelPlacement: t = "middle", labelProps: n, stroke: r, fill: i, classes: a = {} } = F(this.#t), o = this.#i(n?.viewport);
		return this.back && F(this.#t).placement === "back" ? {
			value: typeof e == "function" ? "" : e,
			x: this.back.top.x + this.back.up.x * 8,
			y: this.back.top.y + this.back.up.y * 8,
			textAnchor: "middle",
			verticalAnchor: "end",
			viewport: !0,
			capHeight: "7px",
			lineHeight: "11px",
			fill: i,
			stroke: r,
			...n,
			class: W("lc-axis-label", a.label, n?.class)
		} : {
			value: typeof e == "function" ? "" : e,
			x: this.resolvedLabelX,
			y: this.resolvedLabelY,
			textAnchor: this.resolvedLabelTextAnchor,
			verticalAnchor: this.resolvedLabelVerticalAnchor,
			rotate: !o && this.orientation === "vertical" && t === "middle" ? -90 : 0,
			...o,
			capHeight: "7px",
			lineHeight: "11px",
			fill: i,
			stroke: r,
			...n,
			class: W("lc-axis-label", a.label, n?.class)
		};
	});
	get resolvedLabelProps() {
		return F(this.#M);
	}
	set resolvedLabelProps(e) {
		P(this.#M, e);
	}
	#N(e, t) {
		let n = e.value;
		return _y((Array.isArray(n) ? n : [n]).filter(Boolean).map(String), Number(e.x) || 0, Number(e.y) || 0, {
			style: t,
			textAnchor: e.textAnchor,
			verticalAnchor: e.verticalAnchor,
			fontSize: Number.parseFloat(String(e.fontSize ?? 10)) || 10,
			dx: Number(e.dx) || 0,
			dy: Number(e.dy) || 0,
			rotate: Number(e.rotate) || 0
		});
	}
	#P(e) {
		let t = F(this.#t).tickOcclusion;
		if (!t || e.length <= 1) return e;
		let { padding: n = 4, priority: r = "end" } = t === !0 ? {} : t, i = new Map(e.map((e, t) => [e, t])), a = e.length - 1;
		function o(t) {
			let n = i.get(t);
			return r === "start" ? -n : r === "start-end" && (n === 0 || n === a) ? e.length : n;
		}
		let s = F(this.#f);
		return hw(e, (e) => this.#N(e.tickLabelProps, s), {
			priority: o,
			padding: n
		}).sort((e, t) => i.get(e) - i.get(t));
	}
	#F = /* @__PURE__ */ M(() => {
		let { motion: e, stroke: t, fill: n, tickLabelProps: r } = F(this.#t), i = this.tickVals.map((i, a) => {
			let o = this.getCoords(i), [s, c] = Ex(o.x, o.y), [l, u] = Ex(o.x, o.y + (F(this.#t).tickLength ?? 4)), d = {
				x: this.orientation === "angle" ? s : o.x,
				y: this.orientation === "angle" ? c : o.y,
				value: this.tickFormat(i, a),
				...this.getDefaultTickLabelProps(i),
				...this.#i(r?.viewport),
				motion: e,
				capHeight: "7px",
				lineHeight: "11px",
				fill: n,
				stroke: t,
				...r,
				class: F(this.#c)
			};
			return {
				key: i.valueOf(),
				tick: i,
				tickCoordsX: o.x,
				tickCoordsY: o.y,
				radialTickCoordsX: s,
				radialTickCoordsY: c,
				radialTickMarkCoordsX: l,
				radialTickMarkCoordsY: u,
				tickLabelProps: d
			};
		});
		return this.#P(i);
	});
	get tickItems() {
		return F(this.#F);
	}
	set tickItems(e) {
		P(this.#F, e);
	}
};
R(), z(), Y(), bs(), cv();
var Ew = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.Group.Line.Text.Rule.placement.label.labelPlacement.labelProps.rule.grid.ticks.tickSpacing.tickOcclusion.tickMultiline.tickLength.tickMarks.format.tickLabelProps.stroke.fill.motion.transitionIn.transitionInParams.scale.domain.classes.class.tickLabel.facetAll".split(".")), Dw = /* @__PURE__ */ To("<!> <!> <!>", 1);
function Ow(e, t) {
	k(t, !0);
	let n = J(t, "label", 3, ""), r = J(t, "labelPlacement", 3, "middle"), i = J(t, "rule", 3, !1), a = J(t, "grid", 3, !1), o = J(t, "tickOcclusion", 3, !1), s = J(t, "tickMultiline", 3, !1), c = J(t, "tickLength", 3, 4), l = J(t, "tickMarks", 3, !0), u = J(t, "classes", 19, () => ({})), d = /* @__PURE__ */ K(t, Ew), f = new Tw(() => ({
		placement: t.placement,
		label: n(),
		labelPlacement: r(),
		labelProps: t.labelProps,
		rule: i(),
		grid: a(),
		ticks: t.ticks,
		tickSpacing: t.tickSpacing,
		tickOcclusion: o(),
		tickMultiline: s(),
		tickLength: c(),
		tickMarks: l(),
		format: t.format,
		tickLabelProps: t.tickLabelProps,
		stroke: t.stroke,
		fill: t.fill,
		motion: t.motion,
		scale: t.scale,
		domain: t.domain,
		classes: u(),
		facetAll: t.facetAll
	}));
	var p = B(), m = I(p), h = (e) => {
		var r = B(), o = I(r);
		{
			let e = /* @__PURE__ */ M(() => W("lc-axis", `placement-${t.placement}`, u().root, t.class));
			G(o, () => t.Group, (r, o) => {
				o(r, q(() => d, {
					get "data-placement"() {
						return t.placement;
					},
					get class() {
						return F(e);
					},
					children: (e, r) => {
						var o = Dw(), s = I(o), d = (e) => {
							var n = B(), r = I(n), a = (e) => {
								var n = B(), r = I(n);
								{
									let e = /* @__PURE__ */ M(() => sv(i(), "lc-axis-rule", u().rule ?? ""));
									G(r, () => t.Line, (n, r) => {
										r(n, q({
											get x1() {
												return f.back.corner.x;
											},
											get y1() {
												return f.back.corner.y;
											},
											get x2() {
												return f.back.top.x;
											},
											get y2() {
												return f.back.top.y;
											},
											get stroke() {
												return t.stroke;
											}
										}, () => F(e)));
									});
								}
								V(e, n);
							};
							U(r, (e) => {
								f.back && e(a);
							}), V(e, n);
						}, p = (e) => {
							var n = B(), r = I(n);
							{
								let e = /* @__PURE__ */ M(() => t.placement === "left" ? "$left" : t.placement === "right" ? "$right" : t.placement === "angle"), n = /* @__PURE__ */ M(() => t.placement === "top" ? "$top" : t.placement === "bottom" ? "$bottom" : t.placement === "radius"), a = /* @__PURE__ */ M(() => sv(i(), "lc-axis-rule", u().rule ?? ""));
								G(r, () => t.Rule, (r, i) => {
									i(r, q({
										get x() {
											return F(e);
										},
										get y() {
											return F(n);
										},
										get stroke() {
											return t.stroke;
										},
										get motion() {
											return t.motion;
										}
									}, () => F(a)));
								});
							}
							V(e, n);
						};
						U(s, (e) => {
							i() !== !1 && t.placement === "back" ? e(d) : i() !== !1 && e(p, 1);
						});
						var m = L(s, 2), h = (e) => {
							var t = B();
							H(I(t), n, () => ({ props: f.resolvedLabelProps })), V(e, t);
						}, g = (e) => {
							var n = B();
							G(I(n), () => t.Text, (e, t) => {
								t(e, q(() => f.resolvedLabelProps));
							}), V(e, n);
						};
						U(m, (e) => {
							typeof n() == "function" ? e(h) : n() && e(g, 1);
						}), Fs(L(m, 2), 19, () => f.tickItems, (e) => e.key, (e, n, r) => {
							var i = B();
							G(I(i), () => t.Group, (e, i) => {
								i(e, {
									get transitionIn() {
										return t.transitionIn;
									},
									get transitionInParams() {
										return t.transitionInParams;
									},
									class: "lc-axis-tick-group",
									children: (e, i) => {
										var o = Dw(), s = I(o), d = (e) => {
											var r = B(), i = I(r);
											{
												let e = /* @__PURE__ */ M(() => f.orientation === "horizontal" || f.orientation === "angle" ? F(n).tick : !1), r = /* @__PURE__ */ M(() => f.orientation === "vertical" || f.orientation === "radius" ? F(n).tick : !1), o = /* @__PURE__ */ M(() => sv(a(), "lc-axis-grid", u().rule ?? ""));
												G(i, () => t.Rule, (n, i) => {
													i(n, q({
														get x() {
															return F(e);
														},
														get y() {
															return F(r);
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return t.motion;
														}
													}, () => F(o)));
												});
											}
											V(e, r);
										};
										U(s, (e) => {
											a() !== !1 && f.orientation !== "back" && e(d);
										});
										var p = L(s, 2), m = (e) => {
											let r = /* @__PURE__ */ M(() => W("lc-axis-tick", u().tick));
											var i = B(), a = I(i), o = (e) => {
												var i = B(), a = I(i);
												{
													let e = /* @__PURE__ */ M(() => F(n).tickCoordsY + (t.placement === "top" ? -c() : c()));
													G(a, () => t.Line, (i, a) => {
														a(i, {
															get x1() {
																return F(n).tickCoordsX;
															},
															get y1() {
																return F(n).tickCoordsY;
															},
															get x2() {
																return F(n).tickCoordsX;
															},
															get y2() {
																return F(e);
															},
															get stroke() {
																return t.stroke;
															},
															get motion() {
																return t.motion;
															},
															get class() {
																return F(r);
															}
														});
													});
												}
												V(e, i);
											}, s = (e) => {
												var i = B(), a = I(i);
												{
													let e = /* @__PURE__ */ M(() => F(n).tickCoordsX + (t.placement === "left" ? -c() : c()));
													G(a, () => t.Line, (i, a) => {
														a(i, {
															get x1() {
																return F(n).tickCoordsX;
															},
															get y1() {
																return F(n).tickCoordsY;
															},
															get x2() {
																return F(e);
															},
															get y2() {
																return F(n).tickCoordsY;
															},
															get stroke() {
																return t.stroke;
															},
															get motion() {
																return t.motion;
															},
															get class() {
																return F(r);
															}
														});
													});
												}
												V(e, i);
											}, l = (e) => {
												var i = B(), a = I(i);
												{
													let e = /* @__PURE__ */ M(() => F(n).tickCoordsX + f.back.left.x * c()), i = /* @__PURE__ */ M(() => F(n).tickCoordsY + f.back.left.y * c());
													G(a, () => t.Line, (a, o) => {
														o(a, {
															get x1() {
																return F(n).tickCoordsX;
															},
															get y1() {
																return F(n).tickCoordsY;
															},
															get x2() {
																return F(e);
															},
															get y2() {
																return F(i);
															},
															get stroke() {
																return t.stroke;
															},
															get motion() {
																return t.motion;
															},
															get class() {
																return F(r);
															}
														});
													});
												}
												V(e, i);
											}, d = (e) => {
												var i = B();
												G(I(i), () => t.Line, (e, i) => {
													i(e, {
														get x1() {
															return F(n).radialTickCoordsX;
														},
														get y1() {
															return F(n).radialTickCoordsY;
														},
														get x2() {
															return F(n).radialTickMarkCoordsX;
														},
														get y2() {
															return F(n).radialTickMarkCoordsY;
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return t.motion;
														},
														get class() {
															return F(r);
														}
													});
												}), V(e, i);
											};
											U(a, (e) => {
												f.orientation === "horizontal" ? e(o) : f.orientation === "vertical" ? e(s, 1) : f.orientation === "back" && f.back ? e(l, 2) : f.orientation === "angle" && e(d, 3);
											}), V(e, i);
										};
										U(p, (e) => {
											l() && e(m);
										});
										var h = L(p, 2), g = (e) => {
											var i = B();
											H(I(i), () => t.tickLabel, () => ({
												props: F(n).tickLabelProps,
												index: F(r)
											})), V(e, i);
										}, _ = (e) => {
											var r = B();
											G(I(r), () => t.Text, (e, t) => {
												t(e, q(() => F(n).tickLabelProps));
											}), V(e, r);
										};
										U(h, (e) => {
											t.tickLabel ? e(g) : e(_, -1);
										}), V(e, o);
									},
									$$slots: { default: !0 }
								});
							}), V(e, i);
						}), V(e, o);
					},
					$$slots: { default: !0 }
				}));
			});
		}
		V(e, r);
	};
	U(m, (e) => {
		f.visible && e(h);
	}), V(e, p), A();
}
// node_modules/layerchart/dist/components/Line/Line.shared.svelte.js
function kw(e, t) {
	return t ? {
		data: e.data,
		x: typeof e.x1 == "string" ? e.x1 : typeof e.x2 == "string" ? e.x2 : void 0,
		y: typeof e.y1 == "string" ? e.y1 : typeof e.y2 == "string" ? e.y2 : void 0,
		color: typeof e.stroke == "string" ? e.stroke : typeof e.fill == "string" ? e.fill : void 0
	} : {};
}
var Aw, jw, Mw = t((() => {
	Y(), es(), X1(), y0(), Y_(), D1(), m0(), c0(), N1(), Aw = (e, t) => t, jw = class {
		#e = () => ({});
		#t = /* @__PURE__ */ M(() => this.#e());
		chartCtx = x1();
		markData = i0();
		geo = O1();
		#n = /* @__PURE__ */ M(() => B1(F(this.#t).x1, F(this.#t).y1, F(this.#t).x2, F(this.#t).y2));
		get dataMode() {
			return F(this.#n);
		}
		set dataMode(e) {
			P(this.#n, e);
		}
		#r = /* @__PURE__ */ M(() => this.dataMode ? this.markData(F(this.#t).data) : []);
		#i = /* @__PURE__ */ M(() => {
			if (!this.dataMode) return [];
			let e = F(this.#t).key ?? Aw;
			return F(this.#r).map((t, n) => {
				let r = e(t, n), i = this.#c(t), a = this.#f?.get(r);
				return {
					d: t,
					key: r,
					x1: a?.x1 ?? i.x1,
					y1: a?.y1 ?? i.y1,
					x2: a?.x2 ?? i.x2,
					y2: a?.y2 ?? i.y2
				};
			});
		});
		get resolvedItems() {
			return F(this.#i);
		}
		set resolvedItems(e) {
			P(this.#i, e);
		}
		#a = l0();
		#o = /* @__PURE__ */ M(() => F(this.#t).z1 == null && F(this.#t).z2 == null || !this.#a() ? null : this.chartCtx.isometricLift);
		#s(e, t) {
			return e == null ? 0 : this.dataMode ? V1(e, t, this.chartCtx.zScale, 0) : typeof e == "number" ? e : 0;
		}
		#c(e) {
			let t = this.#l(e), n = F(this.#o);
			if (!n) return t;
			let r = this.#s(F(this.#t).z1, e), i = this.#s(F(this.#t).z2, e);
			return {
				x1: t.x1 + n.x * r,
				y1: t.y1 + n.y * r,
				x2: t.x2 + n.x * i,
				y2: t.y2 + n.y * i
			};
		}
		#l(e) {
			let t = F(this.#t);
			if (this.geo.projection) {
				let [n, r] = U1(t.x1, t.y1, e, this.geo.projection), [i, a] = U1(t.x2, t.y2, e, this.geo.projection);
				return {
					x1: n,
					y1: r,
					x2: i,
					y2: a
				};
			}
			return {
				x1: V1(t.x1, e, this.chartCtx.xScale, 0),
				y1: V1(t.y1, e, this.chartCtx.yScale, 0),
				x2: V1(t.x2, e, this.chartCtx.xScale, 0),
				y2: V1(t.y2, e, this.chartCtx.yScale, 0)
			};
		}
		#u = /* @__PURE__ */ M(() => g0(F(this.#t).dashArray));
		get dashArrayResolved() {
			return F(this.#u);
		}
		set dashArrayResolved(e) {
			P(this.#u, e);
		}
		#d = /* @__PURE__ */ M(() => this.dashArrayResolved ? this.dashArrayResolved.join(" ") : void 0);
		get dashArrayAttr() {
			return F(this.#d);
		}
		set dashArrayAttr(e) {
			P(this.#d, e);
		}
		#f = null;
		#p;
		#m;
		#h;
		#g;
		get motionX1() {
			return this.#p.current + (F(this.#o)?.x ?? 0) * this.#s(F(this.#t).z1);
		}
		get motionY1() {
			return this.#m.current + (F(this.#o)?.y ?? 0) * this.#s(F(this.#t).z1);
		}
		get motionX2() {
			return this.#h.current + (F(this.#o)?.x ?? 0) * this.#s(F(this.#t).z2);
		}
		get motionY2() {
			return this.#g.current + (F(this.#o)?.y ?? 0) * this.#s(F(this.#t).z2);
		}
		#_ = /* @__PURE__ */ M(() => typeof F(this.#t).fill == "string" ? F(this.#t).fill : void 0);
		get staticFill() {
			return F(this.#_);
		}
		set staticFill(e) {
			P(this.#_, e);
		}
		#v = /* @__PURE__ */ M(() => typeof F(this.#t).fillOpacity == "number" ? F(this.#t).fillOpacity : void 0);
		get staticFillOpacity() {
			return F(this.#v);
		}
		set staticFillOpacity(e) {
			P(this.#v, e);
		}
		#y = /* @__PURE__ */ M(() => typeof F(this.#t).stroke == "string" ? F(this.#t).stroke : void 0);
		get staticStroke() {
			return F(this.#y);
		}
		set staticStroke(e) {
			P(this.#y, e);
		}
		#b = /* @__PURE__ */ M(() => typeof F(this.#t).strokeWidth == "number" ? F(this.#t).strokeWidth : void 0);
		get staticStrokeWidth() {
			return F(this.#b);
		}
		set staticStrokeWidth(e) {
			P(this.#b, e);
		}
		#x = /* @__PURE__ */ M(() => typeof F(this.#t).opacity == "number" ? F(this.#t).opacity : void 0);
		get staticOpacity() {
			return F(this.#x);
		}
		set staticOpacity(e) {
			P(this.#x, e);
		}
		#S = /* @__PURE__ */ M(() => typeof F(this.#t).class == "string" ? F(this.#t).class : void 0);
		get staticClassName() {
			return F(this.#S);
		}
		set staticClassName(e) {
			P(this.#S, e);
		}
		#C = /* @__PURE__ */ M(() => typeof F(this.#t).strokeWidth == "number" ? `${F(this.#t).strokeWidth}px` : "1px");
		get staticHeight() {
			return F(this.#C);
		}
		set staticHeight(e) {
			P(this.#C, e);
		}
		constructor(e) {
			this.#e = e;
			let t = e(), n = t.initialX1 ?? (typeof t.x1 == "number" ? t.x1 : 0), r = t.initialY1 ?? (typeof t.y1 == "number" ? t.y1 : 0), i = t.initialX2 ?? (typeof t.x2 == "number" ? t.x2 : 0), a = t.initialY2 ?? (typeof t.y2 == "number" ? t.y2 : 0);
			if (this.#p = z_(n, () => typeof F(this.#t).x1 == "number" ? F(this.#t).x1 : 0, t.motion), this.#m = z_(r, () => typeof F(this.#t).y1 == "number" ? F(this.#t).y1 : 0, t.motion), this.#h = z_(i, () => typeof F(this.#t).x2 == "number" ? F(this.#t).x2 : 0, t.motion), this.#g = z_(a, () => typeof F(this.#t).y2 == "number" ? F(this.#t).y2 : 0, t.motion), this.#f = H_(t.motion), this.#f) {
				let e = this.#f;
				lr(() => {
					if (!this.dataMode) return;
					let t = F(this.#t).key ?? Aw, n = /* @__PURE__ */ new Set();
					for (let r = 0; r < F(this.#r).length; r++) {
						let i = F(this.#r)[r], a = t(i, r);
						n.add(a);
						let o = this.#c(i);
						Di(() => e.update(a, o));
					}
					Di(() => e.cleanup(n));
				});
			}
		}
	};
}));
// node_modules/layerchart/dist/components/Line/Line.svg.svelte
function Nw(e, t) {
	let n = ko();
	k(t, !0);
	let r = /* @__PURE__ */ K(t, Pw), i = new jw(() => ({
		x1: t.x1,
		y1: t.y1,
		x2: t.x2,
		y2: t.y2,
		marker: t.marker,
		markerStart: t.markerStart,
		markerMid: t.markerMid,
		markerEnd: t.markerEnd,
		z1: t.z1,
		z2: t.z2,
		...r
	})), a = /* @__PURE__ */ M(() => t.markerStart || t.marker ? dv("marker-start", n) : ""), o = /* @__PURE__ */ M(() => t.markerMid || t.marker ? dv("marker-mid", n) : ""), s = /* @__PURE__ */ M(() => t.markerEnd || t.marker ? dv("marker-end", n) : "");
	i.chartCtx.registerComponent({
		name: "Line",
		kind: "mark",
		markInfo: () => kw({
			x1: t.x1,
			y1: t.y1,
			x2: t.x2,
			y2: t.y2,
			...r
		}, i.dataMode)
	});
	var c = B(), l = I(c), u = (e) => {
		var n = Iw(), c = I(n);
		{
			let e = /* @__PURE__ */ M(() => t.markerStart ?? t.marker);
			W5(c, {
				get id() {
					return F(a);
				},
				get marker() {
					return F(e);
				}
			});
		}
		var l = L(c);
		{
			let e = /* @__PURE__ */ M(() => t.markerMid ?? t.marker);
			W5(l, {
				get id() {
					return F(o);
				},
				get marker() {
					return F(e);
				}
			});
		}
		var u = L(l);
		{
			let e = /* @__PURE__ */ M(() => t.markerEnd ?? t.marker);
			W5(u, {
				get id() {
					return F(s);
				},
				get marker() {
					return F(e);
				}
			});
		}
		Fs(L(u), 17, () => i.resolvedItems, (e) => e.key, (e, n) => {
			let c = /* @__PURE__ */ M(() => q1(t.fill, F(n).d, i.chartCtx.cScale)), l = /* @__PURE__ */ M(() => q1(t.stroke, F(n).d, i.chartCtx.cScale)), u = /* @__PURE__ */ M(() => Y1(t.fillOpacity, F(n).d)), d = /* @__PURE__ */ M(() => Y1(t.strokeWidth, F(n).d)), f = /* @__PURE__ */ M(() => Y1(t.opacity, F(n).d)), p = /* @__PURE__ */ M(() => Y1(t.class, F(n).d));
			var m = Fw();
			Ac(m, (e) => ({
				...r,
				x1: F(n).x1,
				y1: F(n).y1,
				x2: F(n).x2,
				y2: F(n).y2,
				fill: F(c),
				stroke: F(l),
				"fill-opacity": F(u),
				"stroke-width": F(d),
				opacity: F(f),
				"marker-start": F(a) ? `url(#${F(a)})` : void 0,
				"marker-mid": F(o) ? `url(#${F(o)})` : void 0,
				"marker-end": F(s) ? `url(#${F(s)})` : void 0,
				"stroke-dasharray": i.dashArrayAttr,
				class: e
			}), [() => W("lc-line", F(p))]), V(e, m);
		}), V(e, n);
	}, d = (e) => {
		var n = Lw(), c = I(n);
		Ac(c, (e) => ({
			...r,
			x1: i.motionX1,
			y1: i.motionY1,
			x2: i.motionX2,
			y2: i.motionY2,
			fill: i.staticFill,
			stroke: i.staticStroke,
			"fill-opacity": i.staticFillOpacity,
			"stroke-width": i.staticStrokeWidth,
			opacity: i.staticOpacity,
			"marker-start": F(a) ? `url(#${F(a)})` : void 0,
			"marker-mid": F(o) ? `url(#${F(o)})` : void 0,
			"marker-end": F(s) ? `url(#${F(s)})` : void 0,
			"stroke-dasharray": i.dashArrayAttr,
			class: e
		}), [() => W("lc-line", i.staticClassName)]);
		var l = L(c);
		{
			let e = /* @__PURE__ */ M(() => t.markerStart ?? t.marker);
			W5(l, {
				get id() {
					return F(a);
				},
				get marker() {
					return F(e);
				}
			});
		}
		var u = L(l);
		{
			let e = /* @__PURE__ */ M(() => t.markerMid ?? t.marker);
			W5(u, {
				get id() {
					return F(o);
				},
				get marker() {
					return F(e);
				}
			});
		}
		var d = L(u);
		{
			let e = /* @__PURE__ */ M(() => t.markerEnd ?? t.marker);
			W5(d, {
				get id() {
					return F(s);
				},
				get marker() {
					return F(e);
				}
			});
		}
		V(e, n);
	};
	U(l, (e) => {
		i.dataMode ? e(u) : e(d, -1);
	}), V(e, c), A();
}
var Pw, Fw, Iw, Lw, Rw = t((() => {
	R(), z(), Y(), bs(), G5(), X1(), Mw(), Pw = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"x1",
		"y1",
		"x2",
		"y2",
		"marker",
		"markerStart",
		"markerMid",
		"markerEnd",
		"z1",
		"z2"
	]), Fw = /* @__PURE__ */ Do("<line></line>"), Iw = /* @__PURE__ */ Do("<!><!><!><!>", 1), Lw = /* @__PURE__ */ Do("<line></line><!><!><!>", 1);
}));
// node_modules/layerchart/dist/components/Text/Text.shared.svelte.js
function zw(e) {
	return /^-?[\d.]+(%|em|rem|px|pt|cm|mm|in)?$/.test(e);
}
function Bw(e) {
	return typeof e == "function" || typeof e == "string" && !zw(e);
}
function Vw(e) {
	if (e && typeof e.getTotalLength == "function") try {
		return e.getTotalLength();
	} catch (e) {
		return console.error("Error getting path length:", e), 0;
	}
	return 0;
}
function Hw(e) {
	if (typeof e == "number") return e;
	let t = e.match(/([\d.]+)(\D+)/), n = Number(t?.[1]);
	switch (t?.[2]) {
		case "px": return n;
		case "em":
		case "rem": return n * 16;
		default: return 0;
	}
}
function Uw(e, t) {
	return e ?? (t == null ? "0.71em" : Hw(t) * .71);
}
function Ww(e, t) {
	return t ? {
		data: e.data,
		x: typeof e.x == "string" ? e.x : void 0,
		y: typeof e.y == "string" ? e.y : void 0,
		color: typeof e.fill == "string" ? e.fill : void 0
	} : {};
}
var Gw, Kw, qw = t((() => {
	Y(), es(), X1(), Y_(), gm(), Ty(), D1(), c0(), N1(), m0(), k0(), Gw = (e, t) => t, Kw = class {
		#e = () => ({});
		#t = /* @__PURE__ */ M(() => this.#e());
		chartCtx = x1();
		markData = i0();
		geo = O1();
		#n = l0();
		#r = /* @__PURE__ */ M(() => F(this.#t).viewport ? w0(this.#n()) : null);
		get viewportMatrix() {
			return F(this.#r);
		}
		set viewportMatrix(e) {
			P(this.#r, e);
		}
		viewportTransform(e, t) {
			let n = this.viewportMatrix;
			return !n || typeof e != "number" || typeof t != "number" ? "" : `translate(${e},${t}) ${C0(n)} translate(${-e},${-t})`;
		}
		#i = /* @__PURE__ */ M(() => E0(this.chartCtx, this.#n, F(this.#t).z, this.dataMode));
		#a(e) {
			return this.chartCtx.heightOf(e, F(this.#t).z)[1];
		}
		#o = /* @__PURE__ */ N();
		get pathRef() {
			return F(this.#o);
		}
		set pathRef(e) {
			P(this.#o, e, !0);
		}
		#s = /* @__PURE__ */ M(() => F(this.#t).data != null || Bw(F(this.#t).x) || Bw(F(this.#t).y));
		get dataMode() {
			return F(this.#s);
		}
		set dataMode(e) {
			P(this.#s, e);
		}
		#c = /* @__PURE__ */ M(() => this.dataMode ? this.markData(F(this.#t).data) : []);
		#l = /* @__PURE__ */ M(() => {
			if (!this.dataMode) return [];
			let e = F(this.#t).key ?? Gw;
			return F(this.#c).map((t, n) => {
				let r = e(t, n), i = this.resolveTextPosition(t), a = this.#u?.get(r), o = F(this.#i) ? this.#a(t) : 0;
				return {
					d: t,
					key: r,
					x: (a?.x ?? i.x) + (F(this.#i)?.x ?? 0) * o,
					y: (a?.y ?? i.y) + (F(this.#i)?.y ?? 0) * o
				};
			});
		});
		get resolvedItems() {
			return F(this.#l);
		}
		set resolvedItems(e) {
			P(this.#l, e);
		}
		resolveTextPosition(e) {
			let t = F(this.#t);
			if (this.geo.projection) {
				let [n, r] = U1(t.x, t.y, e, this.geo.projection);
				return {
					x: n,
					y: r
				};
			}
			let n = typeof t.x == "number" ? t.x : t.x == null && this.chartCtx.config.x != null && Number(this.chartCtx.xGet(e)) || 0, r = typeof t.y == "number" ? t.y : t.y == null && this.chartCtx.config.y != null && Number(this.chartCtx.yGet(e)) || 0;
			return {
				x: V1(t.x, e, this.chartCtx.xScale, n),
				y: V1(t.y, e, this.chartCtx.yScale, r)
			};
		}
		resolveTextValue(e) {
			let t = F(this.#t).value;
			if (typeof t == "function") {
				let n = t(e);
				return n == null ? "" : String(n);
			}
			if (typeof t == "string") {
				let n = pu(e, t);
				return n == null ? "" : String(n);
			}
			return t == null ? "" : String(t);
		}
		#u = null;
		#d;
		#f;
		#p;
		#m(e, t) {
			let n = F(this.#i), r = F(this.#t).z;
			return !n || typeof r != "number" || typeof e != "number" || typeof t != "number" ? {
				x: e,
				y: t
			} : {
				x: e + n.x * r,
				y: t + n.y * r
			};
		}
		get motionX() {
			return this.#m(this.#d.current, this.#f.current).x;
		}
		get motionY() {
			return this.#m(this.#d.current, this.#f.current).y;
		}
		#h = /* @__PURE__ */ M(() => F(this.#t).path ? Vw(this.pathRef) : F(this.#t).width);
		get resolvedWidth() {
			return F(this.#h);
		}
		set resolvedWidth(e) {
			P(this.#h, e);
		}
		#g = /* @__PURE__ */ M(() => ({
			maxChars: void 0,
			position: "end",
			maxWidth: this.resolvedWidth
		}));
		#_ = /* @__PURE__ */ M(() => {
			let e = F(this.#t).truncate;
			return typeof e == "boolean" ? e ? F(this.#g) : !1 : {
				...F(this.#g),
				...e ?? {}
			};
		});
		get truncateConfig() {
			return F(this.#_);
		}
		set truncateConfig(e) {
			P(this.#_, e);
		}
		#v = /* @__PURE__ */ M(() => {
			let e = F(this.#t).value, t = F(this.#t).motion, n = F(this.#t).format;
			if (typeof e == "function" || e == null) return "";
			if (typeof e == "number" && t) {
				let e = this.#p.current;
				return n ? nm(e, n) : String(e);
			}
			return (n ? nm(e, n) : e.toString()).replace(/\\n/g, "\n");
		});
		get rawText() {
			return F(this.#v);
		}
		set rawText(e) {
			P(this.#v, e);
		}
		#y = /* @__PURE__ */ M(() => {
			let e = this.truncateConfig;
			return !e || e === !0 ? this.rawText : yy(this.rawText, e);
		});
		get textValue() {
			return F(this.#y);
		}
		set textValue(e) {
			P(this.#y, e);
		}
		#b = /* @__PURE__ */ M(() => xy("\xA0", void 0) || 0);
		#x = /* @__PURE__ */ M(() => {
			let e = F(this.#t), t = e.width, n = e.scaleToFit ?? !1;
			return this.textValue.split("\n").flatMap((e) => {
				let r = e.split(/(?:(?! +)\s+)/);
				return t == null ? [{ words: r }] : r.reduce((e, r) => {
					let i = e[e.length - 1], a = xy(r, void 0) || 0;
					if (i && (t == null || n || (i.width || 0) + a + F(this.#b) < t)) i.words.push(r), i.width = i.width || 0, i.width += a + F(this.#b);
					else {
						let t = {
							words: [r],
							width: a
						};
						e.push(t);
					}
					return e;
				}, []);
			});
		});
		get wordsByLines() {
			return F(this.#x);
		}
		set wordsByLines(e) {
			P(this.#x, e);
		}
		#S = /* @__PURE__ */ M(() => this.wordsByLines.length);
		get lineCount() {
			return F(this.#S);
		}
		set lineCount(e) {
			P(this.#S, e);
		}
		#C = /* @__PURE__ */ M(() => {
			let e = F(this.#t), t = e.verticalAnchor ?? "end", n = e.lineHeight ?? "1em", r = Uw(e.capHeight, e.fontSize);
			return t === "start" ? Hw(r) : t === "middle" ? (this.lineCount - 1) / 2 * -Hw(n) + Hw(r) / 2 : (this.lineCount - 1) * -Hw(n);
		});
		get startDy() {
			return F(this.#C);
		}
		set startDy(e) {
			P(this.#C, e);
		}
		#w = /* @__PURE__ */ M(() => {
			let e = F(this.#t), t = e.verticalAnchor ?? "end", n = Uw(e.capHeight, e.fontSize);
			return t === "start" ? Hw(n) : t === "middle" ? Hw(n) / 2 : 0;
		});
		get dataModeStartDy() {
			return F(this.#w);
		}
		set dataModeStartDy(e) {
			P(this.#w, e);
		}
		#T = /* @__PURE__ */ M(() => {
			let e = F(this.#t), { x: t, y: n } = this.#m(e.x, e.y), r = e.width;
			if ((e.scaleToFit ?? !1) && this.lineCount > 0 && typeof t == "number" && typeof n == "number" && typeof r == "number") {
				let e = r / (this.wordsByLines[0].width || 1), i = e;
				return `matrix(${e}, 0, 0, ${i}, ${t - e * t}, ${n - i * n})`;
			}
			return "";
		});
		get scaleTransform() {
			return F(this.#T);
		}
		set scaleTransform(e) {
			P(this.#T, e);
		}
		#E = /* @__PURE__ */ M(() => {
			let e = F(this.#t), { x: t, y: n } = this.#m(e.x, e.y);
			return e.rotate ? `rotate(${e.rotate}, ${t}, ${n})` : "";
		});
		get rotateTransform() {
			return F(this.#E);
		}
		set rotateTransform(e) {
			P(this.#E, e);
		}
		#D = /* @__PURE__ */ M(() => F(this.#t).transform ?? `${this.scaleTransform} ${this.rotateTransform}`);
		get transform() {
			return F(this.#D);
		}
		set transform(e) {
			P(this.#D, e);
		}
		#O = /* @__PURE__ */ M(() => typeof F(this.#t).fill == "string" ? F(this.#t).fill : void 0);
		get staticFill() {
			return F(this.#O);
		}
		set staticFill(e) {
			P(this.#O, e);
		}
		#k = /* @__PURE__ */ M(() => typeof F(this.#t).fillOpacity == "number" ? F(this.#t).fillOpacity : void 0);
		get staticFillOpacity() {
			return F(this.#k);
		}
		set staticFillOpacity(e) {
			P(this.#k, e);
		}
		#A = /* @__PURE__ */ M(() => typeof F(this.#t).stroke == "string" ? F(this.#t).stroke : void 0);
		get staticStroke() {
			return F(this.#A);
		}
		set staticStroke(e) {
			P(this.#A, e);
		}
		#j = /* @__PURE__ */ M(() => typeof F(this.#t).strokeWidth == "number" ? F(this.#t).strokeWidth : void 0);
		get staticStrokeWidth() {
			return F(this.#j);
		}
		set staticStrokeWidth(e) {
			P(this.#j, e);
		}
		#M = /* @__PURE__ */ M(() => typeof F(this.#t).opacity == "number" ? F(this.#t).opacity : void 0);
		get staticOpacity() {
			return F(this.#M);
		}
		set staticOpacity(e) {
			P(this.#M, e);
		}
		#N = /* @__PURE__ */ M(() => typeof F(this.#t).class == "string" ? F(this.#t).class : void 0);
		get staticClassName() {
			return F(this.#N);
		}
		set staticClassName(e) {
			P(this.#N, e);
		}
		constructor(e) {
			this.#e = e;
			let t = e(), n = t.initialX ?? (typeof t.x == "function" ? 0 : t.x ?? 0), r = t.initialY ?? (typeof t.y == "function" ? 0 : t.y ?? 0);
			if (this.#d = z_(n, () => {
				let e = F(this.#t).x;
				return typeof e == "number" || typeof e == "string" ? e : 0;
			}, t.motion), this.#f = z_(r, () => {
				let e = F(this.#t).y;
				return typeof e == "number" || typeof e == "string" ? e : 0;
			}, t.motion), this.#p = z_(typeof t.value == "number" ? t.value : 0, () => typeof F(this.#t).value == "number" ? F(this.#t).value : 0, typeof t.value == "number" && t.motion && typeof t.motion == "object" && "type" in t.motion ? t.motion : void 0), this.#u = H_(t.motion), this.#u) {
				let e = this.#u;
				lr(() => {
					if (!this.dataMode) return;
					let t = F(this.#t).key ?? Gw, n = /* @__PURE__ */ new Set();
					for (let r = 0; r < F(this.#c).length; r++) {
						let i = F(this.#c)[r], a = t(i, r);
						n.add(a);
						let o = this.resolveTextPosition(i);
						Di(() => e.update(a, o));
					}
					Di(() => e.cleanup(n));
				});
			}
		}
	};
}));
// node_modules/layerchart/dist/components/Text/Text.svg.svelte
function Jw(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "svgRef", 15), i = J(t, "ref", 15), a = J(t, "pathId", 19, () => dv("text-path", n)), o = /* @__PURE__ */ K(t, Yw), s = new Kw(() => ({
		rotate: t.rotate,
		dx: t.dx,
		dy: t.dy,
		fontSize: t.fontSize,
		viewport: t.viewport,
		z: t.z,
		...o
	})), c = /* @__PURE__ */ N(void 0), l = /* @__PURE__ */ N(void 0);
	dr(() => {
		i(F(c));
	}), dr(() => {
		r(F(l));
	}), s.chartCtx.registerComponent({
		name: "Text",
		kind: "mark",
		markInfo: () => Ww(o, s.dataMode)
	});
	var u = B(), d = I(u), f = (e) => {
		var n = B();
		Fs(I(n), 17, () => s.resolvedItems, (e) => e.key, (e, n) => {
			let r = /* @__PURE__ */ M(() => s.resolveTextValue(F(n).d)), i = /* @__PURE__ */ M(() => q1(t.fill, F(n).d, s.chartCtx.cScale)), a = /* @__PURE__ */ M(() => q1(t.stroke, F(n).d, s.chartCtx.cScale)), c = /* @__PURE__ */ M(() => Y1(t.fillOpacity, F(n).d)), l = /* @__PURE__ */ M(() => Y1(t.strokeWidth, F(n).d)), u = /* @__PURE__ */ M(() => Y1(t.opacity, F(n).d)), d = /* @__PURE__ */ M(() => Y1(t.class, F(n).d)), f = /* @__PURE__ */ M(() => t.rotate ? `rotate(${t.rotate}, ${F(n).x}, ${F(n).y})` : "");
			var p = Xw();
			Ac(p, () => ({
				x: t.dx ?? 0,
				y: t.dy ?? 0,
				...t.svgProps,
				class: ["lc-text-svg", t.svgProps?.class]
			}));
			var m = na(p);
			Ac(m, (e) => ({
				...o,
				x: F(n).x,
				y: F(n).y,
				transform: e,
				"text-anchor": t.textAnchor ?? "start",
				"dominant-baseline": t.dominantBaseline ?? "auto",
				"font-size": t.fontSize,
				fill: F(i),
				"fill-opacity": F(c),
				stroke: F(a),
				"stroke-width": F(l),
				opacity: F(u),
				class: ["lc-text", F(d)]
			}), [() => [s.viewportTransform(F(n).x, F(n).y), t.transform ?? F(f)].filter(Boolean).join(" ") || void 0]);
			var h = na(m), g = ra(h, !0);
			ve(m), ve(p), _r(() => {
				Oc(h, "x", F(n).x), Oc(h, "dy", s.dataModeStartDy), Lo(g, F(r));
			}), V(e, p);
		}), V(e, n);
	}, p = (e) => {
		var n = nT();
		Ac(n, () => ({
			x: t.dx ?? 0,
			y: t.dy ?? 0,
			...t.svgProps,
			class: ["lc-text-svg", t.svgProps?.class]
		}));
		var r = na(n), i = (e) => {
			var n = Qw(), r = I(n);
			gs(na(r), () => t.path, (e) => {
				var n = Zw();
				nl(n, (e) => s.pathRef = e, () => s?.pathRef), _r(() => {
					Oc(n, "id", a()), Oc(n, "d", t.path);
				}), V(e, n);
			}), ve(r);
			var i = L(r);
			Ac(i, () => ({
				...o,
				dy: t.dy ?? 0,
				"font-size": t.fontSize,
				fill: s.staticFill,
				"fill-opacity": s.staticFillOpacity,
				stroke: s.staticStroke,
				"stroke-width": s.staticStrokeWidth,
				opacity: s.staticOpacity,
				transform: t.transform,
				class: ["lc-text", s.staticClassName]
			}));
			var l = na(i), u = ra(l, !0);
			ve(i), nl(i, (e) => P(c, e), () => F(c)), _r((e) => {
				_c(l, `text-anchor: ${t.textAnchor ?? "start" ?? ""};`), Oc(l, "dominant-baseline", t.dominantBaseline ?? "auto"), Oc(l, "href", `#${a() ?? ""}`), Oc(l, "startOffset", t.startOffset ?? "0%"), Lo(u, e);
			}, [() => s.wordsByLines.map((e) => e.words.join(" ")).join()]), V(e, n);
		}, u = (e) => {
			var n = tT();
			Ac(n, (e) => ({
				...o,
				x: s.motionX,
				y: s.motionY,
				transform: e,
				"text-anchor": t.textAnchor ?? "start",
				"dominant-baseline": t.dominantBaseline ?? "auto",
				"font-size": t.fontSize,
				fill: s.staticFill,
				"fill-opacity": s.staticFillOpacity,
				stroke: s.staticStroke,
				"stroke-width": s.staticStrokeWidth,
				opacity: s.staticOpacity,
				class: ["lc-text", s.staticClassName]
			}), [() => [s.viewportTransform(s.motionX, s.motionY), s.transform].filter(Boolean).join(" ")]);
			var r = na(n), i = (e) => {
				var n = B();
				Fs(I(n), 17, () => t.segments, ks, (e, t, n) => {
					var r = $w(), i = ra(r, !0);
					_r(() => {
						Oc(r, "dy", n === 0 ? s.startDy : 0), mc(r, 0, xs(["lc-text-tspan", F(t).class])), Lo(i, F(t).value);
					}), V(e, r);
				}), V(e, n);
			}, a = (e) => {
				var n = B();
				Fs(I(n), 17, () => s.wordsByLines, ks, (e, n, r) => {
					var i = eT(), a = ra(i, !0);
					_r((e, t) => {
						Oc(i, "x", s.motionX), Oc(i, "dy", e), Lo(a, t);
					}, [() => r === 0 ? s.startDy : Hw(t.lineHeight ?? "1em"), () => F(n).words.join(" ")]), V(e, i);
				}), V(e, n);
			};
			U(r, (e) => {
				t.segments ? e(i) : e(a, -1);
			}), ve(n), nl(n, (e) => P(c, e), () => F(c)), V(e, n);
		};
		U(r, (e) => {
			t.path ? e(i) : e(u, -1);
		}), ve(n), nl(n, (e) => P(l, e), () => F(l)), V(e, n);
	};
	U(d, (e) => {
		s.dataMode ? e(f) : e(p, -1);
	}), V(e, u), A();
}
var Yw, Xw, Zw, Qw, $w, eT, tT, nT, rT = t((() => {
	R(), z(), Y(), X1(), qw(), Yw = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"svgRef",
		"ref",
		"pathId",
		"rotate",
		"dx",
		"dy",
		"fontSize",
		"viewport",
		"z"
	]), Xw = /* @__PURE__ */ Do("<svg><text><tspan class=\"lc-text-tspan\"> </tspan></text></svg>"), Zw = /* @__PURE__ */ Do("<path></path>"), Qw = /* @__PURE__ */ Do("<defs><!></defs><text><textPath class=\"lc-text-path\"> </textPath></text>", 1), $w = /* @__PURE__ */ Do("<tspan> </tspan>"), eT = /* @__PURE__ */ Do("<tspan class=\"lc-text-tspan\"> </tspan>"), tT = /* @__PURE__ */ Do("<text><!></text>"), nT = /* @__PURE__ */ Do("<svg><!></svg>");
}));
Y(), du(), r1(), g1(), D1(), c0();
var iT = class {
	#e = () => ({});
	ctx = x1();
	markData = i0();
	constructor(e) {
		this.#e = e, this.ctx.registerComponent({
			name: "Rule",
			kind: "composite-mark"
		});
	}
	#t = /* @__PURE__ */ M(() => this.markData(this.#e().data));
	get data() {
		return F(this.#t);
	}
	set data(e) {
		P(this.#t, e);
	}
	#n = /* @__PURE__ */ M(() => {
		let e = this.#e().x;
		return typeof e == "number" || e instanceof Date || e === !0 || e === "$left" || e === "$right" || Q(this.ctx.xScale) && this.ctx.xDomain.includes(e);
	});
	get singleX() {
		return F(this.#n);
	}
	set singleX(e) {
		P(this.#n, e);
	}
	#r = /* @__PURE__ */ M(() => {
		let e = this.#e().y;
		return typeof e == "number" || e instanceof Date || e === !0 || e === "$bottom" || e === "$top" || Q(this.ctx.yScale) && this.ctx.yDomain.includes(e);
	});
	get singleY() {
		return F(this.#r);
	}
	set singleY(e) {
		P(this.#r, e);
	}
	#i = /* @__PURE__ */ M(() => Nl(this.ctx.xRange));
	get xRangeMinMax() {
		return F(this.#i);
	}
	set xRangeMinMax(e) {
		P(this.#i, e);
	}
	#a = /* @__PURE__ */ M(() => Nl(this.ctx.yRange));
	get yRangeMinMax() {
		return F(this.#a);
	}
	set yRangeMinMax(e) {
		P(this.#a, e);
	}
	#o = /* @__PURE__ */ M(() => {
		let e = this.#e(), t = e.x ?? !1, n = e.y ?? !1, r = e.xOffset ?? 0, i = e.yOffset ?? 0, a = e.stroke, o = [];
		if (this.singleX) {
			let e = t === !0 || t === "$left" ? this.xRangeMinMax[0] : t === "$right" ? this.xRangeMinMax[1] : this.ctx.xScale(t) + r;
			o.push({
				x1: e,
				y1: this.ctx.yRange[0] || 0,
				x2: e,
				y2: this.ctx.yRange[1] || 0,
				axis: "x"
			});
		}
		if (this.singleY) {
			let e = n === !0 || n === "$bottom" ? this.yRangeMinMax[1] : n === "$top" ? this.yRangeMinMax[0] : this.ctx.yScale(n) + i;
			o.push({
				x1: this.ctx.xRange[0] || 0,
				y1: e,
				x2: this.ctx.xRange[1] || 0,
				y2: e,
				axis: "y"
			});
		}
		if (!this.singleX && !this.singleY) {
			let e = t === !1 ? this.ctx.x : X_(t), s = n === !1 ? this.ctx.y : X_(n), c = Q(this.ctx.xScale) ? this.ctx.xScale.bandwidth() / 2 : 0, l = Q(this.ctx.yScale) ? this.ctx.yScale.bandwidth() / 2 : 0;
			for (let t of this.data) {
				let n = e(t), u = s(t), d = Array.isArray(n) ? n[0] : c1(this.ctx.xScale) ? 0 : n, f = Array.isArray(n) ? n[1] : n, p = Array.isArray(u) ? u[0] : c1(this.ctx.yScale) ? 0 : u, m = Array.isArray(u) ? u[1] : u;
				o.push({
					x1: this.ctx.xScale(d) + c + r,
					y1: this.ctx.yScale(p) + l + i,
					x2: this.ctx.xScale(f) + c + r,
					y2: this.ctx.yScale(m) + l + i,
					axis: Array.isArray(u) || Q(this.ctx.xScale) ? "x" : "y",
					stroke: a ?? this.ctx.config.c ? this.ctx.cGet(t) : null
				});
			}
		}
		return o.filter((e) => e.x1 >= this.xRangeMinMax[0] && e.x2 <= this.xRangeMinMax[1] && e.y1 >= this.yRangeMinMax[0] && e.y2 <= this.yRangeMinMax[1]);
	});
	get lines() {
		return F(this.#o);
	}
	set lines(e) {
		P(this.#o, e);
	}
};
R(), z(), Y(), O5(), bs();
var aT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"Group",
	"Line",
	"Circle",
	"data",
	"x",
	"xOffset",
	"y",
	"yOffset",
	"stroke",
	"seriesKey",
	"class",
	"children"
]);
function oT(e, t) {
	k(t, !0);
	let n = J(t, "x", 3, !1), r = J(t, "xOffset", 3, 0), i = J(t, "y", 3, !1), a = J(t, "yOffset", 3, 0), o = /* @__PURE__ */ K(t, aT), s = new iT(() => ({
		data: t.data,
		x: n(),
		xOffset: r(),
		y: i(),
		yOffset: a(),
		stroke: t.stroke
	}));
	var c = B();
	G(I(c), () => t.Group, (e, n) => {
		n(e, {
			class: "lc-rule-g",
			get seriesKey() {
				return t.seriesKey;
			},
			children: (e, n) => {
				var r = B();
				Fs(I(r), 17, () => s.lines, ks, (e, n) => {
					let r = /* @__PURE__ */ M(() => F(n).stroke ?? t.stroke);
					var i = B(), a = I(i), c = (e) => {
						var i = B(), a = I(i), s = (e) => {
							let i = /* @__PURE__ */ M(() => {
								let [e, t] = Ex(F(n).x1, F(n).y1);
								return {
									x1: e,
									y1: t
								};
							}), a = /* @__PURE__ */ M(() => {
								let [e, t] = Ex(F(n).x2, F(n).y2);
								return {
									x2: e,
									y2: t
								};
							});
							var s = B(), c = I(s);
							{
								let e = /* @__PURE__ */ M(() => W("lc-rule-x-radial-line", t.class));
								G(c, () => t.Line, (t, n) => {
									n(t, q(() => o, {
										get x1() {
											return F(i).x1;
										},
										get y1() {
											return F(i).y1;
										},
										get x2() {
											return F(a).x2;
										},
										get y2() {
											return F(a).y2;
										},
										get stroke() {
											return F(r);
										},
										get class() {
											return F(e);
										}
									}));
								});
							}
							V(e, s);
						}, c = (e) => {
							var i = B(), a = I(i);
							{
								let e = /* @__PURE__ */ M(() => W("lc-rule-y-radial-circle", t.class));
								G(a, () => t.Circle, (t, i) => {
									i(t, {
										get r() {
											return F(n).y1;
										},
										get stroke() {
											return F(r);
										},
										get class() {
											return F(e);
										}
									});
								});
							}
							V(e, i);
						};
						U(a, (e) => {
							F(n).axis === "x" ? e(s) : F(n).axis === "y" && e(c, 1);
						}), V(e, i);
					}, l = (e) => {
						var i = B(), a = I(i);
						{
							let e = /* @__PURE__ */ M(() => W(F(n).axis === "x" ? "lc-rule-x-line" : "lc-rule-y-line", t.class));
							G(a, () => t.Line, (t, i) => {
								i(t, q(() => o, {
									get x1() {
										return F(n).x1;
									},
									get y1() {
										return F(n).y1;
									},
									get x2() {
										return F(n).x2;
									},
									get y2() {
										return F(n).y2;
									},
									get stroke() {
										return F(r);
									},
									get class() {
										return F(e);
									}
								}));
							});
						}
						V(e, i);
					};
					U(a, (e) => {
						s.ctx.radial ? e(c) : e(l, -1);
					}), V(e, i);
				}), V(e, r);
			},
			$$slots: { default: !0 }
		});
	}), V(e, c), A();
}
// node_modules/layerchart/dist/components/Circle/Circle.shared.svelte.js
function sT(e, t, n, r) {
	let i = typeof t.cx == "number" ? t.cx : t.cx == null && n.config.x != null && Number(n.xGet(e)) || 0, a = typeof t.cy == "number" ? t.cy : t.cy == null && n.config.y != null && Number(n.yGet(e)) || 0, o = typeof t.r == "number" ? t.r : t.r == null && n.config.r != null && Number(n.rGet(e)) || 1;
	if (r.projection) {
		let [i, a] = U1(t.cx, t.cy, e, r.projection);
		return {
			cx: i,
			cy: a,
			r: V1(t.r, e, n.rScale, o)
		};
	}
	return {
		cx: V1(t.cx, e, n.xScale, i),
		cy: V1(t.cy, e, n.yScale, a),
		r: V1(t.r, e, n.rScale, o)
	};
}
function cT(e, t) {
	return t ? {
		data: e.data,
		x: typeof e.cx == "string" ? e.cx : void 0,
		y: typeof e.cy == "string" ? e.cy : void 0,
		color: typeof e.fill == "string" ? e.fill : void 0
	} : {};
}
var lT, uT, dT = t((() => {
	Y(), es(), X1(), y0(), Y_(), D1(), c0(), N1(), m0(), k0(), lT = (e, t) => t, uT = class {
		#e = () => ({});
		chartCtx = x1();
		markData = i0();
		geo = O1();
		#t = l0();
		#n = /* @__PURE__ */ M(() => E0(this.chartCtx, this.#t, this.#e().z, this.dataMode));
		#r = /* @__PURE__ */ M(() => this.#e().viewport ? w0(this.#t()) : null);
		get viewportMatrix() {
			return F(this.#r);
		}
		set viewportMatrix(e) {
			P(this.#r, e);
		}
		viewportTransform(e, t) {
			let n = this.viewportMatrix;
			return n ? `translate(${e},${t}) ${C0(n)} translate(${-e},${-t})` : "";
		}
		#i = /* @__PURE__ */ M(() => g0(this.#e().dashArray));
		get dashArrayResolved() {
			return F(this.#i);
		}
		set dashArrayResolved(e) {
			P(this.#i, e);
		}
		#a = /* @__PURE__ */ M(() => this.dashArrayResolved ? this.dashArrayResolved.join(" ") : void 0);
		get dashArrayAttr() {
			return F(this.#a);
		}
		set dashArrayAttr(e) {
			P(this.#a, e);
		}
		#o = /* @__PURE__ */ M(() => this.#e().data != null || B1(this.#e().cx, this.#e().cy, this.#e().r));
		get dataMode() {
			return F(this.#o);
		}
		set dataMode(e) {
			P(this.#o, e);
		}
		#s = /* @__PURE__ */ M(() => this.dataMode ? this.markData(this.#e().data) : []);
		#c = null;
		#l = /* @__PURE__ */ M(() => {
			if (!this.dataMode) return [];
			let e = this.#e(), t = e.key ?? lT, n = F(this.#s).map((n, r) => {
				let i = t(n, r), a = sT(n, e, this.chartCtx, this.geo), o = this.#c?.get(i);
				return {
					d: n,
					key: i,
					cx: o?.cx ?? a.cx,
					cy: o?.cy ?? a.cy,
					r: o?.r ?? a.r
				};
			}), r = this.#t(), i = F(this.#n);
			return !r || !i ? n : D0(n, ["cx", "cy"], r, i, (t) => this.chartCtx.heightOf(t.d, e.z)[1]);
		});
		get resolvedItems() {
			return F(this.#l);
		}
		set resolvedItems(e) {
			P(this.#l, e);
		}
		#u;
		#d;
		#f;
		#p = /* @__PURE__ */ M(() => typeof this.#e().fill == "string" ? this.#e().fill : void 0);
		get staticFill() {
			return F(this.#p);
		}
		set staticFill(e) {
			P(this.#p, e);
		}
		#m = /* @__PURE__ */ M(() => typeof this.#e().fillOpacity == "number" ? this.#e().fillOpacity : void 0);
		get staticFillOpacity() {
			return F(this.#m);
		}
		set staticFillOpacity(e) {
			P(this.#m, e);
		}
		#h = /* @__PURE__ */ M(() => typeof this.#e().stroke == "string" ? this.#e().stroke : void 0);
		get staticStroke() {
			return F(this.#h);
		}
		set staticStroke(e) {
			P(this.#h, e);
		}
		#g = /* @__PURE__ */ M(() => typeof this.#e().strokeWidth == "number" ? this.#e().strokeWidth : void 0);
		get staticStrokeWidth() {
			return F(this.#g);
		}
		set staticStrokeWidth(e) {
			P(this.#g, e);
		}
		#_ = /* @__PURE__ */ M(() => typeof this.#e().opacity == "number" ? this.#e().opacity : void 0);
		get staticOpacity() {
			return F(this.#_);
		}
		set staticOpacity(e) {
			P(this.#_, e);
		}
		#v = /* @__PURE__ */ M(() => typeof this.#e().class == "string" ? this.#e().class : void 0);
		get staticClassName() {
			return F(this.#v);
		}
		set staticClassName(e) {
			P(this.#v, e);
		}
		constructor(e) {
			this.#e = e;
			let t = e(), n = t.initialCx ?? (typeof t.cx == "number" ? t.cx : 0), r = t.initialCy ?? (typeof t.cy == "number" ? t.cy : 0), i = t.initialR ?? (typeof t.r == "number" ? t.r : 1);
			if (this.#u = z_(n, () => typeof e().cx == "number" ? e().cx : 0, t.motion), this.#d = z_(r, () => typeof e().cy == "number" ? e().cy : 0, t.motion), this.#f = z_(i, () => typeof e().r == "number" ? e().r : 1, t.motion), this.#c = H_(t.motion), this.#c) {
				let t = this.#c;
				lr(() => {
					if (!this.dataMode) return;
					let n = e(), r = n.key ?? lT, i = /* @__PURE__ */ new Set();
					for (let e = 0; e < F(this.#s).length; e++) {
						let a = F(this.#s)[e], o = r(a, e);
						i.add(o);
						let s = sT(a, n, this.chartCtx, this.geo);
						Di(() => t.update(o, s));
					}
					Di(() => t.cleanup(i));
				});
			}
		}
		#y(e) {
			let t = this.#e().z;
			return F(this.#n) && typeof t == "number" ? F(this.#n)[e] * t : 0;
		}
		get motionCx() {
			return this.#u.current + this.#y("x");
		}
		get motionCy() {
			return this.#d.current + this.#y("y");
		}
		get motionR() {
			return this.#f.current;
		}
	};
}));
// node_modules/layerchart/dist/components/Circle/Circle.svg.svelte
function fT(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = /* @__PURE__ */ K(t, pT), i = new uT(() => r), a = /* @__PURE__ */ M(() => Ae(r, ["z", "viewport"])), o = /* @__PURE__ */ N(void 0);
	dr(() => {
		n(F(o));
	}), i.chartCtx.registerComponent({
		name: "Circle",
		kind: "mark",
		markInfo: () => cT(F(a), i.dataMode)
	});
	var s = B(), c = I(s), l = (e) => {
		var t = B();
		Fs(I(t), 17, () => i.resolvedItems, (e) => e.key, (e, t) => {
			let n = /* @__PURE__ */ M(() => q1(F(a).fill, F(t).d, i.chartCtx.cScale)), r = /* @__PURE__ */ M(() => q1(F(a).stroke, F(t).d, i.chartCtx.cScale)), o = /* @__PURE__ */ M(() => Y1(F(a).fillOpacity, F(t).d)), s = /* @__PURE__ */ M(() => Y1(F(a).strokeWidth, F(t).d)), c = /* @__PURE__ */ M(() => Y1(F(a).opacity, F(t).d)), l = /* @__PURE__ */ M(() => Y1(F(a).class, F(t).d));
			var u = mT();
			Ac(u, (e, l) => ({
				...F(a),
				cx: F(t).cx,
				cy: F(t).cy,
				r: F(t).r,
				transform: e,
				fill: F(n),
				"fill-opacity": F(o),
				stroke: F(r),
				"stroke-width": F(s),
				opacity: F(c),
				"stroke-dasharray": i.dashArrayAttr,
				class: l
			}), [() => i.viewportTransform(F(t).cx, F(t).cy) || void 0, () => W("lc-circle", F(l))]), V(e, u);
		}), V(e, t);
	}, u = (e) => {
		var t = mT();
		Ac(t, (e, t) => ({
			...F(a),
			cx: i.motionCx,
			cy: i.motionCy,
			r: i.motionR,
			transform: e,
			fill: i.staticFill,
			"fill-opacity": i.staticFillOpacity,
			stroke: i.staticStroke,
			"stroke-width": i.staticStrokeWidth,
			opacity: i.staticOpacity,
			"stroke-dasharray": i.dashArrayAttr,
			class: t
		}), [() => i.viewportTransform(i.motionCx, i.motionCy) || void 0, () => W("lc-circle", i.staticClassName)]), nl(t, (e) => P(o, e), () => F(o)), V(e, t);
	};
	U(c, (e) => {
		i.dataMode ? e(l) : e(u, -1);
	}), V(e, s), A();
}
var pT, mT, hT = t((() => {
	R(), z(), Y(), bs(), X1(), dT(), pT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref"
	]), mT = /* @__PURE__ */ Do("<circle></circle>");
}));
R(), z(), Y(), I0(), Rw(), hT();
var gT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function _T(e, t) {
	let n = /* @__PURE__ */ K(t, gT);
	oT(e, q({
		get Group() {
			return N0;
		},
		get Line() {
			return Nw;
		},
		get Circle() {
			return fT;
		}
	}, () => n));
}
R(), z(), Y(), I0(), Rw(), rT();
var vT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function yT(e, t) {
	let n = /* @__PURE__ */ K(t, vT);
	Ow(e, q({
		get Group() {
			return N0;
		},
		get Line() {
			return Nw;
		},
		get Text() {
			return Jw;
		},
		get Rule() {
			return _T;
		}
	}, () => n));
}
// node_modules/layerchart/dist/components/Line/Line.canvas.svelte
function bT(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, xT), r = new jw(() => n);
	function i(e, n, i, a, o, s, c) {
		return e ? vu({ styles: { strokeWidth: o ?? r.staticStrokeWidth } }, e) : {
			styles: {
				fill: n ?? t.fill,
				fillOpacity: a ?? r.staticFillOpacity,
				stroke: i ?? t.stroke,
				strokeWidth: o ?? r.staticStrokeWidth,
				opacity: s ?? r.staticOpacity
			},
			classes: W("lc-line", c ?? r.staticClassName),
			style: [t.style, r.dashArrayAttr ? `stroke-dasharray: ${r.dashArrayAttr}` : void 0].filter(Boolean).join("; ") || void 0
		};
	}
	function a(e, n) {
		if (r.dataMode) for (let a of r.resolvedItems) {
			let o = i(n, q1(t.fill, a.d, r.chartCtx.cScale), q1(t.stroke, a.d, r.chartCtx.cScale), Y1(t.fillOpacity, a.d), Y1(t.strokeWidth, a.d), Y1(t.opacity, a.d), Y1(t.class, a.d));
			M7(e, `M ${a.x1},${a.y1} L ${a.x2},${a.y2}`, o);
		}
		else {
			let t = i(n);
			M7(e, `M ${r.motionX1},${r.motionY1} L ${r.motionX2},${r.motionY2}`, t);
		}
	}
	let o = J7(() => t.fill), s = J7(() => t.stroke);
	r.chartCtx.registerComponent({
		name: "Line",
		kind: "mark",
		markInfo: () => kw(n, r.dataMode),
		canvasRender: {
			render: a,
			events: {
				click: t.onclick,
				pointerenter: t.onpointerenter,
				pointermove: t.onpointermove,
				pointerleave: t.onpointerleave
			},
			deps: () => [
				r.dataMode,
				r.dataMode ? r.resolvedItems : null,
				r.motionX1,
				r.motionY1,
				r.motionX2,
				r.motionY2,
				o.current,
				s.current,
				t.strokeWidth,
				t.opacity,
				t.class,
				t.style,
				r.dashArrayAttr
			]
		}
	}), A();
}
var xT, ST = t((() => {
	R(), z(), Y(), bs(), gm(), q7(), X1(), Y7(), Mw(), xT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Text/Text.canvas.svelte
function CT(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, wT), r = new Kw(() => n);
	function i(e, n, i, a, o, s, c) {
		return e ? vu({ styles: { strokeWidth: o ?? r.staticStrokeWidth } }, e) : {
			styles: {
				fill: n ?? t.fill,
				fillOpacity: a ?? r.staticFillOpacity,
				stroke: i ?? t.stroke,
				strokeWidth: o ?? r.staticStrokeWidth,
				opacity: s ?? r.staticOpacity,
				paintOrder: "stroke",
				...t.fontSize == null ? {} : { fontSize: typeof t.fontSize == "number" ? `${t.fontSize}px` : t.fontSize },
				...(t.textAnchor ?? "start") === "start" ? {} : { textAnchor: t.textAnchor }
			},
			classes: W("lc-text", c ?? r.staticClassName),
			style: t.style
		};
	}
	function a(e, t, n) {
		let i = r.viewportMatrix;
		i && (e.translate(t, n), e.transform(i.a, i.b, i.c, i.d, 0, 0), e.translate(-t, -n));
	}
	function o(e, n) {
		let o = t.textAnchor ?? "start";
		t.verticalAnchor;
		let s = t.lineHeight ?? "1em", c = t.dx ?? 0, l = t.dy ?? 0, u = t.rotate;
		if (r.dataMode) {
			let s = i(n), d = W7(e.canvas, s);
			e.font = `${d.fontSize} ${d.fontFamily}`, e.textAlign = o === "middle" ? "center" : o === "end" ? "end" : "start";
			for (let o of r.resolvedItems) {
				let s = r.resolveTextValue(o.d), d = i(n, q1(t.fill, o.d, r.chartCtx.cScale), q1(t.stroke, o.d, r.chartCtx.cScale), Y1(t.fillOpacity, o.d), Y1(t.strokeWidth, o.d), Y1(t.opacity, o.d), Y1(t.class, o.d));
				if (e.save(), a(e, o.x + Hw(c), o.y + Hw(l)), u !== void 0) {
					let t = Hv(u);
					e.translate(o.x, o.y), e.rotate(t), e.translate(-o.x, -o.y);
				}
				N7(e, s, {
					x: o.x + Hw(c),
					y: o.y + Hw(l) + r.dataModeStartDy
				}, d), e.restore();
			}
		} else {
			let d = i(n), f = Hw(s), p = Hw(r.motionY) + Hw(l) + Hw(r.startDy), m = Hw(r.motionX) + Hw(c);
			if (e.save(), a(e, m, Hw(r.motionY) + Hw(l)), u !== void 0) {
				let t = Hw(r.motionX), n = Hw(r.motionY), i = Hv(u);
				e.translate(t, n), e.rotate(i), e.translate(-t, -n);
			}
			let h = W7(e.canvas, d);
			if (e.font = `${h.fontSize} ${h.fontFamily}`, e.textAlign = o === "middle" ? "center" : o === "end" ? "end" : "start", t.segments) {
				let r = m;
				for (let a of t.segments) {
					let t = i(n, void 0, void 0, void 0, void 0, void 0, a.class), o = String(a.value), s = W7(e.canvas, t);
					e.font = `${s.fontWeight || ""} ${s.fontSize || "10px"} ${s.fontFamily || "sans-serif"}`.trim(), N7(e, o, {
						x: r,
						y: p
					}, t), r += e.measureText(o).width;
				}
			} else for (let t = 0; t < r.wordsByLines.length; t++) N7(e, r.wordsByLines[t].words.join(" "), {
				x: m,
				y: p + t * f
			}, d);
			e.restore();
		}
	}
	let s = J7(() => t.fill), c = J7(() => t.stroke);
	r.chartCtx.registerComponent({
		name: "Text",
		kind: "mark",
		markInfo: () => Ww(n, r.dataMode),
		canvasRender: {
			render: o,
			deps: () => [
				r.dataMode,
				r.dataMode ? r.resolvedItems : null,
				t.value,
				t.segments,
				r.motionX,
				r.motionY,
				s.current,
				c.current,
				t.strokeWidth,
				t.opacity,
				t.class,
				r.truncateConfig,
				t.rotate,
				r.viewportMatrix,
				t.fontSize,
				t.lineHeight,
				t.textAnchor,
				t.verticalAnchor
			]
		}
	}), A();
}
var wT, TT = t((() => {
	R(), z(), Y(), bs(), gm(), q7(), X1(), Y7(), qw(), wT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Circle/Circle.canvas.svelte
function ET(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, DT), r = new uT(() => n);
	function i(e, n, i, a, o, s, c) {
		return e ? vu({ styles: { strokeWidth: o ?? r.staticStrokeWidth } }, e) : {
			styles: {
				fill: n ?? t.fill,
				fillOpacity: a ?? r.staticFillOpacity,
				stroke: i ?? t.stroke,
				strokeWidth: o ?? r.staticStrokeWidth,
				opacity: s ?? r.staticOpacity
			},
			classes: W("lc-circle", c ?? r.staticClassName),
			style: [t.style, r.dashArrayAttr ? `stroke-dasharray: ${r.dashArrayAttr}` : void 0].filter(Boolean).join("; ") || void 0
		};
	}
	function a(e, n) {
		if (r.dataMode) for (let a of r.resolvedItems) {
			let o = i(n, q1(t.fill, a.d, r.chartCtx.cScale), q1(t.stroke, a.d, r.chartCtx.cScale), Y1(t.fillOpacity, a.d), Y1(t.strokeWidth, a.d), Y1(t.opacity, a.d), Y1(t.class, a.d)), s = r.viewportMatrix;
			s ? (e.save(), e.translate(a.cx, a.cy), e.transform(s.a, s.b, s.c, s.d, 0, 0), e.translate(-a.cx, -a.cy), F7(e, a, o), e.restore()) : F7(e, a, o);
		}
		else {
			let t = i(n), a = {
				cx: r.motionCx,
				cy: r.motionCy,
				r: r.motionR
			}, o = r.viewportMatrix;
			o ? (e.save(), e.translate(a.cx, a.cy), e.transform(o.a, o.b, o.c, o.d, 0, 0), e.translate(-a.cx, -a.cy), F7(e, a, t), e.restore()) : F7(e, a, t);
		}
	}
	let o = J7(() => t.fill), s = J7(() => t.stroke);
	r.chartCtx.registerComponent({
		name: "Circle",
		kind: "mark",
		markInfo: () => cT(n, r.dataMode),
		canvasRender: {
			render: a,
			events: {
				click: t.onclick,
				pointerdown: t.onpointerdown,
				pointerenter: t.onpointerenter,
				pointermove: t.onpointermove,
				pointerleave: t.onpointerleave
			},
			deps: () => [
				r.viewportMatrix,
				r.dataMode,
				r.dataMode ? r.resolvedItems : null,
				r.motionCx,
				r.motionCy,
				r.motionR,
				o.current,
				t.fillOpacity,
				s.current,
				t.strokeWidth,
				t.opacity,
				t.class,
				t.style,
				r.dashArrayAttr
			]
		}
	}), A();
}
var DT, OT = t((() => {
	R(), z(), Y(), bs(), gm(), q7(), X1(), Y7(), dT(), DT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
R(), z(), Y(), z0(), ST(), OT();
var kT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function AT(e, t) {
	let n = /* @__PURE__ */ K(t, kT);
	oT(e, q({
		get Group() {
			return L0;
		},
		get Line() {
			return bT;
		},
		get Circle() {
			return ET;
		}
	}, () => n));
}
R(), z(), Y(), z0(), ST(), TT();
var jT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function MT(e, t) {
	let n = /* @__PURE__ */ K(t, jT);
	Ow(e, q({
		get Group() {
			return L0;
		},
		get Line() {
			return bT;
		},
		get Text() {
			return CT;
		},
		get Rule() {
			return AT;
		}
	}, () => n));
}
// node_modules/layerchart/dist/components/Line/Line.html.svelte
function NT(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, PT), r = new jw(() => n);
	r.chartCtx.registerComponent({
		name: "Line",
		kind: "mark",
		markInfo: () => kw(n, r.dataMode)
	});
	var i = B(), a = I(i), o = (e) => {
		var n = B();
		Fs(I(n), 17, () => r.resolvedItems, (e) => e.key, (e, n) => {
			let i = /* @__PURE__ */ M(() => q1(t.stroke, F(n).d, r.chartCtx.cScale)), a = /* @__PURE__ */ M(() => Y1(t.strokeWidth, F(n).d)), o = /* @__PURE__ */ M(() => Y1(t.opacity, F(n).d)), s = /* @__PURE__ */ M(() => Y1(t.class, F(n).d)), c = /* @__PURE__ */ M(() => Gv({
				x: F(n).x1,
				y: F(n).y1
			}, {
				x: F(n).x2,
				y: F(n).y2
			}));
			var l = FT();
			let u;
			_r((e, s) => {
				mc(l, 1, e), u = _c(l, t.style, u, {
					position: "absolute",
					left: `${F(n).x1 ?? ""}px`,
					top: `${F(n).y1 ?? ""}px`,
					width: `${F(c).length ?? ""}px`,
					height: `${F(a) ?? 1 ?? ""}px`,
					transform: `translateY(-50%) rotate(${F(c).angle ?? ""}deg)`,
					"transform-origin": "0 50%",
					opacity: F(o),
					background: s,
					"background-color": r.dashArrayResolved ? void 0 : F(i)
				});
			}, [() => xs(W("lc-line", F(s))), () => r.dashArrayResolved ? _0(r.dashArrayResolved, F(i) ?? "var(--stroke-color)") : void 0]), V(e, l);
		}), V(e, n);
	}, s = (e) => {
		let n = /* @__PURE__ */ M(() => Gv({
			x: r.motionX1,
			y: r.motionY1
		}, {
			x: r.motionX2,
			y: r.motionY2
		}));
		var i = FT();
		let a;
		_r((e, o) => {
			mc(i, 1, e), a = _c(i, t.style, a, {
				position: "absolute",
				left: `${r.motionX1 ?? ""}px`,
				top: `${r.motionY1 ?? ""}px`,
				width: `${F(n).length ?? ""}px`,
				height: r.staticHeight,
				transform: `translateY(-50%) rotate(${F(n).angle ?? ""}deg)`,
				"transform-origin": "0 50%",
				opacity: r.staticOpacity,
				background: o,
				"background-color": r.dashArrayResolved ? void 0 : r.staticStroke
			});
		}, [() => xs(W("lc-line", r.staticClassName)), () => r.dashArrayResolved ? _0(r.dashArrayResolved, r.staticStroke ?? "var(--stroke-color)") : void 0]), V(e, i);
	};
	U(a, (e) => {
		r.dataMode ? e(o) : e(s, -1);
	}), V(e, i), A();
}
var PT, FT, IT = t((() => {
	R(), z(), Y(), bs(), X1(), y0(), Mw(), PT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]), FT = /* @__PURE__ */ To("<div></div>");
}));
// node_modules/layerchart/dist/components/Text/Text.html.svelte
function LT(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, RT), r = new Kw(() => n), i = /* @__PURE__ */ M(() => r.viewportMatrix ? C0(r.viewportMatrix) : "");
	r.chartCtx.registerComponent({
		name: "Text",
		kind: "mark",
		markInfo: () => Ww(n, r.dataMode)
	});
	var a = B(), o = I(a), s = (e) => {
		var n = B();
		Fs(I(n), 17, () => r.resolvedItems, (e) => e.key, (e, n) => {
			let a = /* @__PURE__ */ M(() => r.resolveTextValue(F(n).d)), o = /* @__PURE__ */ M(() => q1(t.fill, F(n).d, r.chartCtx.cScale)), s = /* @__PURE__ */ M(() => Y1(t.fillOpacity, F(n).d)), c = /* @__PURE__ */ M(() => Y1(t.opacity, F(n).d)), l = /* @__PURE__ */ M(() => Y1(t.class, F(n).d)), u = /* @__PURE__ */ M(() => t.textAnchor ?? "start"), d = /* @__PURE__ */ M(() => t.verticalAnchor ?? "end"), f = /* @__PURE__ */ M(() => F(u) === "middle" ? "-50%" : F(u) === "end" ? "-100%" : "0%"), p = /* @__PURE__ */ M(() => F(d) === "middle" ? "-50%" : F(d) === "end" ? "-100%" : "0%");
			var m = zT();
			let h;
			var g = ra(m, !0);
			_r((e, n) => {
				mc(m, 1, xs(["lc-text", F(l)])), h = _c(m, "", h, {
					position: "absolute",
					left: e,
					top: n,
					transform: `translate(${F(f) ?? ""}, ${F(p) ?? ""}) ${F(i) ?? ""} rotate(${t.rotate ?? 0 ?? ""}deg)`,
					"transform-origin": `${F(d) === "middle" ? "center" : F(d) === "end" ? "bottom" : "top"}
      ${F(u) === "middle" ? "center" : F(u) === "end" ? "right" : "left"}`,
					"white-space": "pre-wrap",
					"line-height": t.lineHeight ?? "1em",
					"font-size": typeof t.fontSize == "number" ? `${t.fontSize}px` : t.fontSize,
					color: F(o),
					opacity: F(c) ?? F(s)
				}), Lo(g, F(a));
			}, [() => `${Hw(t.dx ?? 0) + F(n).x}px`, () => `${Hw(t.dy ?? 0) + F(n).y}px`]), V(e, m);
		}), V(e, n);
	}, c = (e) => {
		let n = /* @__PURE__ */ M(() => t.textAnchor ?? "start"), a = /* @__PURE__ */ M(() => t.verticalAnchor ?? "end"), o = /* @__PURE__ */ M(() => F(n) === "middle" ? "-50%" : F(n) === "end" ? "-100%" : "0%"), s = /* @__PURE__ */ M(() => F(a) === "middle" ? "-50%" : F(a) === "end" ? "-100%" : "0%");
		var c = VT();
		let l;
		var u = na(c), d = (e) => {
			var n = B();
			Fs(I(n), 17, () => t.segments, ks, (e, t) => {
				var n = BT(), r = ra(n, !0);
				_r(() => {
					mc(n, 1, xs(F(t).class)), Lo(r, F(t).value);
				}), V(e, n);
			}), V(e, n);
		}, f = (e) => {
			var t = Oo();
			_r(() => Lo(t, r.textValue)), V(e, t);
		};
		U(u, (e) => {
			t.segments ? e(d) : e(f, -1);
		}), ve(c), _r(() => {
			mc(c, 1, xs(["lc-text", r.staticClassName])), l = _c(c, "", l, {
				position: "absolute",
				left: `${(typeof t.dx == "number" ? t.dx : 0) + (typeof r.motionX == "number" ? r.motionX : 0)}px`,
				top: `${(typeof t.dy == "number" ? t.dy : 0) + (typeof r.motionY == "number" ? r.motionY : 0)}px`,
				transform: `translate(${F(o) ?? ""}, ${F(s) ?? ""}) ${F(i) ?? ""} rotate(${t.rotate ?? 0 ?? ""}deg)`,
				"transform-origin": `${F(a) === "middle" ? "center" : F(a) === "end" ? "bottom" : "top"}
    ${F(n) === "middle" ? "center" : F(n) === "end" ? "right" : "left"}`,
				"white-space": "pre-wrap",
				"line-height": t.lineHeight ?? "1em",
				"font-size": typeof t.fontSize == "number" ? `${t.fontSize}px` : t.fontSize,
				color: r.staticFill,
				opacity: r.staticOpacity ?? r.staticFillOpacity
			});
		}), V(e, c);
	};
	U(o, (e) => {
		r.dataMode ? e(s) : e(c, -1);
	}), V(e, a), A();
}
var RT, zT, BT, VT, HT = t((() => {
	R(), z(), Y(), X1(), k0(), qw(), RT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]), zT = /* @__PURE__ */ To("<div> </div>"), BT = /* @__PURE__ */ To("<span> </span>"), VT = /* @__PURE__ */ To("<div><!></div>");
}));
// node_modules/layerchart/dist/components/Circle/Circle.html.svelte
function UT(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, WT), r = new uT(() => n), i = /* @__PURE__ */ M(() => Ae(n, ["z", "viewport"])), a = /* @__PURE__ */ M(() => r.viewportMatrix ? C0(r.viewportMatrix) : ""), o = /* @__PURE__ */ M(() => typeof F(i).strokeWidth == "number" ? `${F(i).strokeWidth}px` : typeof F(i).stroke == "string" ? "1px" : void 0);
	r.chartCtx.registerComponent({
		name: "Circle",
		kind: "mark",
		markInfo: () => cT(F(i), r.dataMode)
	});
	var s = B(), c = I(s), l = (e) => {
		var t = B();
		Fs(I(t), 17, () => r.resolvedItems, (e) => e.key, (e, t) => {
			let n = /* @__PURE__ */ M(() => q1(F(i).fill, F(t).d, r.chartCtx.cScale)), o = /* @__PURE__ */ M(() => q1(F(i).stroke, F(t).d, r.chartCtx.cScale)), s = /* @__PURE__ */ M(() => Y1(F(i).strokeWidth, F(t).d)), c = /* @__PURE__ */ M(() => Y1(F(i).opacity, F(t).d)), l = /* @__PURE__ */ M(() => Y1(F(i).class, F(t).d)), u = /* @__PURE__ */ M(() => F(s) == null ? F(o) == null ? void 0 : "1px" : `${F(s)}px`);
			var d = GT();
			Ac(d, (e) => ({
				...F(i),
				class: e,
				[Pc]: {
					position: "absolute",
					left: `${F(t).cx ?? ""}px`,
					top: `${F(t).cy ?? ""}px`,
					width: `${F(t).r * 2}px`,
					height: `${F(t).r * 2}px`,
					"border-radius": "50%",
					background: F(n),
					"background-origin": "border-box",
					opacity: F(c),
					"border-width": F(u),
					"border-color": F(o),
					"border-style": r.dashArrayResolved ? "dashed" : "solid",
					transform: `translate(-50%, -50%) ${F(a) ?? ""}`
				}
			}), [() => W("lc-circle", F(l))]), V(e, d);
		}), V(e, t);
	}, u = (e) => {
		var n = KT();
		Ac(n, (e) => ({
			...F(i),
			class: e,
			[Pc]: {
				position: "absolute",
				left: `${r.motionCx ?? ""}px`,
				top: `${r.motionCy ?? ""}px`,
				width: `${r.motionR * 2}px`,
				height: `${r.motionR * 2}px`,
				"border-radius": "50%",
				background: r.staticFill,
				"background-origin": "border-box",
				opacity: r.staticOpacity,
				"border-width": F(o),
				"border-color": r.staticStroke,
				"border-style": r.dashArrayResolved ? "dashed" : "solid",
				transform: `translate(-50%, -50%) ${F(a) ?? ""}`
			}
		}), [() => W("lc-circle", r.staticClassName)]), H(na(n), () => t.children ?? Ue), ve(n), V(e, n);
	};
	U(c, (e) => {
		r.dataMode ? e(l) : e(u, -1);
	}), V(e, s), A();
}
var WT, GT, KT, qT = t((() => {
	R(), z(), Y(), bs(), k0(), X1(), dT(), WT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"children"
	]), GT = /* @__PURE__ */ To("<div></div>"), KT = /* @__PURE__ */ To("<div><!></div>");
}));
R(), z(), Y(), U0(), IT(), qT();
var JT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function YT(e, t) {
	let n = /* @__PURE__ */ K(t, JT);
	oT(e, q({
		get Group() {
			return B0;
		},
		get Line() {
			return NT;
		},
		get Circle() {
			return UT;
		}
	}, () => n));
}
R(), z(), Y(), U0(), IT(), HT();
var XT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function ZT(e, t) {
	let n = /* @__PURE__ */ K(t, XT);
	Ow(e, q({
		get Group() {
			return B0;
		},
		get Line() {
			return NT;
		},
		get Text() {
			return LT;
		},
		get Rule() {
			return YT;
		}
	}, () => n));
}
R(), z(), Y(), R1();
var QT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function $T(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, QT);
	var i = B(), a = I(i), o = (e) => {
		yT(e, q(() => r));
	}, s = (e) => {
		MT(e, q(() => r));
	}, c = (e) => {
		ZT(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
R(), z(), Y(), K0(), D1(), c0(), r1();
var eE = /* @__PURE__ */ To("<!> <!>", 1);
function tE(e, t) {
	k(t, !0);
	let n = x1(), r = n0(), i = /* @__PURE__ */ M(() => {
		let e = r?.();
		return e == null || e.column === 0 && e.row === 0;
	});
	r0(void 0);
	let a = /* @__PURE__ */ M(() => n.props.facet?.axis ?? !0), o = /* @__PURE__ */ M(() => t1(F(a)));
	var s = B(), c = I(s), l = (e) => {
		var t = eE(), r = I(t), i = (e) => {
			$T(e, q({
				placement: "top",
				get scale() {
					return n.facet.xScale;
				},
				get ticks() {
					return n.facet.xDomain;
				},
				tickLength: 0,
				tickLabelProps: { dy: -8 },
				rule: !1,
				class: "lc-facet-axis-x"
			}, () => F(o)));
		};
		U(r, (e) => {
			n.facet.xScale && n.facet.xDomain.length > 1 && e(i);
		});
		var a = L(r, 2), s = (e) => {
			{
				let t = /* @__PURE__ */ M(() => n.plot.width - n.facet.width);
				W0(e, {
					get x() {
						return F(t);
					},
					children: (e, t) => {
						$T(e, q({
							placement: "right",
							get scale() {
								return n.facet.yScale;
							},
							get ticks() {
								return n.facet.yDomain;
							},
							tickLength: 0,
							tickLabelProps: { dx: 8 },
							rule: !1,
							class: "lc-facet-axis-y"
						}, () => F(o)));
					},
					$$slots: { default: !0 }
				});
			}
		};
		U(a, (e) => {
			n.facet.yScale && n.facet.yDomain.length > 1 && e(s);
		}), V(e, t);
	};
	U(c, (e) => {
		n.facet.enabled && F(a) !== !1 && F(i) && e(l);
	}), V(e, s), A();
}
// node_modules/layerchart/dist/components/AnnotationLine/AnnotationLine.base.svelte
function nE(e, t) {
	k(t, !0);
	let n = J(t, "labelPlacement", 3, "top-right"), r = J(t, "labelXOffset", 3, 0), i = J(t, "labelYOffset", 3, 0), a = x1(), o = /* @__PURE__ */ M(() => t.x != null || t.x1 != null && t.x2 != null && t.x1 === t.x2), s = /* @__PURE__ */ M(() => {
		if (t.seriesKey == null || !a.isStacked) return {
			x1: t.x1,
			y1: t.y1,
			x2: t.x2,
			y2: t.y2,
			x: t.x,
			y: t.y
		};
		let e = (e, n) => n == null ? e : a.stackedValue(t.seriesKey, n, e);
		return a.valueAxis === "y" ? {
			x1: t.x1,
			x2: t.x2,
			x: t.x,
			y1: e(t.y1, t.x1 ?? t.x),
			y2: e(t.y2, t.x2 ?? t.x),
			y: e(t.y, t.x)
		} : {
			y1: t.y1,
			y2: t.y2,
			y: t.y,
			x1: e(t.x1, t.y1 ?? t.y),
			x2: e(t.x2, t.y2 ?? t.y),
			x: e(t.x, t.y)
		};
	}), c = /* @__PURE__ */ M(() => ({
		x1: F(s).x1 == null ? F(s).x == null ? a.xRange[0] : a.xScale(F(s).x) : a.xScale(F(s).x1),
		y1: F(s).y1 == null ? F(s).y != null && F(s).x == null ? a.yScale(F(s).y) : a.yRange[0] : a.yScale(F(s).y1),
		x2: F(s).x2 == null ? F(s).x == null ? a.xRange[1] : a.xScale(F(s).x) : a.xScale(F(s).x2),
		y2: F(s).y2 == null ? F(s).y == null ? a.yRange[1] : a.yScale(F(s).y) : a.yScale(F(s).y2)
	})), l = /* @__PURE__ */ M(() => !F(o) && F(c).x1 !== F(c).x2 && F(c).y1 !== F(c).y2), u = /* @__PURE__ */ M(() => {
		let e = Math.atan2(F(c).y2 - F(c).y1, F(c).x2 - F(c).x1) * (180 / Math.PI);
		return e > 90 ? e -= 180 : e < -90 && (e += 180), e;
	}), d = /* @__PURE__ */ M(() => {
		let e = n().includes("left"), t = n().includes("right"), a = n().includes("top"), s = n().includes("bottom");
		if (F(o)) return {
			x: F(c).x1 + (e ? -r() : r()),
			y: (a ? F(c).y2 : s ? F(c).y1 : (F(c).y1 - F(c).y2) / 2) + ([
				"top",
				"bottom-left",
				"bottom-right"
			].includes(n()) ? -i() : i()),
			dy: -2,
			textAnchor: e ? "end" : t ? "start" : "middle",
			verticalAnchor: n() === "top" ? "end" : n() === "bottom" || a ? "start" : s ? "end" : "middle"
		};
		let d = e ? F(c).x1 : t ? F(c).x2 : (F(c).x1 + F(c).x2) / 2, f = e ? F(c).y1 : t ? F(c).y2 : (F(c).y1 + F(c).y2) / 2, p = n() === "left" ? "end" : n() === "right" || e ? "start" : t ? "end" : "middle", m = a ? "end" : s ? "start" : "middle";
		if (F(l)) {
			let e = [
				"left",
				"top-right",
				"bottom-right"
			].includes(n()) ? -1 : 1, t = a ? 1 : -1, o = e * r(), s = t * i() + 2, c = F(u) * Math.PI / 180, l = Math.cos(c), h = Math.sin(c);
			return {
				x: d,
				y: f,
				rotate: F(u),
				dx: o * l + s * h,
				dy: o * h - s * l,
				textAnchor: p,
				verticalAnchor: m
			};
		}
		return {
			x: d + ([
				"left",
				"top-right",
				"bottom-right"
			].includes(n()) ? -r() : r()),
			y: f + (a ? -i() : i()),
			dy: -2,
			textAnchor: p,
			verticalAnchor: m
		};
	}), f = /* @__PURE__ */ M(() => ({
		...F(c),
		...t.props?.line,
		class: W("lc-annotation-line", t.props?.line?.class)
	})), p = /* @__PURE__ */ M(() => ({
		...F(d),
		...t.props?.label,
		class: W("lc-annotation-line-label", t.props?.label?.class)
	}));
	var m = rE(), h = I(m), g = (e) => {
		var n = B();
		H(I(n), () => t.line, () => ({ props: F(f) })), V(e, n);
	}, _ = (e) => {
		var n = B();
		G(I(n), () => t.Line, (e, t) => {
			t(e, q(() => F(f)));
		}), V(e, n);
	};
	U(h, (e) => {
		t.line ? e(g) : e(_, -1);
	});
	var v = L(h, 2), y = (e) => {
		var n = B();
		H(I(n), () => t.label, () => ({ props: F(p) })), V(e, n);
	}, b = (e) => {
		var n = B();
		G(I(n), () => t.Text, (e, n) => {
			n(e, q({ get value() {
				return t.label;
			} }, () => F(p)));
		}), V(e, n);
	};
	U(v, (e) => {
		typeof t.label == "function" ? e(y) : t.label && e(b, 1);
	}), V(e, m), A();
}
var rE, iE = t((() => {
	R(), z(), Y(), D1(), bs(), rE = /* @__PURE__ */ To("<!> <!>", 1);
}));
// node_modules/layerchart/dist/components/AnnotationLine/AnnotationLine.svg.svelte
function aE(e, t) {
	let n = /* @__PURE__ */ K(t, oE);
	nE(e, q({
		get Line() {
			return Nw;
		},
		get Text() {
			return Jw;
		}
	}, () => n));
}
var oE, sE = t((() => {
	R(), z(), Y(), iE(), Rw(), rT(), oE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationLine/AnnotationLine.canvas.svelte
function cE(e, t) {
	let n = /* @__PURE__ */ K(t, lE);
	nE(e, q({
		get Line() {
			return bT;
		},
		get Text() {
			return CT;
		}
	}, () => n));
}
var lE, uE = t((() => {
	R(), z(), Y(), iE(), ST(), TT(), lE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationLine/AnnotationLine.html.svelte
function dE(e, t) {
	let n = /* @__PURE__ */ K(t, fE);
	nE(e, q({
		get Line() {
			return NT;
		},
		get Text() {
			return LT;
		}
	}, () => n));
}
var fE, pE = t((() => {
	R(), z(), Y(), iE(), IT(), HT(), fE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationLine/AnnotationLine.svelte
function mE(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, hE);
	var i = B(), a = I(i), o = (e) => {
		aE(e, q(() => r));
	}, s = (e) => {
		cE(e, q(() => r));
	}, c = (e) => {
		dE(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
var hE, gE = t((() => {
	R(), z(), Y(), R1(), sE(), uE(), pE(), hE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/utils/labelPlacement.js
function _E(e) {
	let { x: t, y: n, r = 4, labelPlacement: i = "center", labelX: a, labelY: o, labelXOffset: s = 0, labelYOffset: c = 0, fontSize: l = 16, labelGap: u = 2, link: d = !1, verticalAnchor: f } = e, p = a != null || o != null, m = l * .71, h = 0, g = 0;
	if (i === "smart") {
		let e = (a ?? t) - t, r = (o ?? n) - n, i = Math.abs(e), s = Math.abs(r);
		(i > 1e-6 || s > 1e-6) && (h = i >= s * .4 ? Math.sign(e) : 0, g = s >= i * .4 ? Math.sign(r) : 0);
	} else i !== "center" && (h = i.includes("left") ? -1 : +!!i.includes("right"), g = i.includes("top") ? -1 : +!!i.includes("bottom"));
	let _ = Math.hypot(h, g) || 1, v = h < 0 ? -1 : 1, y = g < 0 ? -1 : 1, b = p ? a ?? t : t + r * h / _ + s * v, x = p ? o ?? n : n + r * g / _ + c * y, S = d ? u : 0, C = b - t, w = x - n, T = Math.hypot(C, w) || 1, ee = S * C / T, E = S * w / T, D = f == null ? g > 0 ? m / 2 : g < 0 ? -m / 2 : 0 : 0;
	return {
		direction: {
			x: h,
			y: g
		},
		anchor: {
			x: b,
			y: x
		},
		text: {
			x: b + ee,
			y: x + E + D,
			textAnchor: h > 0 ? "start" : h < 0 ? "end" : "middle",
			verticalAnchor: "middle"
		}
	};
}
function vE(e, t) {
	let { text: n } = _E(t);
	return _y(e, n.x, n.y, {
		textAnchor: n.textAnchor,
		verticalAnchor: n.verticalAnchor,
		fontSize: t.fontSize ?? 16
	});
}
var yE = t((() => {
	Ty();
}));
// node_modules/layerchart/dist/components/AnnotationPoint/AnnotationPoint.base.svelte
function bE(e, t) {
	k(t, !0);
	let n = J(t, "r", 3, 4), r = J(t, "labelPlacement", 3, "center"), i = J(t, "labelXOffset", 3, 0), a = J(t, "labelYOffset", 3, 0), o = J(t, "fontSize", 3, 12), s = J(t, "labelGap", 3, 2), c = x1(), l = O1(), u = /* @__PURE__ */ M(() => c.valueAxis === "x" ? c.stackedValue(t.seriesKey, t.y, t.x) : t.x), d = /* @__PURE__ */ M(() => c.valueAxis === "y" ? c.stackedValue(t.seriesKey, t.x, t.y) : t.y), f = /* @__PURE__ */ M(() => {
		if (l.projection && typeof t.x == "number" && typeof t.y == "number") {
			let [e, n] = l.projection([t.x, t.y]) ?? [0, 0];
			return {
				x: e,
				y: n
			};
		}
		return {
			x: F(u) ? c.xScale(F(u)) + (Q(c.xScale) ? c.xScale.bandwidth() / 2 : 0) : 0,
			y: F(d) ? c.yScale(F(d)) + (Q(c.yScale) ? c.yScale.bandwidth() / 2 : 0) : c.height
		};
	}), p = /* @__PURE__ */ M(() => _E({
		x: F(f).x,
		y: F(f).y,
		r: n(),
		labelPlacement: r(),
		labelX: t.labelX,
		labelY: t.labelY,
		labelXOffset: i(),
		labelYOffset: a(),
		fontSize: Hw(o()),
		labelGap: s(),
		link: !!t.link,
		verticalAnchor: t.props?.label?.verticalAnchor
	})), m = /* @__PURE__ */ M(() => ({
		...F(p).text,
		fontSize: o()
	})), h = /* @__PURE__ */ M(() => {
		if (!t.link) return null;
		let e = F(p).anchor;
		if (r() === "smart") {
			let t = e.x - F(f).x, r = e.y - F(f).y, i = Math.hypot(t, r);
			return i <= n() ? null : {
				source: {
					x: F(f).x + n() * t / i,
					y: F(f).y + n() * r / i
				},
				target: {
					x: e.x,
					y: e.y
				}
			};
		}
		let { x: i, y: a } = F(p).direction;
		if (i === 0 && a === 0) return null;
		let o = Math.hypot(i, a);
		return {
			source: {
				x: F(f).x + n() * i / o,
				y: F(f).y + n() * a / o
			},
			target: {
				x: e.x,
				y: e.y
			}
		};
	}), g = /* @__PURE__ */ M(() => typeof t.link == "object" ? t.link : {}), _ = /* @__PURE__ */ M(() => t.z == null ? void 0 : Number(c.zScale(t.z)) || 0);
	function v(e) {
		t.details && (e.stopPropagation(), c.tooltip.show(e, { annotation: {
			label: typeof t.label == "string" ? t.label : void 0,
			details: t.details
		} }));
	}
	function y(e) {
		t.details && (e.stopPropagation(), c.tooltip.hide());
	}
	let b = /* @__PURE__ */ M(() => ({
		cx: F(f).x,
		cy: F(f).y,
		z: F(_),
		r: n(),
		onpointermove: v,
		onmousemove: v,
		ontouchmove: v,
		onpointerleave: y,
		onmouseleave: y,
		ontouchend: y,
		...t.props?.circle,
		class: W("lc-annotation-point", t.link && "lc-annotation-point-ring", t.props?.circle?.class)
	})), x = /* @__PURE__ */ M(() => ({
		...F(m),
		z: F(_),
		...t.props?.label,
		class: W("lc-annotation-point-label", t.props?.label?.class)
	}));
	var S = xE(), C = I(S), w = (e) => {
		var n = B();
		H(I(n), () => t.circle, () => ({ props: F(b) })), V(e, n);
	}, T = (e) => {
		var n = B();
		G(I(n), () => t.Circle, (e, t) => {
			t(e, q(() => F(b)));
		}), V(e, n);
	};
	U(C, (e) => {
		t.circle ? e(w) : e(T, -1);
	});
	var ee = L(C, 2), E = (e) => {
		var n = B(), r = I(n);
		{
			let e = /* @__PURE__ */ M(() => W("lc-annotation-point-link", typeof F(g).class == "string" ? F(g).class : void 0));
			G(r, () => t.Link, (t, n) => {
				n(t, q({
					get x1() {
						return F(h).source.x;
					},
					get y1() {
						return F(h).source.y;
					},
					get x2() {
						return F(h).target.x;
					},
					get y2() {
						return F(h).target.y;
					},
					get z1() {
						return F(_);
					},
					get z2() {
						return F(_);
					},
					type: "straight"
				}, () => F(g), { get class() {
					return F(e);
				} }));
			});
		}
		V(e, n);
	};
	U(ee, (e) => {
		F(h) && t.Link && e(E);
	});
	var D = L(ee, 2), O = (e) => {
		var n = B();
		H(I(n), () => t.label, () => ({ props: F(x) })), V(e, n);
	}, te = (e) => {
		var n = B();
		G(I(n), () => t.Text, (e, n) => {
			n(e, q({ get value() {
				return t.label;
			} }, () => F(x)));
		}), V(e, n);
	};
	U(D, (e) => {
		typeof t.label == "function" ? e(O) : t.label && e(te, 1);
	}), V(e, S), A();
}
var xE, SE = t((() => {
	R(), z(), Y(), D1(), N1(), g1(), yE(), qw(), bs(), xE = /* @__PURE__ */ To("<!> <!> <!>", 1);
}));
// node_modules/layerchart/dist/utils/linkUtils.js
function CE(e, t) {
	return Math.abs(e.x - t.x) < 1e-6 && Math.abs(e.y - t.y) < 1e-6;
}
function wE(e, t) {
	return CE(e, t) ? "" : `M ${e.x} ${e.y} L ${t.x} ${t.y}`;
}
function TE(e) {
	return Math.abs(e) < 1e-6;
}
function EE({ source: e, target: t, sweep: n }) {
	return n === "horizontal-vertical" ? `M ${e.x} ${e.y} L ${t.x} ${e.y} L ${t.x} ${t.y}` : `M ${e.x} ${e.y} L ${e.x} ${t.y} L ${t.x} ${t.y}`;
}
function DE(e) {
	let { radius: t, dx: n, dy: r, source: i, target: a, sweep: o } = e, s = Math.max(0, Math.min(t, Math.abs(n), Math.abs(r)));
	if (TE(s)) return EE(e);
	let c = Math.sign(n), l = Math.sign(r);
	if (o === "horizontal-vertical") {
		let e = {
			x: a.x - s * c,
			y: i.y
		}, t = {
			x: a.x,
			y: i.y + s * l
		};
		return `M ${i.x} ${i.y} L ${e.x} ${e.y} L ${t.x} ${t.y} L ${a.x} ${a.y}`;
	}
	{
		let e = {
			x: i.x,
			y: a.y - s * l
		}, t = {
			x: i.x + s * c,
			y: a.y
		};
		return `M ${i.x} ${i.y} L ${e.x} ${e.y} L ${t.x} ${t.y} L ${a.x} ${a.y}`;
	}
}
function OE(e) {
	let { radius: t, dx: n, dy: r, source: i, target: a, sweep: o } = e, s = Math.max(0, Math.min(t, Math.abs(n), Math.abs(r)));
	if (TE(s)) return EE(e);
	let c = Math.sign(n), l = Math.sign(r);
	if (o === "horizontal-vertical") {
		let e = {
			x: a.x - s * c,
			y: i.y
		}, t = {
			x: a.x,
			y: i.y + s * l
		}, n = +(c * l > 0);
		return `M ${i.x} ${i.y} L ${e.x} ${e.y} A ${s} ${s} 0 0 ${n} ${t.x} ${t.y} L ${a.x} ${a.y}`;
	}
	{
		let e = {
			x: i.x,
			y: a.y - s * l
		}, t = {
			x: i.x + s * c,
			y: a.y
		}, n = c * l > 0 ? 0 : 1;
		return `M ${i.x} ${i.y} L ${e.x} ${e.y} A ${s} ${s} 0 0 ${n} ${t.x} ${t.y} L ${a.x} ${a.y}`;
	}
}
function kE({ source: e, target: t, dx: n, dy: r, bend: i = 22.5 }) {
	let a = Math.hypot(n, r), o = i * Math.PI / 180;
	if (Math.abs(o) < 1e-6 || a < 1e-6) return wE(e, t);
	let s = a / (2 * Math.sin(Math.abs(o))), c = +(Math.abs(i) > 90), l = +(i > 0);
	return `M${e.x},${e.y}A${s},${s} 0 ${c} ${l} ${t.x},${t.y}`;
}
function AE(e) {
	let { source: t, target: n, type: r } = e;
	if (CE(t, n)) return "";
	let i = n.x - t.x, a = n.y - t.y;
	return r === "straight" || r !== "swoop" && (TE(i) || TE(a)) ? wE(t, n) : (FE[r] || FE.square)({
		...e,
		dx: i,
		dy: a
	});
}
function jE({ source: e, target: t, sweep: n, curve: r, orientation: i = "horizontal" }) {
	let a = t.x - e.x, o = t.y - e.y;
	if (i === "vertical" && n === "none") {
		let { x: n, y: i } = e, { x: a, y: o } = t;
		if (r === e5) {
			let e = (i + o) / 2;
			return `M${n},${i}L${n},${e}L${a},${e}L${a},${o}`;
		}
		if (r === t5) return `M${n},${i}L${a},${i}L${a},${o}`;
		if (r === n5) return `M${n},${i}L${n},${o}L${a},${o}`;
	}
	let s = xx().curve(r), c = [], l = TE(a) || TE(o);
	if (n === "none" || l ? c = [[e.x, e.y], [t.x, t.y]] : n === "horizontal-vertical" ? c = [
		[e.x, e.y],
		[t.x, e.y],
		[t.x, t.y]
	] : n === "vertical-horizontal" && (c = [
		[e.x, e.y],
		[e.x, t.y],
		[t.x, t.y]
	]), c.length === 2 && TE(a) && TE(o)) return IE;
	let u = s(c);
	return !u || u.includes("NaN") ? IE : u;
}
function ME(e, t) {
	let n = e.x - Math.PI / 2, r = e.y, i = t.x - Math.PI / 2, a = t.y, o = Math.cos(n), s = Math.sin(n), c = Math.cos(i), l = Math.sin(i), u = Math.abs(i - n) > Math.PI ? +(i <= n) : +(i > n);
	return {
		sa: n,
		sr: r,
		ta: i,
		tr: a,
		sc: o,
		ss: s,
		tc: c,
		ts: l,
		sx: r * o,
		sy: r * s,
		tx: a * c,
		ty: a * l,
		sweepFlag: u
	};
}
function NE({ source: e, target: t, type: n, radius: r, bend: i = 22.5 }) {
	let { sr: a, ta: o, tr: s, sc: c, ss: l, tc: u, ts: d, sx: f, sy: p, tx: m, ty: h, sweepFlag: g } = ME(e, t);
	if (n === "straight") return `M${f},${p}L${m},${h}`;
	if (n === "swoop") {
		let e = m - f, t = h - p, n = Math.hypot(e, t), r = i * Math.PI / 180;
		if (Math.abs(r) < 1e-6 || n < 1e-6) return `M${f},${p}L${m},${h}`;
		let a = n / (2 * Math.sin(Math.abs(r)));
		return `M${f},${p}A${a},${a} 0 ${+(Math.abs(i) > 90)} ${+(i > 0)} ${m},${h}`;
	}
	if (n === "rounded") {
		let e = .2, t = m - f, n = h - p, r = e * (t + n), i = e * (n - t);
		return `M${f},${p}C${f + r},${p + i} ${m + i},${h - r} ${m},${h}`;
	}
	if (n === "square") {
		if (a < 1e-6) return `M${f},${p}L${m},${h}`;
		let e = (a + s) / 2;
		return `M${f},${p}L${e * c},${e * l}A${e},${e},0,0,${g},${e * u},${e * d}L${m},${h}`;
	}
	let _ = a * u, v = a * d, y = _ - f, b = v - p, x = Math.hypot(y, b);
	if (x < 1e-6) return `M${f},${p}L${m},${h}`;
	let S = Math.abs(s - a) || 1, C = Math.max(0, Math.min(r, x, S)), w = y / x, T = b / x, ee = Math.sign(s - a) || 1;
	return `M${f},${p}L${_ - C * w},${v - C * T}L${_ + ee * C * u},${v + ee * C * d}L${m},${h}`;
}
function PE({ source: e, target: t, curve: n }) {
	let { sr: r, tr: i, sc: a, ss: o, tc: s, ts: c, sx: l, sy: u, tx: d, ty: f, sweepFlag: p } = ME(e, t);
	if ((n === t5 || n === n5 || n === e5) && r < 1e-6) return `M${l},${u}L${d},${f}`;
	if (n === t5) return `M${l},${u}A${r},${r},0,0,${p},${r * s},${r * c}L${d},${f}`;
	if (n === n5) return `M${l},${u}L${i * a},${i * o}A${i},${i},0,0,${p},${d},${f}`;
	if (n === e5) {
		let e = (r + i) / 2;
		return `M${l},${u}L${e * a},${e * o}A${e},${e},0,0,${p},${e * s},${e * c}L${d},${f}`;
	}
	return n ? Tx().curve(n)([[e.x, e.y], [t.x, t.y]]) ?? IE : Nx().angle((e) => e.x).radius((e) => e.y)({
		source: e,
		target: t
	}) ?? IE;
}
var FE, IE, LE = t((() => {
	O5(), FE = {
		square: EE,
		beveled: DE,
		rounded: OE,
		swoop: kE
	}, IE = "M0,0L0,0";
}));
// node_modules/layerchart/dist/components/Link/Link.shared.svelte.js
function RE(e) {
	return typeof e == "string" || typeof e == "function";
}
var zE, BE = t((() => {
	Y(), O5(), zE = {
		x: 0,
		y: 0
	};
}));
// node_modules/layerchart/dist/components/Link/Link.base.svelte
function VE(e, t) {
	k(t, !0);
	let n = x1(), r = i0(), i = l0(), a = J(t, "sankey", 3, !1), o = J(t, "type", 3, "d3"), s = J(t, "radius", 3, 20), c = J(t, "bend", 3, 22.5), l = J(t, "pathRef", 15), u = /* @__PURE__ */ K(t, HE), d = /* @__PURE__ */ M(() => t.radial ?? n.radial ?? !1), f = /* @__PURE__ */ M(() => t.orientation ? t.orientation : a() ? "horizontal" : "vertical"), p = /* @__PURE__ */ M(() => t.curve ? t.curve : F(f) === "horizontal" ? Dx : Ox), m = /* @__PURE__ */ M(() => o() === "d3" ? t.sweep ?? "none" : t.sweep && t.sweep !== "none" ? t.sweep : F(f) === "vertical" ? "horizontal-vertical" : "vertical-horizontal"), h = /* @__PURE__ */ M(() => RE(t.x1) || RE(t.y1) || RE(t.x2) || RE(t.y2)), g = /* @__PURE__ */ M(() => !F(h) && (typeof t.x1 == "number" || typeof t.y1 == "number" || typeof t.x2 == "number" || typeof t.y2 == "number")), _ = /* @__PURE__ */ M(() => t.source ? t.source : a() ? (e) => ({
		node: e.source,
		y: e.y0,
		isSource: !0
	}) : (e) => e.source), v = /* @__PURE__ */ M(() => t.target ? t.target : a() ? (e) => ({
		node: e.target,
		y: e.y1,
		isSource: !1
	}) : (e) => e.target), y = /* @__PURE__ */ M(() => t.x ? t.x : a() ? (e) => e.isSource ? e.node.x1 : e.node.x0 : F(d) ? (e) => e.x : (e) => F(f) === "horizontal" ? e.y : e.x), b = /* @__PURE__ */ M(() => t.y ? t.y : a() || F(d) ? (e) => e.y : (e) => F(f) === "horizontal" ? e.x : e.y), x = /* @__PURE__ */ M(() => X_(t.x1)), S = /* @__PURE__ */ M(() => X_(t.y1)), C = /* @__PURE__ */ M(() => X_(t.x2)), w = /* @__PURE__ */ M(() => X_(t.y2)), T = (e) => {
		let r = F(x)(e), i = F(S)(e), a = F(C)(e), o = F(w)(e), s = typeof t.x1 == "string" || typeof t.x1 == "function" ? n.xScale : null, c = typeof t.y1 == "string" || typeof t.y1 == "function" ? n.yScale : null, l = s && r != null ? s(r) : typeof r == "number" ? r : 0, u = c && i != null ? c(i) : typeof i == "number" ? i : 0, d = s && a != null ? s(a) : typeof a == "number" ? a : 0, f = c && o != null ? c(o) : typeof o == "number" ? o : 0;
		return {
			source: {
				x: Number.isFinite(l) ? l : 0,
				y: Number.isFinite(u) ? u : 0
			},
			target: {
				x: Number.isFinite(d) ? d : 0,
				y: Number.isFinite(f) ? f : 0
			}
		};
	}, ee = /* @__PURE__ */ M(() => {
		if (F(g)) return {
			x: typeof t.x1 == "number" ? t.x1 : 0,
			y: typeof t.y1 == "number" ? t.y1 : 0
		};
		if (!t.data) return zE;
		try {
			let e = F(_)(t.data);
			if (e == null) return zE;
			let n = F(y)(e), r = F(b)(e);
			return {
				x: Number.isFinite(n) ? n : 0,
				y: Number.isFinite(r) ? r : 0
			};
		} catch (e) {
			return console.error("Error accessing source coordinates:", e, "Data:", t.data), zE;
		}
	}), E = /* @__PURE__ */ M(() => {
		if (F(g)) return {
			x: typeof t.x2 == "number" ? t.x2 : 100,
			y: typeof t.y2 == "number" ? t.y2 : 100
		};
		if (!t.data) return zE;
		try {
			let e = F(v)(t.data);
			if (e == null) return zE;
			let n = F(y)(e), r = F(b)(e);
			return {
				x: Number.isFinite(n) ? n : 0,
				y: Number.isFinite(r) ? r : 0
			};
		} catch (e) {
			return console.error("Error accessing target coordinates:", e, "Data:", t.data), zE;
		}
	}), D = /* @__PURE__ */ M(() => t.z1 == null && t.z2 == null || F(d) || !i() ? null : n.isometricLift);
	function O(e, t, r) {
		if (!F(D) || t == null) return e;
		let i = typeof t == "number" ? t : V1(t, r, n.zScale, 0);
		return {
			x: e.x + F(D).x * i,
			y: e.y + F(D).y * i
		};
	}
	function te(e, n) {
		return t.pathData ? t.pathData : F(d) ? o() === "d3" ? PE({
			source: e,
			target: n,
			curve: F(p)
		}) : NE({
			source: e,
			target: n,
			type: o(),
			radius: s(),
			bend: c()
		}) : o() === "d3" ? jE({
			source: e,
			target: n,
			sweep: F(m),
			curve: F(p),
			orientation: F(f)
		}) : AE({
			source: e,
			target: n,
			sweep: F(m),
			type: o(),
			radius: s(),
			bend: c()
		});
	}
	let ne = /* @__PURE__ */ M(() => F(h) ? "" : te(O(F(ee), t.z1, t.data), O(F(E), t.z2, t.data))), re = W_(t.motion), ie = z_("", () => F(ne), re ? {
		type: re.type,
		options: {
			interpolate: d7,
			...re.options
		}
	} : void 0), ae = () => ie.current, oe = /* @__PURE__ */ M(() => F(h) ? r(t.data) : []);
	function se(e, t) {
		return typeof e == "function" ? e(t) : e;
	}
	function ce(e) {
		return se(t.class, e);
	}
	let le = /* @__PURE__ */ M(() => t.stroke), ue = /* @__PURE__ */ M(() => t.fill), de = /* @__PURE__ */ M(() => u["stroke-width"] ?? t.strokeWidth);
	var fe = B(), pe = I(fe), me = (e) => {
		var r = B();
		Fs(I(r), 17, () => F(oe), ks, (e, r) => {
			let i = /* @__PURE__ */ M(() => T(F(r))), a = /* @__PURE__ */ M(() => se(F(le), F(r)) ?? (n.config.c ? n.cGet(F(r)) : void 0));
			var o = B(), s = I(o);
			{
				let e = /* @__PURE__ */ M(() => te(O(F(i).source, t.z1, F(r)), O(F(i).target, t.z2, F(r)))), n = /* @__PURE__ */ M(() => se(F(ue), F(r))), o = /* @__PURE__ */ M(() => se(F(de), F(r))), c = /* @__PURE__ */ M(() => W("lc-link", ce(F(r))));
				G(s, () => t.Path, (r, i) => {
					i(r, q({
						get pathData() {
							return F(e);
						},
						get marker() {
							return t.marker;
						},
						get markerStart() {
							return t.markerStart;
						},
						get markerMid() {
							return t.markerMid;
						},
						get markerEnd() {
							return t.markerEnd;
						}
					}, () => u, {
						get stroke() {
							return F(a);
						},
						get fill() {
							return F(n);
						},
						get "stroke-width"() {
							return F(o);
						},
						get class() {
							return F(c);
						}
					}));
				});
			}
			V(e, o);
		}), V(e, r);
	}, he = (e) => {
		var n = B(), r = I(n);
		{
			let e = /* @__PURE__ */ M(() => W("lc-link", typeof t.class == "string" ? t.class : void 0));
			G(r, () => t.Path, (n, r) => {
				r(n, q({
					pathData: ae,
					get marker() {
						return t.marker;
					},
					get markerStart() {
						return t.markerStart;
					},
					get markerMid() {
						return t.markerMid;
					},
					get markerEnd() {
						return t.markerEnd;
					}
				}, () => u, {
					get class() {
						return F(e);
					},
					get pathRef() {
						return l();
					},
					set pathRef(e) {
						l(e);
					}
				}));
			});
		}
		V(e, n);
	};
	U(pe, (e) => {
		F(h) ? e(me) : e(he, -1);
	}), V(e, fe), A();
}
var HE, UE = t((() => {
	R(), z(), Y(), O5(), LE(), D1(), c0(), m0(), X1(), r1(), bs(), Y_(), m7(), BE(), HE = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.Path.x1.y1.x2.y2.z1.z2.data.sankey.source.target.x.y.orientation.curve.type.sweep.radius.bend.radial.marker.markerStart.markerMid.markerEnd.motion.pathRef.pathData.class".split("."));
}));
// node_modules/layerchart/dist/components/Link/Link.svg.svelte
function WE(e, t) {
	k(t, !0);
	let n = J(t, "pathRef", 15), r = /* @__PURE__ */ K(t, GE);
	VE(e, q({ get Path() {
		return y7;
	} }, () => r, {
		get pathRef() {
			return n();
		},
		set pathRef(e) {
			n(e);
		}
	})), A();
}
var GE, KE = t((() => {
	R(), z(), Y(), UE(), S7(), GE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"pathRef"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationPoint/AnnotationPoint.svg.svelte
function qE(e, t) {
	let n = /* @__PURE__ */ K(t, JE);
	bE(e, q({
		get Circle() {
			return fT;
		},
		get Link() {
			return WE;
		},
		get Text() {
			return Jw;
		}
	}, () => n));
}
var JE, YE = t((() => {
	R(), z(), Y(), SE(), hT(), KE(), rT(), JE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Link/Link.canvas.svelte
function XE(e, t) {
	let n = /* @__PURE__ */ K(t, ZE);
	VE(e, q({ get Path() {
		return X7;
	} }, () => n));
}
var ZE, QE = t((() => {
	R(), z(), Y(), UE(), Q7(), ZE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationPoint/AnnotationPoint.canvas.svelte
function $E(e, t) {
	let n = /* @__PURE__ */ K(t, eD);
	bE(e, q({
		get Circle() {
			return ET;
		},
		get Link() {
			return XE;
		},
		get Text() {
			return CT;
		}
	}, () => n));
}
var eD, tD = t((() => {
	R(), z(), Y(), SE(), OT(), QE(), TT(), eD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationPoint/AnnotationPoint.html.svelte
function nD(e, t) {
	let n = /* @__PURE__ */ K(t, rD);
	bE(e, q({
		get Circle() {
			return UT;
		},
		get Text() {
			return LT;
		}
	}, () => n));
}
var rD, iD = t((() => {
	R(), z(), Y(), SE(), qT(), HT(), rD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationPoint/AnnotationPoint.svelte
function aD(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, oD);
	var i = B(), a = I(i), o = (e) => {
		qE(e, q(() => r));
	}, s = (e) => {
		$E(e, q(() => r));
	}, c = (e) => {
		nD(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
var oD, sD = t((() => {
	R(), z(), Y(), R1(), YE(), tD(), iD(), oD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationRange/AnnotationRange.base.svelte
function cD(e, t) {
	k(t, !0);
	let n = J(t, "labelPlacement", 3, "center"), r = J(t, "labelXOffset", 3, 0), i = J(t, "labelYOffset", 3, 0), a = x1(), o = /* @__PURE__ */ M(() => {
		let e = t.x?.[0] != null, n = t.x?.[1] != null, r = e ? a.xScale(t.x[0]) : a.xRange[0], i = n ? a.xScale(t.x[1]) : a.xRange[1], o = t.y?.[0] == null ? a.yRange[0] : a.yScale(t.y[0]), s = t.y?.[1] == null ? a.yRange[1] : a.yScale(t.y[1]), c = Q(a.xScale) ? a.xScale.padding() * a.xScale.step() / 2 : 0, l = Q(a.xScale) ? a.xScale.step() : 0, u = r <= i ? e : n, d = r <= i ? n : e, f = Math.min(r, i) - (u ? c : 0), p = Math.max(r, i) + (d ? l - c : 0);
		return {
			x: f,
			y: Math.min(o, s),
			width: p - f,
			height: Math.abs(s - o)
		};
	}), s = /* @__PURE__ */ M(() => ({
		x: ((n().includes("left") ? F(o).x : n().includes("right") ? (F(o).x ?? 0) + F(o).width : (F(o).x ?? 0) + F(o).width / 2) ?? 0) + (n().includes("right") ? -r() : r()),
		y: ((n().includes("top") ? F(o).y : n().includes("bottom") ? (F(o).y ?? 0) + F(o).height : (F(o).y ?? 0) + F(o).height / 2) ?? 0) + (n().includes("bottom") ? -i() : i()),
		dy: -2,
		textAnchor: n().includes("left") ? "start" : n().includes("right") ? "end" : "middle",
		verticalAnchor: n().includes("top") ? "start" : n().includes("bottom") ? "end" : "middle"
	})), c = /* @__PURE__ */ M(() => ({
		...F(o),
		...t.props?.rect,
		fill: t.fill,
		class: W("lc-annotation-range", t.props?.rect?.class, t.class)
	})), l = /* @__PURE__ */ M(() => ({
		...F(s),
		...t.props?.label,
		class: W("lc-annotation-range-label", t.props?.label?.class)
	}));
	var u = lD(), d = I(u), f = (e) => {
		var n = B();
		H(I(n), () => t.rect, () => ({ props: F(c) })), V(e, n);
	}, p = (e) => {
		var n = B();
		G(I(n), () => t.Rect, (e, t) => {
			t(e, q(() => F(c)));
		}), V(e, n);
	};
	U(d, (e) => {
		t.rect ? e(f) : (t.fill || t.class) && e(p, 1);
	});
	var m = L(d, 2), h = (e) => {
		var n = B(), r = I(n);
		{
			let e = (e, n) => {
				let r = () => (n?.()).gradient;
				var i = B();
				G(I(i), () => t.Rect, (e, n) => {
					n(e, q(() => F(o), () => t.props?.rect, { get fill() {
						return r();
					} }));
				}), V(e, i);
			};
			G(r, () => t.LinearGradient, (n, r) => {
				r(n, q(() => t.gradient, {
					children: e,
					$$slots: { default: !0 }
				}));
			});
		}
		V(e, n);
	};
	U(m, (e) => {
		t.gradient && e(h);
	});
	var g = L(m, 2), _ = (e) => {
		var n = B(), r = I(n);
		{
			let e = (e, n) => {
				let r = () => (n?.()).pattern;
				var i = B();
				G(I(i), () => t.Rect, (e, n) => {
					n(e, q(() => F(o), () => t.props?.rect, { get fill() {
						return r();
					} }));
				}), V(e, i);
			};
			G(r, () => t.Pattern, (n, r) => {
				r(n, q(() => t.pattern, {
					children: e,
					$$slots: { default: !0 }
				}));
			});
		}
		V(e, n);
	};
	U(g, (e) => {
		t.pattern && e(_);
	});
	var v = L(g, 2), y = (e) => {
		var n = B();
		H(I(n), () => t.label, () => ({ props: F(l) })), V(e, n);
	}, b = (e) => {
		var n = B();
		G(I(n), () => t.Text, (e, n) => {
			n(e, q({ get value() {
				return t.label;
			} }, () => F(l)));
		}), V(e, n);
	};
	U(v, (e) => {
		typeof t.label == "function" ? e(y) : t.label && e(b, 1);
	}), V(e, u), A();
}
var lD, uD = t((() => {
	R(), z(), Y(), D1(), g1(), bs(), lD = /* @__PURE__ */ To("<!> <!> <!> <!>", 1);
}));
// node_modules/layerchart/dist/components/LinearGradient/LinearGradient.svg.svelte
function dD(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "id", 19, () => dv("linearGradient-", n)), i = J(t, "stops", 19, () => ["var(--tw-gradient-from)", "var(--tw-gradient-to)"]), a = J(t, "vertical", 3, !1), o = J(t, "x1", 3, "0%"), s = J(t, "y1", 3, "0%"), c = J(t, "x2", 19, () => a() ? "0%" : "100%"), l = J(t, "y2", 19, () => a() ? "100%" : "0%"), u = J(t, "units", 3, "objectBoundingBox"), d = J(t, "ref", 15), f = /* @__PURE__ */ K(t, fD), p = /* @__PURE__ */ N(void 0);
	dr(() => {
		d(F(p));
	});
	var m = mD(), h = I(m), g = na(h);
	Ac(g, (e) => ({
		id: r(),
		x1: o(),
		y1: s(),
		x2: c(),
		y2: l(),
		gradientTransform: t.rotate ? `rotate(${t.rotate})` : "",
		gradientUnits: u(),
		...e
	}), [() => sv(f, "lc-linear-gradient")]);
	var _ = na(g), v = (e) => {
		var n = B();
		H(I(n), () => t.stopsContent ?? Ue), V(e, n);
	}, y = (e) => {
		var n = B();
		Fs(I(n), 17, i, ks, (e, n, r) => {
			var a = B(), o = I(a), s = (e) => {
				var r = pD();
				_r((e) => {
					Oc(r, "offset", F(n)[0]), Oc(r, "stop-color", F(n)[1]), mc(r, 0, e);
				}, [() => xs(W("lc-linear-gradient-stop", t.class))]), V(e, r);
			}, c = /* @__PURE__ */ M(() => Array.isArray(F(n))), l = (e) => {
				var a = pD();
				_r((e) => {
					Oc(a, "offset", `${r * (100 / (i().length - 1))}%`), Oc(a, "stop-color", F(n)), mc(a, 0, e);
				}, [() => xs(W("lc-linear-gradient-stop", t.class))]), V(e, a);
			};
			U(o, (e) => {
				F(c) ? e(s) : e(l, -1);
			}), V(e, a);
		}), V(e, n);
	};
	U(_, (e) => {
		t.stopsContent ? e(v) : i() && e(y, 1);
	}), ve(g), nl(g, (e) => P(p, e), () => F(p)), ve(h), H(L(h), () => t.children ?? Ue, () => ({
		id: r(),
		gradient: `url(#${r()})`
	})), V(e, m), A();
}
var fD, pD, mD, hD = t((() => {
	R(), z(), Y(), bs(), cv(), fD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"id",
		"stops",
		"vertical",
		"x1",
		"y1",
		"x2",
		"y2",
		"rotate",
		"units",
		"ref",
		"class",
		"stopsContent",
		"children"
	]), pD = /* @__PURE__ */ Do("<stop></stop>"), mD = /* @__PURE__ */ Do("<defs><linearGradient><!></linearGradient></defs><!>", 1);
}));
// node_modules/layerchart/dist/components/Pattern/Pattern.shared.svelte.js
function gD(e, t, n, r, i, a) {
	let o = [];
	if (e) {
		let t = Array.isArray(e) ? e : e === !0 ? [{}] : [e];
		for (let e of t) {
			let t = e.color ?? "var(--color-surface-content, currentColor)", n = e.width ?? 1, a = e.opacity ?? 1, s = Math.round(e.rotate ?? 0) % 360;
			s > 180 ? s -= 360 : s > 90 ? s -= 180 : s < -180 ? s += 360 : s < -90 && (s += 180);
			let c = "";
			c = s === 0 ? `
        M 0 0 L ${r} 0
        M 0 ${i} L ${r} ${i}
    ` : s === 90 ? `
        M 0 0 L 0 ${i}
        M ${r} 0 L ${r} ${i}
    ` : s > 0 ? `
          M 0 ${-i} L ${r * 2} ${i}
          M ${-r} ${-i} L ${r} ${i}
          M ${-r} 0 L ${r} ${i * 2}
      ` : `
          M ${-r} ${i} L ${r} ${-i}
          M ${-r} ${i * 2} L ${r * 2} ${-i}
          M 0 ${i * 2} L ${r * 2} 0
      `, o.push({
				type: "line",
				path: c,
				stroke: t,
				strokeWidth: n,
				opacity: a
			});
		}
	}
	if (t) {
		let e = Array.isArray(t) ? t : t === !0 ? [{}] : [t];
		for (let t of e) {
			let e = t.color ?? "var(--color-surface-content, currentColor)", r = t.opacity ?? 1, i = t.radius ?? 1;
			t.stagger ? o.push({
				type: "circle",
				cx: n / 4,
				cy: n / 4,
				r: i,
				fill: e,
				opacity: r
			}, {
				type: "circle",
				cx: n * 3 / 4,
				cy: n * 3 / 4,
				r: i,
				fill: e,
				opacity: r
			}) : o.push({
				type: "circle",
				cx: n / 2,
				cy: n / 2,
				r: i,
				fill: e,
				opacity: r
			});
		}
	}
	if (a) {
		let e = Array.isArray(a) ? a : a === !0 ? [{}] : [a];
		for (let t of e) {
			let e = t.inset ?? 0, n = t.color ?? "var(--color-surface-content, currentColor)", a = t.opacity ?? 1;
			o.push({
				type: "rect",
				x: e,
				y: e,
				width: Math.max(0, r - 2 * e),
				height: Math.max(0, i - 2 * e),
				rx: t.rx,
				ry: t.ry,
				fill: n,
				opacity: a
			});
		}
	}
	return o;
}
var _D = t((() => {
	Y();
}));
// node_modules/layerchart/dist/components/Pattern/Pattern.svg.svelte
function vD(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "id", 19, () => dv("pattern-", n)), i = J(t, "size", 3, 4), a = J(t, "width", 19, i), o = J(t, "height", 19, i), s = /* @__PURE__ */ K(t, yD), c = /* @__PURE__ */ M(() => gD(t.lines, t.circles, i(), a(), o(), t.rects));
	var l = wD(), u = I(l), d = na(u);
	Ac(d, (e) => ({
		id: r(),
		width: a(),
		height: o(),
		patternUnits: "userSpaceOnUse",
		...e
	}), [() => sv(s, "lc-pattern")]);
	var f = na(d), p = (e) => {
		var n = B();
		H(I(n), () => t.patternContent ?? Ue), V(e, n);
	}, m = (e) => {
		var n = CD(), r = I(n), i = (e) => {
			var n = bD();
			_r(() => {
				Oc(n, "width", a()), Oc(n, "height", o()), Oc(n, "fill", t.background);
			}), V(e, n);
		};
		U(r, (e) => {
			t.background && e(i);
		});
		var s = L(r);
		Fs(s, 17, () => F(c).filter((e) => e.type === "line"), ks, (e, t) => {
			var n = xD();
			_r(() => {
				Oc(n, "d", F(t).path), Oc(n, "stroke", F(t).stroke), Oc(n, "stroke-width", F(t).strokeWidth), Oc(n, "opacity", F(t).opacity);
			}), V(e, n);
		});
		var l = L(s);
		Fs(l, 17, () => F(c).filter((e) => e.type === "circle"), ks, (e, t) => {
			var n = SD();
			_r(() => {
				Oc(n, "cx", F(t).cx), Oc(n, "cy", F(t).cy), Oc(n, "r", F(t).r), Oc(n, "fill", F(t).fill), Oc(n, "opacity", F(t).opacity);
			}), V(e, n);
		}), Fs(L(l), 17, () => F(c).filter((e) => e.type === "rect"), ks, (e, t) => {
			var n = bD();
			_r(() => {
				Oc(n, "x", F(t).x), Oc(n, "y", F(t).y), Oc(n, "width", F(t).width), Oc(n, "height", F(t).height), Oc(n, "rx", F(t).rx), Oc(n, "ry", F(t).ry), Oc(n, "fill", F(t).fill), Oc(n, "opacity", F(t).opacity);
			}), V(e, n);
		}), V(e, n);
	};
	U(f, (e) => {
		t.patternContent ? e(p) : e(m, -1);
	}), ve(d), ve(u), H(L(u), () => t.children ?? Ue, () => ({
		id: r(),
		pattern: `url(#${r()})`
	})), V(e, l), A();
}
var yD, bD, xD, SD, CD, wD, TD = t((() => {
	R(), z(), Y(), cv(), _D(), yD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"id",
		"size",
		"width",
		"height",
		"lines",
		"circles",
		"rects",
		"background",
		"patternContent",
		"children"
	]), bD = /* @__PURE__ */ Do("<rect></rect>"), xD = /* @__PURE__ */ Do("<path fill=\"none\"></path>"), SD = /* @__PURE__ */ Do("<circle></circle>"), CD = /* @__PURE__ */ Do("<!><!><!><!>", 1), wD = /* @__PURE__ */ Do("<defs><pattern><!></pattern></defs><!>", 1);
}));
// node_modules/layerchart/dist/utils/rect.svelte.js
function ED(e) {
	let t = e?.all ?? 0, n = e?.x ?? t, r = e?.y ?? t, i = e?.left ?? n, a = e?.right ?? n, o = e?.top ?? r;
	return {
		left: i,
		right: a,
		bottom: e?.bottom ?? r,
		top: o
	};
}
function DD(e, t) {
	let n = /* @__PURE__ */ M(() => t?.());
	return (t) => {
		let r = ED(F(n)?.insets), i = e.xScale.domain(), a = e.yScale.domain(), o = X_(F(n)?.x ?? e.x), s = X_(F(n)?.y ?? e.y), c = X_(F(n)?.x1 ?? e.x1), l = X_(F(n)?.y1 ?? e.y1), u = (F(n)?.x1 ?? e.config.x1) != null, d = (F(n)?.y1 ?? e.config.y1) != null;
		if (Q(e.yScale)) {
			let n = OD(e.yScale(s(t)) ?? 0) + (d && e.y1Scale ? e.y1Scale(l(t)) : 0) + r.top, a = Math.max(0, e.yScale.bandwidth ? (d && e.y1Scale ? e.y1Scale.bandwidth?.() ?? 0 : e.yScale.bandwidth()) - r.bottom - r.top : 0), c = o(t), u = 0, f = 0;
			return Array.isArray(c) ? (u = Jl(c), f = ql(c)) : c == null ? (u = 0, f = 0) : c > 0 ? (u = ql([0, i[0]]), f = c) : (u = c, f = Jl([0, i[1]])), {
				x: e.xScale(u) + r.left,
				y: n,
				width: Math.max(0, e.xScale(f) - e.xScale(u) - r.left - r.right),
				height: a
			};
		}
		if (Q(e.xScale)) {
			let n = OD(e.xScale(o(t))) + (u && e.x1Scale ? e.x1Scale(c(t)) : 0) + r.left, i = Math.max(0, e.xScale.bandwidth ? (u && e.x1Scale ? e.x1Scale.bandwidth?.() ?? 0 : e.xScale.bandwidth()) - r.left - r.right : 0), l = s(t), d = 0, f = 0;
			return Array.isArray(l) ? (d = ql(l), f = Jl(l)) : l == null ? (d = 0, f = 0) : l > 0 ? (d = l, f = ql([0, a[0]])) : (d = Jl([0, a[1]]), f = l), e.yRange[0] < e.yRange[1] && ([d, f] = [f, d]), {
				x: n,
				y: e.yScale(d) + r.top,
				width: i,
				height: e.yScale(f) - e.yScale(d) - r.bottom - r.top
			};
		}
		if (e.xInterval) {
			let n = o(t), i = e.xInterval.floor(n), c = e.xInterval.offset(i), l = e.xScale(i), u = e.xScale(c), d = Math.min(l, u) + r.left, f = Math.abs(u - l) - r.left - r.right, p = s(t), m = 0, h = 0;
			return Array.isArray(p) ? (m = ql(p), h = Jl(p)) : p == null ? (m = 0, h = 0) : p > 0 ? (m = p, h = ql([0, a[0]])) : (m = Jl([0, a[1]]), h = p), {
				x: d,
				y: e.yScale(m) + r.top,
				width: f,
				height: e.yScale(h) - e.yScale(m) - r.bottom - r.top
			};
		}
		if (e.yInterval) {
			let n = s(t), a = e.yInterval.floor(n), c = e.yInterval.offset(a), l = e.yScale(a), u = e.yScale(c), d = Math.min(l, u) + r.top, f = Math.abs(u - l) - r.top - r.bottom, p = o(t), m = 0, h = 0;
			Array.isArray(p) ? (m = Jl(p), h = ql(p)) : p == null ? (m = 0, h = 0) : p > 0 ? (m = ql([0, i[0]]), h = p) : (m = p, h = Jl([0, i[1]]));
			let g = e.xScale(m) + r.left;
			return {
				x: g,
				y: d,
				width: e.xScale(h) - g - r.right,
				height: f
			};
		}
	};
}
function OD(e) {
	return Array.isArray(e) ? e[0] : e;
}
function kD(e, t, n) {
	let r = 0, i = 0, a = 0, o = 0;
	typeof e == "number" ? r = i = a = o = e : Array.isArray(e) ? [r, i, a, o] = e : e && (r = e.topLeft ?? 0, i = e.topRight ?? 0, a = e.bottomRight ?? 0, o = e.bottomLeft ?? 0);
	let s = Math.min(t, n) / 2;
	return [
		Math.min(Math.max(0, r), s),
		Math.min(Math.max(0, i), s),
		Math.min(Math.max(0, a), s),
		Math.min(Math.max(0, o), s)
	];
}
function AD([e, t, n, r]) {
	return e === t && t === n && n === r;
}
var jD = t((() => {
	Y(), du(), r1(), g1();
}));
// node_modules/layerchart/dist/components/Rect/Rect.shared.svelte.js
function MD(e, t) {
	return t ? {
		data: e.data,
		x: typeof e.x == "string" ? e.x : void 0,
		y: typeof e.y == "string" ? e.y : void 0,
		color: typeof e.fill == "string" ? e.fill : typeof e.stroke == "string" ? e.stroke : void 0
	} : {};
}
var ND, PD, FD = t((() => {
	Y(), es(), X1(), jD(), y0(), Y_(), D1(), c0(), N1(), m0(), tv(), ND = (e, t) => t, PD = class {
		#e = () => ({});
		#t = /* @__PURE__ */ M(() => this.#e());
		chartCtx = x1();
		markData = i0();
		geo = O1();
		#n = l0();
		#r = /* @__PURE__ */ M(() => {
			if (!this.dataMode || !this.#n()) return !1;
			let e = this.chartCtx.isometricLift;
			return !e || e.x === 0 && e.y === 0 ? !1 : (F(this.#t).z != null || this.chartCtx.props.z != null) && F(this.#a);
		});
		get extruded() {
			return F(this.#r);
		}
		set extruded(e) {
			P(this.#r, e);
		}
		#i = "svg";
		#a = /* @__PURE__ */ M(() => {
			let e = this.chartCtx.isometric;
			if (!e) return !1;
			let t = {
				svg: e.RectBoxSvg,
				html: e.RectBoxHtml,
				canvas: e.renderBoxFaces
			}[this.#i];
			return t || X0(this.#i), !!t;
		});
		#o(e) {
			return F(this.#t).shade === !1 ? e.map((e) => ({
				...e,
				shade: 0
			})) : e;
		}
		#s = /* @__PURE__ */ M(() => {
			let e = F(this.#t).z;
			if (this.dataMode || typeof e != "number" && !Array.isArray(e)) return null;
			let t = this.#n(), n = this.chartCtx.isometricLift;
			if (!t || !n || n.x === 0 && n.y === 0 || !F(this.#a)) return null;
			let r = {
				x: this.motionX,
				y: this.motionY,
				width: this.motionWidth,
				height: this.motionHeight,
				z0: this.#D.current[0],
				z1: this.#D.current[1]
			};
			return r.z1 <= r.z0 && r.z0 === 0 ? null : this.#o(this.chartCtx.isometric.boxFaces(r, n, t));
		});
		get pixelFaces() {
			return F(this.#s);
		}
		set pixelFaces(e) {
			P(this.#s, e);
		}
		#c = /* @__PURE__ */ M(() => {
			let e = this.#n();
			if (this.pixelFaces && e) return e.b * (this.motionX + this.motionWidth / 2) + e.d * (this.motionY + this.motionHeight / 2);
		});
		get paintDepth() {
			return F(this.#c);
		}
		set paintDepth(e) {
			P(this.#c, e);
		}
		#l(e) {
			let [t, n] = this.chartCtx.heightOf(e, F(this.#t).z);
			return {
				z0: t,
				z1: n
			};
		}
		#u = /* @__PURE__ */ M(() => B1(F(this.#t).x0, F(this.#t).y0, F(this.#t).x1, F(this.#t).y1));
		get hasEdgeProps() {
			return F(this.#u);
		}
		set hasEdgeProps(e) {
			P(this.#u, e);
		}
		#d = /* @__PURE__ */ M(() => B1(F(this.#t).x, F(this.#t).y, F(this.#t).width, F(this.#t).height) || this.hasEdgeProps);
		get dataMode() {
			return F(this.#d);
		}
		set dataMode(e) {
			P(this.#d, e);
		}
		#f = /* @__PURE__ */ M(() => this.dataMode ? this.markData(F(this.#t).data) : []);
		#p = /* @__PURE__ */ M(() => {
			if (!this.dataMode) return [];
			let e = F(this.#t).key ?? ND, t = F(this.#f).map((t, n) => {
				let r = e(t, n), i = this.#m(t), a = this.#S?.get(r);
				return {
					d: t,
					key: r,
					x: a?.x ?? i.x,
					y: a?.y ?? i.y,
					width: a?.width ?? i.width,
					height: a?.height ?? i.height,
					z0: a?.z0 ?? i.z0 ?? 0,
					z1: a?.z1 ?? i.z1 ?? 0,
					faces: null
				};
			}), n = this.#n(), r = this.chartCtx.isometricLift;
			if (!this.extruded || !n || !r) return t;
			for (let e of t) e.faces = this.#o(this.chartCtx.isometric.boxFaces(e, r, n));
			let i = (e) => n.b * (e.x + e.width / 2) + n.d * (e.y + e.height / 2);
			return t.sort((e, t) => i(e) - i(t) || e.z0 - t.z0);
		});
		get resolvedItems() {
			return F(this.#p);
		}
		set resolvedItems(e) {
			P(this.#p, e);
		}
		#m(e) {
			return this.extruded ? {
				...this.#h(e),
				...this.#l(e)
			} : this.#h(e);
		}
		#h(e) {
			let t = F(this.#t), n = ED(t.insets);
			if (this.hasEdgeProps) {
				let r, i, a, o;
				this.geo.projection ? ([r, a] = U1(t.x0, t.y0, e, this.geo.projection), [i, o] = U1(t.x1, t.y1, e, this.geo.projection)) : (r = V1(t.x0, e, this.chartCtx.xScale, 0), i = V1(t.x1, e, this.chartCtx.xScale, 0), a = V1(t.y0, e, this.chartCtx.yScale, 0), o = V1(t.y1, e, this.chartCtx.yScale, 0));
				let s = Math.min(r, i) + n.left, c = Math.max(r, i) - n.right, l = Math.min(a, o) + n.top, u = Math.max(a, o) - n.bottom;
				return {
					x: s,
					y: l,
					width: Math.max(0, c - s),
					height: Math.max(0, u - l)
				};
			}
			{
				let r, i;
				return this.geo.projection ? [r, i] = U1(t.x, t.y, e, this.geo.projection) : (r = V1(t.x, e, this.chartCtx.xScale, 0), i = V1(t.y, e, this.chartCtx.yScale, 0)), {
					x: r + n.left,
					y: i + n.top,
					width: Math.max(0, V1(t.width, e, void 0, 0) - n.left - n.right),
					height: Math.max(0, V1(t.height, e, void 0, 0) - n.top - n.bottom)
				};
			}
		}
		#g = /* @__PURE__ */ M(() => g0(F(this.#t).dashArray));
		get dashArrayResolved() {
			return F(this.#g);
		}
		set dashArrayResolved(e) {
			P(this.#g, e);
		}
		#_ = /* @__PURE__ */ M(() => this.dashArrayResolved ? this.dashArrayResolved.join(" ") : void 0);
		get dashArrayAttr() {
			return F(this.#_);
		}
		set dashArrayAttr(e) {
			P(this.#_, e);
		}
		#v = /* @__PURE__ */ M(() => {
			let e = F(this.#t).corners;
			if (e === void 0) return;
			if (typeof e == "number") return e;
			let t = kD(e, 1e400, 1e400);
			return AD(t) ? t[0] : void 0;
		});
		get cornersUniformValue() {
			return F(this.#v);
		}
		set cornersUniformValue(e) {
			P(this.#v, e);
		}
		#y = /* @__PURE__ */ M(() => F(this.#t).corners !== void 0 && this.cornersUniformValue === void 0);
		get cornersNonUniform() {
			return F(this.#y);
		}
		set cornersNonUniform(e) {
			P(this.#y, e);
		}
		#b = /* @__PURE__ */ M(() => Number(F(this.#t).rx ?? F(this.#t).ry ?? this.cornersUniformValue) || 0);
		get rx() {
			return F(this.#b);
		}
		set rx(e) {
			P(this.#b, e);
		}
		#x = /* @__PURE__ */ M(() => Number(F(this.#t).ry ?? F(this.#t).rx ?? this.cornersUniformValue) || 0);
		get ry() {
			return F(this.#x);
		}
		set ry(e) {
			P(this.#x, e);
		}
		#S = null;
		#C;
		#w;
		#T;
		#E;
		#D;
		get motionX() {
			return this.#C.current;
		}
		get motionY() {
			return this.#w.current;
		}
		get motionWidth() {
			return this.#T.current;
		}
		get motionHeight() {
			return this.#E.current;
		}
		resolveCorners(e, t) {
			let n = F(this.#t).corners;
			if (n !== void 0) return kD(n, e, t);
		}
		roundedRectPath(e, t, n, r) {
			let i = this.resolveCorners(n, r);
			if (i && this.cornersNonUniform) return h0(e, t, n, r, i);
		}
		borderRadius(e, t) {
			let n = this.resolveCorners(e, t);
			return n ? n.map((e) => `${e}px`).join(" ") : void 0;
		}
		#O = /* @__PURE__ */ M(() => this.resolveCorners(this.motionWidth, this.motionHeight));
		get resolvedCorners() {
			return F(this.#O);
		}
		set resolvedCorners(e) {
			P(this.#O, e);
		}
		#k = /* @__PURE__ */ M(() => this.resolvedCorners ? this.resolvedCorners.map((e) => `${e}px`).join(" ") : void 0);
		get borderRadiusStyle() {
			return F(this.#k);
		}
		set borderRadiusStyle(e) {
			P(this.#k, e);
		}
		#A = /* @__PURE__ */ M(() => {
			if (this.resolvedCorners && this.cornersNonUniform) return h0(this.motionX, this.motionY, this.motionWidth, this.motionHeight, this.resolvedCorners);
		});
		get pixelPathData() {
			return F(this.#A);
		}
		set pixelPathData(e) {
			P(this.#A, e);
		}
		#j = /* @__PURE__ */ M(() => typeof F(this.#t).fill == "string" ? F(this.#t).fill : void 0);
		get staticFill() {
			return F(this.#j);
		}
		set staticFill(e) {
			P(this.#j, e);
		}
		#M = /* @__PURE__ */ M(() => typeof F(this.#t).fillOpacity == "number" ? F(this.#t).fillOpacity : void 0);
		get staticFillOpacity() {
			return F(this.#M);
		}
		set staticFillOpacity(e) {
			P(this.#M, e);
		}
		#N = /* @__PURE__ */ M(() => typeof F(this.#t).stroke == "string" ? F(this.#t).stroke : void 0);
		get staticStroke() {
			return F(this.#N);
		}
		set staticStroke(e) {
			P(this.#N, e);
		}
		#P = /* @__PURE__ */ M(() => typeof F(this.#t).strokeOpacity == "number" ? F(this.#t).strokeOpacity : void 0);
		get staticStrokeOpacity() {
			return F(this.#P);
		}
		set staticStrokeOpacity(e) {
			P(this.#P, e);
		}
		#F = /* @__PURE__ */ M(() => typeof F(this.#t).strokeWidth == "number" ? F(this.#t).strokeWidth : void 0);
		get staticStrokeWidth() {
			return F(this.#F);
		}
		set staticStrokeWidth(e) {
			P(this.#F, e);
		}
		#I = /* @__PURE__ */ M(() => typeof F(this.#t).opacity == "number" ? F(this.#t).opacity : void 0);
		get staticOpacity() {
			return F(this.#I);
		}
		set staticOpacity(e) {
			P(this.#I, e);
		}
		#L = /* @__PURE__ */ M(() => typeof F(this.#t).class == "string" ? F(this.#t).class : void 0);
		get staticClassName() {
			return F(this.#L);
		}
		set staticClassName(e) {
			P(this.#L, e);
		}
		#R = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			if (typeof e.strokeWidth == "number") return `${e.strokeWidth}px`;
			if (typeof e.stroke == "string") return "1px";
		});
		get staticBorderWidth() {
			return F(this.#R);
		}
		set staticBorderWidth(e) {
			P(this.#R, e);
		}
		constructor(e, t) {
			this.#e = e, this.#i = t;
			let n = e(), r = n.initialX ?? (typeof n.x == "number" ? n.x : 0), i = n.initialY ?? (typeof n.y == "number" ? n.y : 0), a = n.initialWidth ?? (typeof n.width == "number" ? n.width : 0), o = n.initialHeight ?? (typeof n.height == "number" ? n.height : 0), s = n.motion;
			this.#C = z_(r, () => typeof F(this.#t).x == "number" ? F(this.#t).x : 0, s === void 0 ? void 0 : G_(s, "x")), this.#w = z_(i, () => typeof F(this.#t).y == "number" ? F(this.#t).y : 0, s === void 0 ? void 0 : G_(s, "y")), this.#T = z_(a, () => typeof F(this.#t).width == "number" ? F(this.#t).width : 0, s === void 0 ? void 0 : G_(s, "width")), this.#E = z_(o, () => typeof F(this.#t).height == "number" ? F(this.#t).height : 0, s === void 0 ? void 0 : G_(s, "height"));
			let c = () => {
				let e = F(this.#t).z;
				return Array.isArray(e) ? e : [0, typeof e == "number" ? e : 0];
			};
			if (this.#D = z_(c(), c, s === void 0 ? void 0 : G_(s, "z")), this.#S = H_(s), this.#S) {
				let e = this.#S;
				lr(() => {
					if (!this.dataMode) return;
					let t = F(this.#t).key ?? ND, n = /* @__PURE__ */ new Set();
					for (let r = 0; r < F(this.#f).length; r++) {
						let i = F(this.#f)[r], a = t(i, r);
						n.add(a);
						let o = this.#m(i);
						Di(() => e.update(a, o));
					}
					Di(() => e.cleanup(n));
				});
			}
		}
	};
}));
// node_modules/layerchart/dist/components/Rect/Rect.svg.svelte
function ID(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = /* @__PURE__ */ K(t, LD), i = new PD(() => ({
		x: t.x,
		y: t.y,
		width: t.width,
		height: t.height,
		rx: t.rx,
		ry: t.ry,
		z: t.z,
		shade: t.shade,
		...r
	}), "svg"), a = /* @__PURE__ */ N(void 0);
	dr(() => {
		n(F(a));
	}), i.chartCtx.registerComponent({
		name: "Rect",
		kind: "mark",
		markInfo: () => MD({
			x: t.x,
			y: t.y,
			width: t.width,
			height: t.height,
			rx: t.rx,
			ry: t.ry,
			...r
		}, i.dataMode)
	});
	var o = B(), s = I(o), c = (e) => {
		var n = B();
		Fs(I(n), 17, () => i.resolvedItems, (e) => e.key, (e, n) => {
			let a = /* @__PURE__ */ M(() => q1(t.fill, F(n).d, i.chartCtx.cScale)), o = /* @__PURE__ */ M(() => q1(t.stroke, F(n).d, i.chartCtx.cScale)), s = /* @__PURE__ */ M(() => Y1(t.fillOpacity, F(n).d)), c = /* @__PURE__ */ M(() => Y1(t.strokeOpacity, F(n).d)), l = /* @__PURE__ */ M(() => Y1(t.strokeWidth, F(n).d)), u = /* @__PURE__ */ M(() => Y1(t.opacity, F(n).d)), d = /* @__PURE__ */ M(() => Y1(t.class, F(n).d)), f = /* @__PURE__ */ M(() => i.roundedRectPath(F(n).x, F(n).y, F(n).width, F(n).height));
			var p = B(), m = I(p), h = (e) => {
				let t = /* @__PURE__ */ M(() => i.chartCtx.isometric.RectBoxSvg);
				var f = B(), p = I(f);
				{
					let e = /* @__PURE__ */ M(() => ({
						fill: F(a),
						fillOpacity: F(s),
						stroke: F(o),
						strokeOpacity: F(c),
						strokeWidth: F(l),
						opacity: F(u),
						class: F(d)
					}));
					G(p, () => F(t), (t, a) => {
						a(t, {
							get faces() {
								return F(n).faces;
							},
							get attrs() {
								return r;
							},
							get dashArray() {
								return i.dashArrayAttr;
							},
							get style() {
								return F(e);
							}
						});
					});
				}
				V(e, f);
			}, g = (e) => {
				var t = RD();
				Ac(t, (e) => ({
					...r,
					d: F(f),
					fill: F(a),
					"fill-opacity": F(s),
					stroke: F(o),
					"stroke-opacity": F(c),
					"stroke-width": F(l),
					opacity: F(u),
					"stroke-dasharray": i.dashArrayAttr,
					class: e
				}), [() => W("lc-rect", F(d))]), V(e, t);
			}, _ = (e) => {
				var t = zD();
				Ac(t, (e) => ({
					...r,
					x: F(n).x,
					y: F(n).y,
					width: F(n).width,
					height: F(n).height,
					fill: F(a),
					"fill-opacity": F(s),
					stroke: F(o),
					"stroke-opacity": F(c),
					"stroke-width": F(l),
					opacity: F(u),
					rx: i.rx,
					ry: i.ry,
					"stroke-dasharray": i.dashArrayAttr,
					class: e
				}), [() => W("lc-rect", F(d))]), V(e, t);
			};
			U(m, (e) => {
				F(n).faces ? e(h) : F(f) ? e(g, 1) : e(_, -1);
			}), V(e, p);
		}), V(e, n);
	}, l = (e) => {
		let t = /* @__PURE__ */ M(() => i.chartCtx.isometric.RectBoxSvg);
		var n = B(), a = I(n);
		{
			let e = /* @__PURE__ */ M(() => ({
				fill: i.staticFill,
				fillOpacity: i.staticFillOpacity,
				stroke: i.staticStroke,
				strokeOpacity: i.staticStrokeOpacity,
				strokeWidth: i.staticStrokeWidth,
				opacity: i.staticOpacity,
				class: i.staticClassName
			}));
			G(a, () => F(t), (t, n) => {
				n(t, {
					get faces() {
						return i.pixelFaces;
					},
					get attrs() {
						return r;
					},
					get dashArray() {
						return i.dashArrayAttr;
					},
					get style() {
						return F(e);
					}
				});
			});
		}
		V(e, n);
	}, u = (e) => {
		var t = RD();
		Ac(t, (e) => ({
			...r,
			d: i.pixelPathData,
			fill: i.staticFill,
			"fill-opacity": i.staticFillOpacity,
			stroke: i.staticStroke,
			"stroke-opacity": i.staticStrokeOpacity,
			"stroke-width": i.staticStrokeWidth,
			opacity: i.staticOpacity,
			"stroke-dasharray": i.dashArrayAttr,
			class: e
		}), [() => W("lc-rect", i.staticClassName)]), V(e, t);
	}, d = (e) => {
		var t = zD();
		Ac(t, (e) => ({
			...r,
			x: i.motionX,
			y: i.motionY,
			width: i.motionWidth,
			height: i.motionHeight,
			fill: i.staticFill,
			"fill-opacity": i.staticFillOpacity,
			stroke: i.staticStroke,
			"stroke-opacity": i.staticStrokeOpacity,
			"stroke-width": i.staticStrokeWidth,
			opacity: i.staticOpacity,
			rx: i.rx,
			ry: i.ry,
			"stroke-dasharray": i.dashArrayAttr,
			class: e
		}), [() => W("lc-rect", i.staticClassName)]), nl(t, (e) => P(a, e), () => F(a)), V(e, t);
	};
	U(s, (e) => {
		i.dataMode ? e(c) : i.pixelFaces ? e(l, 1) : i.pixelPathData ? e(u, 2) : e(d, -1);
	}), V(e, o), A();
}
var LD, RD, zD, BD = t((() => {
	R(), z(), Y(), bs(), X1(), FD(), LD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref",
		"x",
		"y",
		"width",
		"height",
		"rx",
		"ry",
		"z",
		"shade",
		"children"
	]), RD = /* @__PURE__ */ Do("<path></path>"), zD = /* @__PURE__ */ Do("<rect></rect>");
}));
// node_modules/layerchart/dist/components/AnnotationRange/AnnotationRange.svg.svelte
function VD(e, t) {
	let n = /* @__PURE__ */ K(t, HD);
	cD(e, q({
		get LinearGradient() {
			return dD;
		},
		get Pattern() {
			return vD;
		},
		get Rect() {
			return ID;
		},
		get Text() {
			return Jw;
		}
	}, () => n));
}
var HD, UD = t((() => {
	R(), z(), Y(), uD(), hD(), TD(), BD(), rT(), HD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/LinearGradient/LinearGradient.canvas.svelte
function WD(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "id", 19, () => dv("linearGradient-", n)), i = J(t, "stops", 19, () => ["var(--tw-gradient-from)", "var(--tw-gradient-to)"]), a = J(t, "vertical", 3, !1), o = J(t, "x1", 3, "0%"), s = J(t, "y1", 3, "0%"), c = J(t, "x2", 19, () => a() ? "0%" : "100%"), l = J(t, "y2", 19, () => a() ? "100%" : "0%"), u = x1(), d = /* @__PURE__ */ N(void 0);
	function f(e) {
		let n = i().map((n, r) => {
			if (Array.isArray(n)) {
				let { fill: r } = W7(e.canvas, {
					styles: { fill: n[1] },
					classes: t.class
				});
				return {
					offset: Kv(n[0]),
					color: r
				};
			}
			{
				let { fill: a } = W7(e.canvas, {
					styles: { fill: n },
					classes: t.class
				});
				return {
					offset: r / (i().length - 1),
					color: a
				};
			}
		}), r = G7(e, u.padding.left, u.padding.top, a() ? u.padding.left : u.width - u.padding.right, a() ? u.height + u.padding.bottom : u.padding.top, n);
		P(d, r, !0);
	}
	u.registerComponent({
		name: "Gradient",
		kind: "group",
		canvasRender: {
			render: f,
			deps: () => [
				o(),
				s(),
				c(),
				l(),
				i(),
				t.class
			]
		}
	});
	var p = B(), m = I(p);
	{
		let e = /* @__PURE__ */ M(() => ({
			id: r(),
			gradient: b1(F(d))
		}));
		H(m, () => t.children ?? Ue, () => F(e));
	}
	V(e, p), A();
}
var GD = t((() => {
	R(), z(), Y(), D1(), q7();
}));
// node_modules/layerchart/dist/components/Pattern/Pattern.canvas.svelte
function KD(e, t) {
	let n = ko();
	k(t, !0);
	let r = x1(), i = J(t, "id", 19, () => dv("pattern-", n)), a = J(t, "size", 3, 4), o = J(t, "width", 19, a), s = J(t, "height", 19, a), c = /* @__PURE__ */ M(() => gD(t.lines, t.circles, a(), o(), s(), t.rects)), l = /* @__PURE__ */ N(null);
	function u(e) {
		let n = K7(e, o(), s(), F(c), t.background);
		P(l, n, !0);
	}
	r.registerComponent({
		name: "Pattern",
		kind: "group",
		canvasRender: {
			render: u,
			deps: () => [
				o(),
				s(),
				F(c),
				t.background
			]
		}
	});
	var d = B(), f = I(d);
	{
		let e = /* @__PURE__ */ M(() => ({
			id: i(),
			pattern: b1(F(l))
		}));
		H(f, () => t.children ?? Ue, () => F(e));
	}
	V(e, d), A();
}
var qD = t((() => {
	R(), z(), Y(), D1(), q7(), _D();
}));
// node_modules/layerchart/dist/components/Rect/Rect.canvas.svelte
function JD(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, YD), r = new PD(() => n, "canvas");
	function i(e, n, i, a, o, s, c, l) {
		return e ? vu({ styles: { strokeWidth: s ?? r.staticStrokeWidth } }, e) : {
			styles: {
				fill: n ?? t.fill,
				fillOpacity: a ?? r.staticFillOpacity,
				stroke: i ?? t.stroke,
				strokeOpacity: o ?? r.staticStrokeOpacity,
				strokeWidth: s ?? r.staticStrokeWidth,
				opacity: c ?? r.staticOpacity
			},
			classes: W("lc-rect", l ?? r.staticClassName),
			style: [t.style, r.dashArrayAttr ? `stroke-dasharray: ${r.dashArrayAttr}` : void 0].filter(Boolean).join("; ") || void 0
		};
	}
	function a(e, n) {
		if (r.dataMode) for (let a of r.resolvedItems) {
			let o = i(n, q1(t.fill, a.d, r.chartCtx.cScale), q1(t.stroke, a.d, r.chartCtx.cScale), Y1(t.fillOpacity, a.d), Y1(t.strokeOpacity, a.d), Y1(t.strokeWidth, a.d), Y1(t.opacity, a.d), Y1(t.class, a.d));
			a.faces ? r.chartCtx.isometric.renderBoxFaces(e, a.faces, o, n) : P7(e, {
				x: a.x,
				y: a.y,
				width: a.width,
				height: a.height,
				rx: r.rx,
				ry: r.ry,
				corners: r.resolveCorners(a.width, a.height)
			}, o);
		}
		else if (r.pixelFaces) r.chartCtx.isometric.renderBoxFaces(e, r.pixelFaces, i(n), n);
		else {
			let t = i(n);
			P7(e, {
				x: r.motionX,
				y: r.motionY,
				width: r.motionWidth,
				height: r.motionHeight,
				rx: r.rx,
				ry: r.ry,
				corners: r.resolvedCorners
			}, t);
		}
	}
	let o = J7(() => t.fill), s = J7(() => t.stroke);
	r.chartCtx.registerComponent({
		name: "Rect",
		kind: "mark",
		markInfo: () => MD(n, r.dataMode),
		canvasRender: {
			render: a,
			depth: () => r.paintDepth,
			events: {
				click: t.onclick,
				dblclick: t.ondblclick,
				pointerdown: t.onpointerdown,
				pointerenter: t.onpointerenter,
				pointermove: t.onpointermove,
				pointerleave: t.onpointerleave,
				pointerover: t.onpointerover,
				pointerout: t.onpointerout
			},
			deps: () => [
				r.dataMode,
				r.dataMode ? r.resolvedItems : null,
				r.pixelFaces,
				r.motionX,
				r.motionY,
				r.motionWidth,
				r.motionHeight,
				o.current,
				s.current,
				t.fillOpacity,
				t.strokeOpacity,
				t.strokeWidth,
				t.opacity,
				t.class,
				t.style,
				r.rx,
				r.ry,
				r.resolvedCorners,
				r.dashArrayAttr
			]
		}
	}), A();
}
var YD, XD = t((() => {
	R(), z(), Y(), bs(), gm(), q7(), X1(), Y7(), FD(), YD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationRange/AnnotationRange.canvas.svelte
function ZD(e, t) {
	let n = /* @__PURE__ */ K(t, QD);
	cD(e, q({
		get LinearGradient() {
			return WD;
		},
		get Pattern() {
			return KD;
		},
		get Rect() {
			return JD;
		},
		get Text() {
			return CT;
		}
	}, () => n));
}
var QD, $D = t((() => {
	R(), z(), Y(), uD(), GD(), qD(), XD(), TT(), QD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/LinearGradient/LinearGradient.html.svelte
function eO(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "id", 19, () => dv("linearGradient-", n)), i = J(t, "stops", 19, () => ["var(--tw-gradient-from)", "var(--tw-gradient-to)"]), a = J(t, "vertical", 3, !1);
	function o() {
		if (!i()?.length) return "";
		let e;
		e = t.rotate === void 0 ? a() ? "to bottom" : "to right" : `${(a() ? 180 : 90) + t.rotate}deg`;
		let n = i().map((e, t) => Array.isArray(e) ? `${e[1]} ${e[0]}` : `${e} ${t * (100 / (i().length - 1))}%`).join(", ");
		return `linear-gradient(${e}, ${n})`;
	}
	var s = B(), c = I(s);
	{
		let e = /* @__PURE__ */ M(() => ({
			id: r(),
			gradient: o()
		}));
		H(c, () => t.children ?? Ue, () => F(e));
	}
	V(e, s), A();
}
var tO = t((() => {
	R(), z(), Y();
}));
// node_modules/layerchart/dist/components/Pattern/Pattern.html.svelte
function nO(e, t) {
	let n = ko();
	k(t, !0);
	let r = J(t, "id", 19, () => dv("pattern-", n)), i = J(t, "size", 3, 4), a = J(t, "width", 19, i), o = J(t, "height", 19, i);
	function s(e, t) {
		return t === 1 ? e : `color-mix(in srgb, ${e} ${t * 100}%, transparent)`;
	}
	function c() {
		let e = [];
		if (t.lines) {
			let n = Array.isArray(t.lines) ? t.lines : t.lines === !0 ? [{}] : [t.lines];
			for (let t of n) {
				let n = s(t.color ?? "var(--color-surface-content, currentColor)", t.opacity ?? 1), r = t.width ?? 1, i = Math.round(t.rotate ?? 0) % 360;
				i > 180 ? i -= 360 : i > 90 ? i -= 180 : i < -180 ? i += 360 : i < -90 && (i += 180);
				let c, l;
				i === 0 ? (c = 0, l = o()) : i === 90 ? (c = 90, l = a()) : i > 0 ? (c = 45, l = a() * o() / Math.sqrt(a() * a() + o() * o())) : (c = 135, l = a() * o() / Math.sqrt(a() * a() + o() * o())), e.push(`repeating-linear-gradient(${c}deg, ${n} 0 ${r}px, transparent ${r}px ${l}px)`);
			}
		}
		if (t.circles) {
			let n = Array.isArray(t.circles) ? t.circles : t.circles === !0 ? [{}] : [t.circles];
			for (let t of n) {
				let n = s(t.color ?? "var(--color-surface-content, currentColor)", t.opacity ?? 1), r = t.radius ?? 1;
				t.stagger ? e.push(`radial-gradient(circle at 25% 25%, ${n} ${r}px, transparent ${r}px) 0 0 / ${i()}px ${i()}px`, `radial-gradient(circle at 75% 75%, ${n} ${r}px, transparent ${r}px) 0 0 / ${i()}px ${i()}px`) : e.push(`radial-gradient(circle at center, ${n} ${r}px, transparent ${r}px) 0 0 / ${i()}px ${i()}px`);
			}
		}
		let n = t.background != null && /gradient\(|url\(/i.test(t.background);
		return n && e.push(`${t.background} 0 0 / ${a()}px ${o()}px`), e.length === 0 ? t.background ?? "transparent" : !n && t.background ? `${e.join(", ")}, ${t.background}` : e.join(", ");
	}
	var l = B(), u = I(l);
	{
		let e = /* @__PURE__ */ M(() => ({
			id: r(),
			pattern: c()
		}));
		H(u, () => t.children ?? Ue, () => F(e));
	}
	V(e, l), A();
}
var rO = t((() => {
	R(), z(), Y();
}));
// node_modules/layerchart/dist/components/Rect/Rect.html.svelte
function iO(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = /* @__PURE__ */ K(t, aO), i = /* @__PURE__ */ N(void 0);
	dr(() => {
		n(F(i));
	});
	let a = new PD(() => r, "html"), o = /* @__PURE__ */ M(() => {
		let { z: e, shade: t, ...n } = r;
		return n;
	});
	a.chartCtx.registerComponent({
		name: "Rect",
		kind: "mark",
		markInfo: () => MD(r, a.dataMode)
	});
	var s = B(), c = I(s), l = (e) => {
		var n = B();
		Fs(I(n), 17, () => a.resolvedItems, (e) => e.key, (e, n) => {
			let r = /* @__PURE__ */ M(() => q1(t.fill, F(n).d, a.chartCtx.cScale)), i = /* @__PURE__ */ M(() => q1(t.stroke, F(n).d, a.chartCtx.cScale)), s = /* @__PURE__ */ M(() => Y1(t.strokeWidth, F(n).d)), c = /* @__PURE__ */ M(() => Y1(t.opacity, F(n).d)), l = /* @__PURE__ */ M(() => Y1(t.class, F(n).d)), u = /* @__PURE__ */ M(() => F(s) == null ? F(i) == null ? void 0 : "1px" : `${F(s)}px`);
			var d = B(), f = I(d), p = (e) => {
				let t = /* @__PURE__ */ M(() => a.chartCtx.isometric.RectBoxHtml);
				var i = B();
				G(I(i), () => F(t), (e, t) => {
					t(e, {
						get faces() {
							return F(n).faces;
						},
						get fill() {
							return F(r);
						},
						get opacity() {
							return F(c);
						},
						get class() {
							return F(l);
						},
						get attrs() {
							return F(o);
						}
					});
				}), V(e, i);
			}, m = (e) => {
				var t = oO();
				Ac(t, (e, t) => ({
					...F(o),
					class: e,
					[Pc]: {
						position: "absolute",
						left: `${F(n).x ?? ""}px`,
						top: `${F(n).y ?? ""}px`,
						width: `${F(n).width ?? ""}px`,
						height: `${F(n).height ?? ""}px`,
						background: F(r),
						"background-origin": "border-box",
						opacity: F(c),
						"border-width": F(u),
						"border-style": a.dashArrayResolved ? "dashed" : "solid",
						"border-color": F(i),
						"border-radius": t
					}
				}), [() => W("lc-rect", F(l)), () => a.borderRadius(F(n).width, F(n).height) ?? `${a.rx}px`]), V(e, t);
			};
			U(f, (e) => {
				F(n).faces ? e(p) : e(m, -1);
			}), V(e, d);
		}), V(e, n);
	}, u = (e) => {
		let t = /* @__PURE__ */ M(() => a.chartCtx.isometric.RectBoxHtml);
		var n = B();
		G(I(n), () => F(t), (e, t) => {
			t(e, {
				get faces() {
					return a.pixelFaces;
				},
				get fill() {
					return a.staticFill;
				},
				get opacity() {
					return a.staticOpacity;
				},
				get class() {
					return a.staticClassName;
				},
				get attrs() {
					return F(o);
				}
			});
		}), V(e, n);
	}, d = (e) => {
		var n = sO();
		Ac(n, (e) => ({
			...F(o),
			class: e,
			[Pc]: {
				position: "absolute",
				left: `${a.motionX ?? ""}px`,
				top: `${a.motionY ?? ""}px`,
				width: `${a.motionWidth ?? ""}px`,
				height: `${a.motionHeight ?? ""}px`,
				background: a.staticFill,
				"background-origin": "border-box",
				opacity: a.staticOpacity,
				"border-width": a.staticBorderWidth,
				"border-style": a.dashArrayResolved ? "dashed" : "solid",
				"border-color": a.staticStroke,
				"border-radius": a.borderRadiusStyle ?? `${a.rx}px`
			}
		}), [() => W("lc-rect", a.staticClassName)]), H(na(n), () => t.children ?? Ue), ve(n), nl(n, (e) => P(i, e), () => F(i)), V(e, n);
	};
	U(c, (e) => {
		a.dataMode ? e(l) : a.pixelFaces ? e(u, 1) : e(d, -1);
	}), V(e, s), A();
}
var aO, oO, sO, cO = t((() => {
	R(), z(), Y(), bs(), X1(), FD(), aO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"children",
		"ref"
	]), oO = /* @__PURE__ */ To("<div></div>"), sO = /* @__PURE__ */ To("<div><!></div>");
}));
// node_modules/layerchart/dist/components/AnnotationRange/AnnotationRange.html.svelte
function lO(e, t) {
	let n = /* @__PURE__ */ K(t, uO);
	cD(e, q({
		get LinearGradient() {
			return eO;
		},
		get Pattern() {
			return nO;
		},
		get Rect() {
			return iO;
		},
		get Text() {
			return LT;
		}
	}, () => n));
}
var uO, dO = t((() => {
	R(), z(), Y(), uD(), tO(), rO(), cO(), HT(), uO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationRange/AnnotationRange.svelte
function fO(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, pO);
	var i = B(), a = I(i), o = (e) => {
		VD(e, q(() => r));
	}, s = (e) => {
		ZD(e, q(() => r));
	}, c = (e) => {
		lO(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
var pO, mO = t((() => {
	R(), z(), Y(), R1(), UD(), $D(), dO(), pO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), hO = /* @__PURE__ */ n({ default: () => gO });
function gO(e, t) {
	k(t, !0);
	let n = x1(), r = /* @__PURE__ */ M(() => t.annotations.filter((e) => (e.layer === t.layer || e.layer == null && t.layer === "above") && (n.series.highlightKey == null || e.seriesKey == null || e.seriesKey === n.series.highlightKey) && n.series.visibleSeries.some((t) => e.seriesKey == null || e.seriesKey === t.key)));
	var i = B();
	Fs(I(i), 17, () => F(r), ks, (e, t) => {
		var n = B(), r = I(n), i = (e) => {
			aD(e, q(() => F(t)));
		}, a = (e) => {
			mE(e, q(() => F(t)));
		}, o = (e) => {
			fO(e, q(() => F(t)));
		};
		U(r, (e) => {
			F(t).type === "point" ? e(i) : F(t).type === "line" ? e(a, 1) : F(t).type === "range" && e(o, 2);
		}), V(e, n);
	}), V(e, i), A();
}
var _O = t((() => {
	R(), z(), Y(), D1(), gE(), sD(), mO();
})), vO, yO = t((() => {
	Y(), O5(), g1(), r1(), D1(), c0(), N1(), m0(), k0(), vO = class {
		#e = () => ({});
		#t = /* @__PURE__ */ M(() => this.#e());
		ctx = x1();
		markData = i0();
		geo = O1();
		#n = l0();
		#r = /* @__PURE__ */ M(() => E0(this.ctx, this.#n, F(this.#t).z, !0));
		constructor(e) {
			this.#e = e, this.ctx.registerComponent({
				name: "Points",
				kind: "mark",
				markInfo: () => {
					let e = F(this.#t);
					return {
						data: e.data,
						x: e.x,
						y: e.y,
						seriesKey: e.seriesKey,
						color: e.fill ?? e.stroke
					};
				}
			});
		}
		#i = /* @__PURE__ */ M(() => this.ctx.series.series.find((e) => e.key === F(this.#t).seriesKey));
		get series() {
			return F(this.#i);
		}
		set series(e) {
			P(this.#i, e);
		}
		#a = /* @__PURE__ */ M(() => this.ctx.series.valueAccessor(F(this.#t).seriesKey));
		get seriesAccessor() {
			return F(this.#a);
		}
		set seriesAccessor(e) {
			P(this.#a, e);
		}
		#o = /* @__PURE__ */ M(() => this.ctx.stackAccessorsFor({
			seriesKey: F(this.#t).seriesKey,
			ownData: F(this.#t).data != null
		}));
		get stackAccessors() {
			return F(this.#o);
		}
		set stackAccessors(e) {
			P(this.#o, e);
		}
		#s = /* @__PURE__ */ M(() => X_(F(this.#t).x ?? (this.ctx.valueAxis === "x" ? this.seriesAccessor : void 0) ?? this.ctx.x));
		get xAccessor() {
			return F(this.#s);
		}
		set xAccessor(e) {
			P(this.#s, e);
		}
		#c = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			return e.y ? X_(e.y) : this.stackAccessors ? this.stackAccessors.y1 : Array.isArray(this.seriesAccessor) && this.ctx.valueAxis === "y" ? X_(this.seriesAccessor[1]) : X_((this.ctx.valueAxis === "y" ? this.seriesAccessor : void 0) ?? this.ctx.y);
		});
		get yAccessor() {
			return F(this.#c);
		}
		set yAccessor(e) {
			P(this.#c, e);
		}
		#l = /* @__PURE__ */ M(() => this.markData(F(this.#t).data, this.series?.data));
		get pointsData() {
			return F(this.#l);
		}
		set pointsData(e) {
			P(this.#l, e);
		}
		#u(e, t, n, r) {
			let i = F(this.#t).seriesKey;
			return typeof t == "function" ? t(e, this.ctx) : t ?? (r && i ? r(i) + (r.bandwidth?.() ?? 0) / 2 : Q(n) && !this.ctx.radial ? n.bandwidth() / 2 : 0);
		}
		#d(e, t, n, r) {
			let i = F(this.#t);
			if (this.geo.projection) {
				let [a, o] = this.geo.projection([e, t]) ?? [0, 0];
				return {
					x: a,
					y: o,
					r: this.ctx.config.r ? this.ctx.rGet(n) : i.r ?? 5,
					xValue: e,
					yValue: t,
					data: n,
					edgeIndex: r
				};
			}
			let a = this.ctx.xScale(e), o = this.ctx.yScale(t), s = a + this.#u(a, i.offsetX, this.ctx.xScale, this.ctx.x1Scale ?? void 0), c = o + this.#u(o, i.offsetY, this.ctx.yScale, this.ctx.y1Scale ?? void 0), l = Ex(s, c);
			return {
				x: this.ctx.radial ? l[0] : s,
				y: this.ctx.radial ? l[1] : c,
				r: this.ctx.config.r ? this.ctx.rGet(n) : i.r ?? 5,
				xValue: e,
				yValue: t,
				data: n,
				edgeIndex: r
			};
		}
		#f = /* @__PURE__ */ M(() => {
			let e = this.pointsData.flatMap((e) => {
				let t = this.xAccessor(e), n = this.yAccessor(e);
				return Array.isArray(t) ? t.filter(Boolean).map((t, r) => this.#d(t, n, e, r)) : Array.isArray(n) ? n.filter(Boolean).map((n, r) => this.#d(t, n, e, r)) : t != null && n != null ? this.#d(t, n, e) : [];
			}), t = this.#n();
			if (!t || !F(this.#r)) return e;
			for (let t of e) t.z = this.ctx.heightOf(t.data, F(this.#t).z)[1];
			return e.sort((e, n) => t.b * e.x + t.d * e.y - (t.b * n.x + t.d * n.y));
		});
		get points() {
			return F(this.#f);
		}
		set points(e) {
			P(this.#f, e);
		}
	};
}));
// node_modules/layerchart/dist/components/Points/Points.base.svelte
function bO(e, t) {
	k(t, !0);
	let n = J(t, "r", 3, 5), r = /* @__PURE__ */ K(t, xO), i = new vO(() => ({
		data: t.data,
		x: t.x,
		y: t.y,
		seriesKey: t.seriesKey,
		r: n(),
		offsetX: t.offsetX,
		offsetY: t.offsetY,
		fill: t.fill,
		fillOpacity: t.fillOpacity,
		stroke: t.stroke,
		strokeWidth: t.strokeWidth,
		opacity: t.opacity,
		z: t.z
	}));
	function a(e) {
		let t = i.ctx.cKey(e);
		return t == null ? i.series?.key == null || i.ctx.series.visibleSeries.length <= 1 || i.ctx.series.isHighlighted(i.series.key, !0) ? 1 : .1 : i.ctx.series.isHighlighted(t, !0) ? 1 : .1;
	}
	var o = B(), s = I(o), c = (e) => {
		var n = B();
		H(I(n), () => t.children, () => ({ points: i.points })), V(e, n);
	}, l = (e) => {
		var n = B();
		Fs(I(n), 17, () => i.points, ks, (e, n) => {
			var o = B(), s = I(o);
			{
				let e = /* @__PURE__ */ M(() => t.fill ?? i.series?.color ?? (i.ctx.config.c ? i.ctx.cGet(F(n).data) : null)), o = /* @__PURE__ */ M(() => t.opacity ?? a(F(n).data)), c = /* @__PURE__ */ M(() => sv(r, "lc-point"));
				G(s, () => t.Circle, (r, a) => {
					a(r, q({
						get cx() {
							return F(n).x;
						},
						get cy() {
							return F(n).y;
						},
						get r() {
							return F(n).r;
						},
						get z() {
							return F(n).z;
						},
						get fill() {
							return F(e);
						},
						get fillOpacity() {
							return t.fillOpacity;
						},
						get stroke() {
							return t.stroke;
						},
						get strokeWidth() {
							return t.strokeWidth;
						},
						get opacity() {
							return F(o);
						}
					}, () => i.series?.props, () => F(c)));
				});
			}
			V(e, o);
		}), V(e, n);
	};
	U(s, (e) => {
		t.children ? e(c) : e(l, -1);
	}), V(e, o), A();
}
var xO, SO = t((() => {
	R(), z(), Y(), cv(), yO(), xO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"Circle",
		"data",
		"x",
		"y",
		"seriesKey",
		"r",
		"offsetX",
		"offsetY",
		"fill",
		"fillOpacity",
		"stroke",
		"strokeWidth",
		"opacity",
		"z",
		"children"
	]);
}));
// node_modules/layerchart/dist/components/Points/Points.svg.svelte
function CO(e, t) {
	let n = /* @__PURE__ */ K(t, wO);
	bO(e, q({ get Circle() {
		return fT;
	} }, () => n));
}
var wO, TO = t((() => {
	R(), z(), Y(), SO(), hT(), wO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Points/Points.canvas.svelte
function EO(e, t) {
	let n = /* @__PURE__ */ K(t, DO);
	bO(e, q({ get Circle() {
		return ET;
	} }, () => n));
}
var DO, OO = t((() => {
	R(), z(), Y(), SO(), OT(), DO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Points/Points.html.svelte
function kO(e, t) {
	let n = /* @__PURE__ */ K(t, AO);
	bO(e, q({ get Circle() {
		return UT;
	} }, () => n));
}
var AO, jO = t((() => {
	R(), z(), Y(), SO(), qT(), AO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), MO = /* @__PURE__ */ n({ default: () => NO });
function NO(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, PO);
	var i = B(), a = I(i), o = (e) => {
		CO(e, q(() => r));
	}, s = (e) => {
		EO(e, q(() => r));
	}, c = (e) => {
		kO(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
var PO, FO = t((() => {
	R(), z(), Y(), R1(), TO(), OO(), jO(), PO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), IO, LO = t((() => {
	Y(), C4(), gm(), r1(), g1(), gw(), Ty(), D1(), jD(), qw(), yE(), IO = class {
		#e = () => ({});
		ctx = x1();
		constructor(e) {
			this.#e = e, this.ctx.registerComponent({
				name: "Labels",
				kind: "composite-mark"
			});
		}
		#t = /* @__PURE__ */ M(() => DD(this.ctx, () => ({
			x: this.#e().x,
			y: this.#e().y
		})));
		get getDimensions() {
			return F(this.#t);
		}
		set getDimensions(e) {
			P(this.#t, e);
		}
		#n = /* @__PURE__ */ M(() => {
			let e = this.#e().seriesKey;
			return e ? this.ctx.series.series.find((t) => t.key === e) : void 0;
		});
		get series() {
			return F(this.#n);
		}
		set series(e) {
			P(this.#n, e);
		}
		#r = /* @__PURE__ */ M(() => this.#e().opacity ?? (this.series?.key == null || this.ctx.series.visibleSeries.length <= 1 || this.ctx.series.isHighlighted(this.series.key, !0) ? 1 : .1));
		get derivedOpacity() {
			return F(this.#r);
		}
		set derivedOpacity(e) {
			P(this.#r, e);
		}
		getTextProps(e, t, n) {
			let r = this.#e(), i = r.placement ?? "outside", a = r.offset ?? (i === "center" || i === "middle" ? 0 : 4), o = Q(this.ctx.yScale) ? e.xValue : e.yValue, s = e.edgeIndex == null ? o < 0 : e.edgeIndex === 0, c = typeof r.fill == "function" ? X_(r.fill)(e.data) : r.fill, l = nm(r.value ? X_(r.value)(e.data) : Q(this.ctx.yScale) ? e.xValue : e.yValue, r.format ?? (r.value ? void 0 : Q(this.ctx.yScale) ? this.ctx.xScale.tickFormat?.() : this.ctx.yScale.tickFormat?.())), u;
			if (Q(this.ctx.yScale)) {
				if (i === "center") {
					let t = this.getDimensions(e.data) ?? {
						x: e.x,
						y: e.y,
						width: 0,
						height: 0
					};
					u = {
						value: l,
						fill: c,
						x: t.x + t.width / 2,
						y: t.y + t.height / 2,
						textAnchor: "middle",
						verticalAnchor: "middle",
						capHeight: ".6rem"
					};
				} else u = s ? {
					value: l,
					fill: c,
					x: e.x + (i === "outside" ? -a : a),
					y: e.y,
					textAnchor: i === "middle" ? "middle" : i === "outside" ? "end" : "start",
					verticalAnchor: "middle",
					capHeight: ".6rem"
				} : {
					value: l,
					fill: c,
					x: e.x + (i === "outside" ? a : -a),
					y: e.y,
					textAnchor: i === "middle" ? "middle" : i === "outside" ? "start" : "end",
					verticalAnchor: "middle",
					capHeight: ".6rem"
				};
			} else if (i === "center") {
				let t = this.getDimensions(e.data) ?? {
					x: e.x,
					y: e.y,
					width: 0,
					height: 0
				};
				u = {
					value: l,
					fill: c,
					x: t.x + t.width / 2,
					y: t.y + t.height / 2,
					capHeight: ".6rem",
					textAnchor: "middle",
					verticalAnchor: "middle"
				};
			} else u = s ? {
				value: l,
				fill: c,
				x: e.x,
				y: e.y + (i === "outside" ? a : -a),
				capHeight: ".6rem",
				textAnchor: "middle",
				verticalAnchor: i === "middle" ? "middle" : i === "outside" ? "start" : "end"
			} : {
				value: l,
				fill: c,
				x: e.x,
				y: e.y + (i === "outside" ? -a : a),
				capHeight: ".6rem",
				textAnchor: "middle",
				verticalAnchor: i === "middle" ? "middle" : i === "outside" ? "end" : "start"
			};
			if (i === "smart" && t != null && n != null) {
				let r = (e) => Q(this.ctx.yScale) ? e.xValue : e.yValue, i = r(e), o = n > 0 ? r(t[n - 1]) : i, s = n < t.length - 1 ? r(t[n + 1]) : i, c = Math.abs(o - i) < a, l = Math.abs(i - s) < a, d = o <= i && i >= s || c && l, f = o >= i && i <= s || c && l, p = !d && !f && o < i, m = !d && !f && o >= i, h = (e.r ?? 0) + a;
				return {
					...u,
					x: e.x,
					y: e.y,
					dx: p ? c ? h : -h : m ? l ? -h : h : 0,
					dy: d ? -h : f ? h : 0,
					textAnchor: p ? c ? "start" : "end" : m ? l ? "end" : "start" : "middle",
					verticalAnchor: d ? "end" : f ? "start" : "middle"
				};
			}
			return u;
		}
		getVoronoiLabels(e) {
			let t = this.#e(), n = t.offset ?? 4, r = Hw(t.fontSize ?? 12), i = t.links != null && t.links !== !1, a = this.ctx.width * .2, o = [
				{
					textAnchor: "start",
					dx: n,
					dy: 0
				},
				{
					textAnchor: "middle",
					dx: 0,
					dy: n + r / 2
				},
				{
					textAnchor: "end",
					dx: -n,
					dy: 0
				},
				{
					textAnchor: "middle",
					dx: 0,
					dy: -(n + r / 2)
				}
			], s = S4.from(e, (e) => e.x, (e) => e.y).voronoi([
				0,
				0,
				this.ctx.width,
				this.ctx.height
			]), c = e.map((e, n) => {
				let c = s.cellPolygon(n), l = c ? K8(c) : [e.x, e.y], u = c ? Math.abs(G8(c)) : 0, d = t.value ? X_(t.value)(e.data) : Q(this.ctx.yScale) ? e.xValue : e.yValue, f = String(nm(d, t.format)), p = typeof t.fill == "function" ? X_(t.fill)(e.data) : t.fill;
				if (i) {
					let t = Math.hypot(l[0] - e.x, l[1] - e.y), i = c != null && t > 1e-6 && t <= a, o = {
						x: e.x,
						y: e.y,
						labelPlacement: "smart",
						labelX: i ? l[0] : e.x,
						labelY: i ? l[1] : e.y,
						fontSize: r,
						link: i
					}, s = _E(o);
					return {
						point: e,
						i: n,
						area: u,
						textProps: {
							value: f,
							fill: p,
							x: s.text.x,
							y: s.text.y,
							textAnchor: s.text.textAnchor,
							verticalAnchor: s.text.verticalAnchor
						},
						box: vE(f, o),
						link: i ? {
							x1: e.x,
							y1: e.y,
							x2: s.anchor.x,
							y2: s.anchor.y
						} : null
					};
				}
				let m = (Math.round(Math.atan2(l[1] - e.y, l[0] - e.x) / Math.PI * 2) + 4) % 4, h = o[m];
				return {
					point: e,
					i: n,
					area: u,
					textProps: {
						value: f,
						fill: p,
						x: e.x,
						y: e.y,
						dx: h.dx,
						dy: h.dy,
						textAnchor: h.textAnchor,
						verticalAnchor: "middle"
					},
					box: _y(f, e.x, e.y, {
						dx: h.dx,
						dy: h.dy,
						textAnchor: h.textAnchor,
						fontSize: r
					}),
					link: null
				};
			}), l = t.occlude != null && t.occlude !== !1, u = typeof t.occlude == "object" ? t.occlude.padding ?? 2 : 2, d = l ? new Set(hw(c, (e) => e.box, {
				priority: (e) => e.area,
				padding: u
			}).map((e) => e.i)) : null;
			return c.map((e) => ({
				textProps: e.textProps,
				link: e.link,
				visible: d == null || d.has(e.i)
			}));
		}
	};
}));
// node_modules/layerchart/dist/utils/shapeLabel.js
function RO(e, t = {}) {
	let { precision: n = 1, aspect: r = 1, centroidWeight: i = 0, minDistance: a, prefer: o } = t, s = t.fit === "rect", c = UO(e) ? e : [e], l = null;
	for (let e of c) {
		if (!e[0]?.length) continue;
		let t = r === 1 ? e : e.map((e) => e.map(([e, t]) => [e, t * r])), a = WO(t, n, VO(i, n), { rect: s });
		(!l || a.distance > l.result.distance) && (l = {
			original: e,
			polygon: t,
			result: a
		});
	}
	if (!l) return {
		x: NaN,
		y: NaN,
		distance: 0
	};
	let { result: u } = l;
	if (a != null && u.distance >= a) {
		let e = r === 1 && !s ? u : WO(l.original, n, VO(i, n)), t = {
			x: e.x,
			y: e.y * r
		}, c = WO(l.polygon, n, HO(a), {
			guesses: [u, t],
			anchor: t,
			rect: s
		});
		if (c.distance >= a && (u = c), o) {
			let t = zO(l, o, r, s, e, a, n);
			t && (u = t);
		}
	}
	return {
		x: u.x,
		y: u.y / r,
		distance: u.distance
	};
}
function zO(e, t, n, r, i, a, o) {
	let s = BO(e.polygon, t.x, t.y * n, r);
	return s < a - 2 * o || BO(e.original, t.x, t.y) < .75 * i.distance ? null : {
		x: t.x,
		y: t.y * n,
		distance: s
	};
}
function BO(e, t, n, r = !1) {
	return KO({
		x: t,
		y: n,
		h: 0,
		d: 0,
		fitness: 0,
		max: 0,
		edge: [
			0,
			0,
			0,
			0
		]
	}, GO(e, r), -1e400, !1);
}
function VO(e, t) {
	let n = (t) => e * t, r = (t, n) => e * Math.max(0, t - n);
	return {
		fitness: (e, t) => e - n(t),
		max: (e, t, n) => e + n - r(t, n),
		useless: (e, i, a) => Math.min(e + n(i), e + t - a + r(i, a))
	};
}
function HO(e) {
	return {
		fitness: (t, n) => -n - 10 * Math.max(0, e - t),
		max: (t, n, r) => -Math.max(0, n - r) - 10 * Math.max(0, e - t - r),
		useless: () => -1e400
	};
}
function UO(e) {
	return Array.isArray(e[0]?.[0]?.[0]);
}
function WO(e, t, n, { guesses: r = [], anchor: i, rect: a = !1 } = {}) {
	let o = 1e400, s = 1e400, c = -1e400, l = -1e400;
	for (let [t, n] of e[0]) t < o && (o = t), n < s && (s = n), t > c && (c = t), n > l && (l = n);
	let u = c - o, d = l - s, f = Math.max(t, Math.min(u, d));
	if (f === t) return {
		x: o + u / 2,
		y: s + d / 2,
		distance: 0
	};
	let p = GO(e, a), m = YO(e), h = i ?? m, g = (e, t, r, i = -1e400, a) => {
		let o = Math.hypot(e - h.x, t - h.y), s = r * Math.SQRT2, c = n.useless(i, o, s), l = {
			x: e,
			y: t,
			h: r,
			d: 0,
			fitness: 0,
			max: 0,
			edge: a?.edge ?? [
				0,
				0,
				0,
				0
			]
		};
		return l.d = KO(l, p, c, a != null), l.fitness = n.fitness(l.d, o), l.max = n.max(l.d, o, s), l;
	}, _ = g(m.x, m.y, 0);
	_.d < 0 && (_ = g(e[0][0][0], e[0][0][1], 0));
	let v = g(o + u / 2, s + d / 2, 0);
	v.fitness > _.fitness && (_ = v);
	for (let e of r) {
		let t = g(e.x, e.y, 0);
		t.fitness > _.fitness && (_ = t);
	}
	let y = new XO((e) => e.max), b = (e, n, r, i) => {
		let a = g(e, n, r, _.fitness, i);
		a.max > _.fitness + t && y.push(a), a.fitness > _.fitness && (_ = a);
	}, x = f / 2;
	for (let e = o; e < c; e += f) for (let t = s; t < l; t += f) b(e + x, t + x, x);
	for (; y.size;) {
		let e = y.pop();
		if (e.max - _.fitness <= t) break;
		let n = e.h / 2;
		b(e.x - n, e.y - n, n, e), b(e.x + n, e.y - n, n, e), b(e.x - n, e.y + n, n, e), b(e.x + n, e.y + n, n, e);
	}
	return {
		x: _.x,
		y: _.y,
		distance: Math.max(0, _.d)
	};
}
function GO(e, t = !1) {
	let n = new Float64Array(e.reduce((e, t) => e + t.length, 0) * 2), r = [], i = 0;
	for (let t of e) {
		for (let [e, r] of t) n[i++] = e, n[i++] = r;
		r.push(i);
	}
	let a = [], o = 0;
	for (let e of r) {
		for (let t = o; t < e; t += 64) {
			let r = Math.min(t + 64, e), i = t === o ? e - 2 : t - 2, s = n[i], c = n[i + 1], l = s, u = c;
			for (let e = t; e < r; e += 2) s = Math.min(s, n[e]), l = Math.max(l, n[e]), c = Math.min(c, n[e + 1]), u = Math.max(u, n[e + 1]);
			a.push(s, c, l, u);
		}
		o = e;
	}
	return {
		rect: t,
		coords: n,
		ringEnds: r,
		blocks: Float64Array.from(a)
	};
}
function KO(e, t, n, r) {
	let { x: i, y: a } = e, { rect: o, coords: s, ringEnds: c, blocks: l } = t, u = o ? JO : qO, d = n > 0 ? n * n : -1, f = !1, p = 1e400;
	if (r) {
		let [t, r, o, s] = e.edge;
		if (p = u(i, a, t, r, o, s), p <= d) return n;
	}
	let m = 0, h = 0;
	for (let t of c) {
		let r = s[t - 2], c = s[t - 1];
		for (let g = h; g < t; g += 64, m += 4) {
			let h = Math.min(g + 64, t), _ = l[m], v = l[m + 1], y = l[m + 2], b = l[m + 3], x = i < _ ? _ - i : i > y ? i - y : 0, S = a < v ? v - a : a > b ? a - b : 0, C = (o ? Math.max(x, S) ** 2 : x * x + S * S) >= p, w = a < v || a >= b || i > y;
			if (C && w) r = s[h - 2], c = s[h - 1];
			else for (let t = g; t < h; t += 2) {
				let o = s[t], l = s[t + 1];
				if (!w && l > a != c > a && i < (r - o) * (a - l) / (c - l) + o && (f = !f), !C) {
					let t = u(i, a, o, l, r, c);
					if (t < p && (p = t, e.edge = [
						o,
						l,
						r,
						c
					], p <= d)) return n;
				}
				r = o, c = l;
			}
		}
		h = t;
	}
	return p === 0 ? 0 : (f ? 1 : -1) * Math.sqrt(p);
}
function qO(e, t, n, r, i, a) {
	let o = n, s = r, c = i - n, l = a - r;
	if (c !== 0 || l !== 0) {
		let u = ((e - n) * c + (t - r) * l) / (c * c + l * l);
		u > 1 ? (o = i, s = a) : u > 0 && (o += c * u, s += l * u);
	}
	return (e - o) ** 2 + (t - s) ** 2;
}
function JO(e, t, n, r, i, a) {
	let o = n - e, s = r - t, c = i - n, l = a - r, u = (e) => Math.max(Math.abs(o + e * c), Math.abs(s + e * l)), d = Math.min(u(0), u(1));
	for (let e of [
		-o / c,
		-s / l,
		(s - o) / (c - l),
		-(o + s) / (c + l)
	]) e > 0 && e < 1 && (d = Math.min(d, u(e)));
	return d * d;
}
function YO(e) {
	let t = e[0], n = 0, r = 0, i = 0;
	for (let e = 0, a = t.length, o = a - 1; e < a; o = e++) {
		let [a, s] = t[e], [c, l] = t[o], u = a * l - c * s;
		r += (a + c) * u, i += (s + l) * u, n += u * 3;
	}
	return n === 0 ? {
		x: t[0][0],
		y: t[0][1]
	} : {
		x: r / n,
		y: i / n
	};
}
var XO, ZO = t((() => {
	XO = class {
		#e = [];
		#t;
		constructor(e) {
			this.#t = e;
		}
		get size() {
			return this.#e.length;
		}
		push(e) {
			let t = this.#e;
			t.push(e);
			let n = t.length - 1;
			for (; n > 0;) {
				let r = n - 1 >> 1;
				if (this.#t(t[r]) >= this.#t(e)) break;
				t[n] = t[r], n = r;
			}
			t[n] = e;
		}
		pop() {
			let e = this.#e, t = e[0], n = e.pop();
			if (e.length && n !== void 0) {
				let t = 0, r = e.length >> 1;
				for (; t < r;) {
					let r = 2 * t + 1, i = r + 1;
					if (i < e.length && this.#t(e[i]) > this.#t(e[r]) && (r = i), this.#t(e[r]) <= this.#t(n)) break;
					e[t] = e[r], t = r;
				}
				e[t] = n;
			}
			return t;
		}
	};
})), QO = /* @__PURE__ */ n({ getShapeLabels: () => $O });
function $O(e) {
	let { ctx: t, projection: n, markData: r, fontSize: i } = e, a = r(e.data);
	return (n && a.length && a.every(tk) ? a.map((e, t) => ({
		key: e.id ?? t,
		data: e,
		defaultValue: e.properties?.name ?? e.id ?? "",
		polygons: a9(n, e)
	})) : nk(e)).map(({ key: t, data: n, defaultValue: r, polygons: a }) => {
		let o = e.value ? X_(e.value)(n) : r, s = String(e.format ? nm(o, e.format) : o), c = typeof e.fill == "function" ? X_(e.fill)(n) : e.fill, { width: l, height: u } = _y(s, 0, 0, {
			fontSize: i,
			style: e.style
		}), d = ek(a), f = e.previous?.get(t), p = f?.value === s ? f : void 0, m = RO(a, {
			aspect: l / u || 1,
			minDistance: l / 2,
			centroidWeight: .01,
			prefer: p && {
				x: d.x0 + p.u * (d.x1 - d.x0),
				y: d.y0 + p.v * (d.y1 - d.y0)
			}
		}), h = l / 2 <= m.distance + 2;
		return h ? e.previous?.set(t, {
			u: (m.x - d.x0) / (d.x1 - d.x0 || 1),
			v: (m.y - d.y0) / (d.y1 - d.y0 || 1),
			value: s
		}) : (m = RO(a, { centroidWeight: .01 }), e.previous?.delete(t)), {
			data: n,
			x: m.x,
			y: m.y,
			value: s,
			fill: c,
			fits: h
		};
	});
}
function ek(e) {
	let t = e.flatMap((e) => e[0] ?? []), [n, r] = Nl(t, (e) => e[0]), [i, a] = Nl(t, (e) => e[1]);
	return {
		x0: n,
		y0: i,
		x1: r,
		y1: a
	};
}
function tk(e) {
	return e != null && ik.has(e.type);
}
function nk({ ctx: e, markData: t, data: n, seriesKey: r }) {
	if (e.series.isDefaultSeries && e.cGroups) {
		let { y0: r, y1: i } = e.areaAccessorsFor({ ownData: n != null });
		return [...zl(t(n), e.c)].map(([t, n]) => ({
			key: t,
			data: {
				key: t,
				label: String(t),
				color: e.cScale?.(t)
			},
			defaultValue: String(t),
			polygons: rk(e, n, r, i)
		}));
	}
	if (e.series.isDefaultSeries) {
		let { y0: r, y1: i } = e.areaAccessorsFor({ ownData: n != null });
		return [{
			key: "default",
			data: e.series.series[0] ?? { key: "default" },
			defaultValue: "",
			polygons: rk(e, t(n), r, i)
		}];
	}
	return (r ? e.series.series.filter((e) => e.key === r) : e.series.visibleSeries).map((r) => {
		let { y0: i, y1: a } = e.areaAccessorsFor({
			seriesKey: r.key,
			ownData: n != null
		});
		return {
			key: r.key,
			data: r,
			defaultValue: r.label ?? r.key,
			polygons: rk(e, t(n, r.data), i, a)
		};
	});
}
function rk(e, t, n, r) {
	let i = t.filter((t) => e.x(t) != null && r(t) != null), a = (t) => e.xScale(e.x(t)), o = i.map((t) => [a(t), e.yScale(r(t))]), s = i.map((t) => [a(t), e.yScale(n(t))]);
	return o.length > 1 ? [[[...o, ...s.reverse()]]] : [];
}
var ik, ak = t((() => {
	du(), gm(), r1(), l9(), ZO(), Ty(), ik = /* @__PURE__ */ new Set([
		"Feature",
		"Polygon",
		"MultiPolygon",
		"GeometryCollection"
	]);
}));
// node_modules/layerchart/dist/components/Labels/Labels.base.svelte
function ok(e, t) {
	k(t, !0);
	let n = J(t, "placement", 3, "outside"), r = J(t, "offset", 19, () => n() === "center" || n() === "middle" ? 0 : 4), i = J(t, "key", 3, (e, t) => t), a = /* @__PURE__ */ K(t, sk), o = /* @__PURE__ */ M(() => typeof t.links == "object" ? t.links : {}), s = O1(), c = i0(), l = /* @__PURE__ */ new Map();
	function u(e) {
		if (t.z != null || d.ctx.config.z != null) return d.ctx.heightOf(e.data, t.z)[1];
	}
	let d = new IO(() => ({
		data: t.data,
		value: t.value,
		x: t.x,
		y: t.y,
		seriesKey: t.seriesKey,
		placement: n(),
		layout: t.layout,
		occlude: t.occlude,
		links: t.links,
		offset: r(),
		format: t.format,
		fill: t.fill,
		opacity: t.opacity,
		fontSize: t.fontSize
	})), f = /* @__PURE__ */ M(() => t.fontSize == null ? void 0 : `--labels-font-size: ${Hw(t.fontSize)}px`), p = /* @__PURE__ */ M(() => {
		if (t.layout === "shape") return _w(), d.ctx.containerWidth, hy(d.ctx.containerRef, W("lc-text", "lc-labels-text", typeof t.class == "string" ? t.class : void 0), void 0, F(f));
	});
	var m = B();
	G(I(m), () => t.Group, (e, r) => {
		r(e, {
			class: "lc-labels-g",
			get opacity() {
				return d.derivedOpacity;
			},
			get style() {
				return F(f);
			},
			children: (e, r) => {
				var f = B(), m = I(f), h = (e) => {
					var n = B();
					us(I(n), () => Promise.resolve().then(() => (ak(), QO)), null, (e, n) => {
						var r = /* @__PURE__ */ M(() => {
							var { getShapeLabels: e } = F(n);
							return { getShapeLabels: e };
						}), o = /* @__PURE__ */ M(() => F(r).getShapeLabels);
						let u = /* @__PURE__ */ M(() => F(o)({
							ctx: d.ctx,
							projection: s.projection,
							markData: c,
							data: t.data,
							seriesKey: t.seriesKey,
							value: t.value,
							format: t.format,
							fill: t.fill,
							fontSize: Hw(t.fontSize ?? 12),
							style: F(p),
							previous: l
						}));
						var f = B();
						Fs(I(f), 19, () => F(u), (e, t) => i()(e.data, t), (e, n) => {
							var r = B(), i = I(r), o = (e) => {
								let r = /* @__PURE__ */ M(() => ({
									value: F(n).value,
									fill: F(n).fill,
									x: F(n).x,
									y: F(n).y,
									textAnchor: "middle",
									verticalAnchor: "middle"
								})), i = /* @__PURE__ */ M(() => sv(F(r), "lc-labels-text"));
								var o = B(), s = I(o), c = (e) => {
									let r = /* @__PURE__ */ M(() => ({
										x: F(n).x,
										y: F(n).y,
										r: 0,
										xValue: void 0,
										yValue: void 0,
										data: F(n).data
									}));
									var a = B();
									H(I(a), () => t.children, () => ({
										data: F(r),
										textProps: F(i)
									})), V(e, a);
								}, l = (e) => {
									var n = B(), o = I(n);
									{
										let e = /* @__PURE__ */ M(() => sv(F(r), "lc-labels-text", t.class ?? ""));
										G(o, () => t.Text, (t, n) => {
											n(t, q({ "data-layout": "shape" }, () => F(i), () => a, () => F(e)));
										});
									}
									V(e, n);
								};
								U(s, (e) => {
									t.children ? e(c) : e(l, -1);
								}), V(e, o);
							}, s = /* @__PURE__ */ M(() => Number.isFinite(F(n).x) && (F(n).fits || !t.occlude));
							U(i, (e) => {
								F(s) && e(o);
							}), V(e, r);
						}), V(e, f);
					}), V(e, n);
				}, g = (e) => {
					var r = B(), s = I(r);
					{
						let e = (e, r) => {
							let s = () => (r?.()).points;
							var c = B(), l = I(c), f = (e) => {
								let n = /* @__PURE__ */ M(() => d.getVoronoiLabels(s()));
								var r = B();
								Fs(I(r), 19, s, (e, t) => i()(e.data, t), (e, r, i) => {
									let s = /* @__PURE__ */ M(() => F(n)[F(i)]);
									var c = B(), l = I(c), d = (e) => {
										let n = /* @__PURE__ */ M(() => sv(F(s).textProps, "lc-labels-text"));
										var i = B(), c = I(i), l = (e) => {
											var i = B();
											H(I(i), () => t.children, () => ({
												data: F(r),
												textProps: F(n),
												link: F(s).link
											})), V(e, i);
										}, d = (e) => {
											var i = ck(), c = I(i), l = (e) => {
												var n = B(), r = I(n);
												{
													let e = /* @__PURE__ */ M(() => W("lc-labels-link", typeof F(o).class == "string" ? F(o).class : void 0));
													G(r, () => t.Link, (t, n) => {
														n(t, q({
															get x1() {
																return F(s).link.x1;
															},
															get y1() {
																return F(s).link.y1;
															},
															get x2() {
																return F(s).link.x2;
															},
															get y2() {
																return F(s).link.y2;
															},
															type: "straight"
														}, () => F(o), { get class() {
															return F(e);
														} }));
													});
												}
												V(e, n);
											};
											U(c, (e) => {
												F(s).link && t.Link && e(l);
											});
											var d = L(c, 2);
											{
												let e = /* @__PURE__ */ M(() => u(F(r))), i = /* @__PURE__ */ M(() => sv(F(s).textProps, "lc-labels-text", t.class ?? ""));
												G(d, () => t.Text, (t, r) => {
													r(t, q(() => F(n), () => a, { get z() {
														return F(e);
													} }, () => F(i)));
												});
											}
											V(e, i);
										};
										U(c, (e) => {
											t.children ? e(l) : e(d, -1);
										}), V(e, i);
									};
									U(l, (e) => {
										F(s).visible && e(d);
									}), V(e, c);
								}), V(e, r);
							}, p = (e) => {
								var r = B();
								Fs(I(r), 19, s, (e, t) => i()(e.data, t), (e, r, i) => {
									let o = /* @__PURE__ */ M(() => d.getTextProps(F(r), s(), F(i))), c = /* @__PURE__ */ M(() => sv(F(o), "lc-labels-text"));
									var l = B(), f = I(l), p = (e) => {
										var n = B();
										H(I(n), () => t.children, () => ({
											data: F(r),
											textProps: F(c)
										})), V(e, n);
									}, m = (e) => {
										var i = B(), s = I(i);
										{
											let e = /* @__PURE__ */ M(() => u(F(r))), i = /* @__PURE__ */ M(() => sv(F(o), "lc-labels-text", t.class ?? ""));
											G(s, () => t.Text, (t, r) => {
												r(t, q({ get "data-placement"() {
													return n();
												} }, () => F(c), () => a, { get z() {
													return F(e);
												} }, () => F(i)));
											});
										}
										V(e, i);
									};
									U(f, (e) => {
										t.children ? e(p) : e(m, -1);
									}), V(e, l);
								}), V(e, r);
							};
							U(l, (e) => {
								t.layout === "voronoi" ? e(f) : e(p, -1);
							}), V(e, c);
						};
						G(s, () => t.Points, (n, r) => {
							r(n, {
								get data() {
									return t.data;
								},
								get x() {
									return t.x;
								},
								get y() {
									return t.y;
								},
								get seriesKey() {
									return t.seriesKey;
								},
								children: e,
								$$slots: { default: !0 }
							});
						});
					}
					V(e, r);
				};
				U(m, (e) => {
					t.layout === "shape" ? e(h) : e(g, -1);
				}), V(e, f);
			},
			$$slots: { default: !0 }
		});
	}), V(e, m), A();
}
var sk, ck, lk = t((() => {
	R(), z(), Y(), bs(), c0(), N1(), cv(), bw(), Ty(), LO(), qw(), sk = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"Text",
		"Group",
		"Points",
		"Link",
		"data",
		"value",
		"x",
		"y",
		"seriesKey",
		"placement",
		"layout",
		"occlude",
		"links",
		"offset",
		"format",
		"key",
		"children",
		"class",
		"fill",
		"opacity",
		"z"
	]), ck = /* @__PURE__ */ To("<!> <!>", 1);
}));
// node_modules/layerchart/dist/components/Labels/Labels.svg.svelte
function uk(e, t) {
	let n = /* @__PURE__ */ K(t, dk);
	ok(e, q({
		get Text() {
			return Jw;
		},
		get Group() {
			return N0;
		},
		get Points() {
			return CO;
		},
		get Link() {
			return WE;
		}
	}, () => n));
}
var dk, fk = t((() => {
	R(), z(), Y(), lk(), rT(), I0(), TO(), KE(), dk = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Labels/Labels.canvas.svelte
function pk(e, t) {
	let n = /* @__PURE__ */ K(t, mk);
	ok(e, q({
		get Text() {
			return CT;
		},
		get Group() {
			return L0;
		},
		get Points() {
			return EO;
		},
		get Link() {
			return XE;
		}
	}, () => n));
}
var mk, hk = t((() => {
	R(), z(), Y(), lk(), TT(), z0(), OO(), QE(), mk = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Labels/Labels.html.svelte
function gk(e, t) {
	let n = /* @__PURE__ */ K(t, _k);
	ok(e, q({
		get Text() {
			return LT;
		},
		get Group() {
			return B0;
		},
		get Points() {
			return kO;
		}
	}, () => n));
}
var _k, vk = t((() => {
	R(), z(), Y(), lk(), HT(), U0(), jO(), _k = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), yk = /* @__PURE__ */ n({ default: () => bk });
function bk(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, xk);
	var i = B(), a = I(i), o = (e) => {
		uk(e, q(() => r));
	}, s = (e) => {
		pk(e, q(() => r));
	}, c = (e) => {
		gk(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
var xk, Sk = t((() => {
	R(), z(), Y(), R1(), fk(), hk(), vk(), xk = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/ColorRamp.svelte
function Ck(e, t) {
	k(t, !0);
	let n = J(t, "steps", 3, 10), r = J(t, "height", 3, "20px"), i = J(t, "width", 3, "100%"), a = J(t, "ref", 15), o = /* @__PURE__ */ K(t, wk), s = /* @__PURE__ */ N(void 0);
	dr(() => {
		a(F(s));
	});
	let c = /* @__PURE__ */ N("");
	lr(() => {
		let e = document.createElement("canvas");
		e.width = n(), e.height = 1;
		let r = e.getContext("2d");
		for (let e = 0; e < n(); ++e) t.interpolator && (r.fillStyle = t.interpolator(e / (n() - 1))), r.fillRect(e, 0, 1, 1);
		P(c, e.toDataURL(), !0);
	});
	var l = Tk();
	Ac(l, (e) => ({
		href: F(c),
		preserveAspectRatio: "none",
		height: r(),
		width: i(),
		...e
	}), [() => sv(o, "lc-color-ramp")]), nl(l, (e) => P(s, e), () => F(s)), V(e, l), A();
}
var wk, Tk, Ek = t((() => {
	R(), z(), cv(), Y(), wk = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"interpolator",
		"steps",
		"height",
		"width",
		"ref"
	]), Tk = /* @__PURE__ */ Do("<image></image>");
})), Dk = /* @__PURE__ */ n({ default: () => Ok });
function Ok(e, t) {
	k(t, !0);
	let n = J(t, "title", 3, ""), r = J(t, "width", 3, 320), i = J(t, "height", 3, 10), a = J(t, "ticks", 19, () => r() / 64), o = J(t, "tickFontSize", 3, 10), s = J(t, "tickLength", 3, 4), c = J(t, "orientation", 3, "horizontal"), l = J(t, "classes", 19, () => ({})), u = J(t, "ref", 15), d = /* @__PURE__ */ K(t, kk), f = /* @__PURE__ */ N(void 0);
	dr(() => {
		u(F(f));
	});
	let p = x1(), m = /* @__PURE__ */ M(() => {
		if (!p.series) return !1;
		let e = p.series.series ?? [];
		return !p.cGroups && e.length > 0 && !p.series.isDefaultSeries && e.some((e) => e.color);
	}), h = /* @__PURE__ */ M(() => F(m) ? null : t.scale ?? p.cScale), g = /* @__PURE__ */ M(() => {
		if (!F(m) || !p.series) return null;
		let e = p.series.series ?? [];
		return e.length === 0 ? null : e.filter((e) => e && e.key).map((e) => {
			let t = e.label ?? e.key;
			return typeof t != "string" && (t = String(e.key)), {
				key: e.key,
				label: t,
				color: e.color ?? "currentColor"
			};
		});
	}), _ = /* @__PURE__ */ M(() => {
		if (!F(h)) return {
			xScale: void 0,
			interpolator: void 0,
			swatches: void 0,
			tickLabelOffset: 0,
			tickLine: !0,
			tickLength: s(),
			tickFormat: t.tickFormat,
			tickValues: t.tickValues
		};
		if (F(h).interpolate) {
			let e = Math.min(F(h).domain().length, F(h).range().length), n = F(h).copy().rangeRound?.(tg(Yh(0, r()), e));
			return {
				xScale: n,
				interpolator: F(h).copy().domain(tg(Yh(0, 1), e)),
				tickFormat: t.tickFormat ?? n?.tickFormat?.(),
				tickLabelOffset: 0,
				tickLine: !0,
				tickValues: t.tickValues,
				tickLength: s(),
				swatches: void 0
			};
		}
		if (F(h).interpolator) {
			let e = Object.assign(F(h).copy().interpolator(Xh(0, r())), { range() {
				return [0, r()];
			} }), n = F(h).interpolator(), i = t.tickValues;
			if (!e.ticks && i === void 0) {
				let e = Math.round(a() + 1);
				i = tu(e).map((t) => Ql(F(h).domain(), t / (e - 1)));
			}
			let o = t.tickFormat ?? e.tickFormat?.();
			return {
				interpolator: n,
				tickValues: i,
				tickFormat: o,
				swatches: void 0,
				tickLabelOffset: 0,
				tickLine: !0,
				tickLength: s(),
				xScale: e
			};
		}
		if (F(h).invertExtent) {
			let e = F(h).thresholds ? F(h).thresholds() : F(h).quantiles ? F(h).quantiles() : F(h).domain(), n = Jg().domain([-1, F(h).range().length - 1]).rangeRound([0, r()]);
			return {
				xScale: n,
				swatches: F(h).range().map((e, t) => ({
					x: n(t - 1),
					y: 0,
					width: n(t) - n(t - 1),
					height: i(),
					fill: e
				})),
				tickValues: tu(e.length),
				tickFormat: (n) => {
					let r = e[n];
					return t.tickFormat ? nm(r, t.tickFormat) : r;
				},
				tickLabelOffset: 0,
				tickLine: !0,
				tickLength: s(),
				interpolator: void 0,
				thresholds: e
			};
		}
		{
			let e = Fg().domain(F(h).domain()).rangeRound([0, r()]), n = F(h).domain().map((t) => ({
				x: e(t),
				y: 0,
				width: Math.max(0, e.bandwidth() - 1),
				height: i(),
				fill: F(h)(t)
			})), a = F(h).domain(), o = e.bandwidth() / 2;
			return {
				xScale: e,
				tickFormat: t.tickFormat,
				tickLabelOffset: o,
				tickLine: !1,
				tickLength: 0,
				tickValues: a,
				swatches: n,
				interpolator: void 0
			};
		}
	}), v = /* @__PURE__ */ M(() => !!F(h) && !F(h).interpolate && !F(h).interpolator && !F(h).invertExtent), y = /* @__PURE__ */ M(() => t.variant ?? (F(g) || F(v) ? "swatches" : "ramp")), b = /* @__PURE__ */ M(() => t.selected ?? p.series?.selectedKeys?.current ?? []), x = /* @__PURE__ */ M(() => {
		if (F(y) !== "ramp" || !F(h)) return null;
		let e = t.value;
		if (e == null) {
			let t = p.tooltip?.data;
			if (t == null) return null;
			e = p.c?.(t);
		}
		if (e == null) return null;
		if (F(h).invertExtent) {
			let t = F(h).range().indexOf(F(h)(e));
			if (t < 0) return null;
			let n = F(_).xScale?.(t - 1), r = F(_).xScale?.(t);
			return typeof n != "number" || typeof r != "number" ? null : (n + r) / 2;
		}
		let n = F(_).xScale?.(e);
		return typeof n != "number" || !Number.isFinite(n) ? null : n + F(_).tickLabelOffset;
	});
	function S(e, t, n) {
		return {
			value: e,
			label: t,
			color: n,
			onclick: (t) => p.series?.selectedKeys?.toggle?.(e),
			onpointerenter: (t) => {
				p.series.highlightKey = e;
			},
			onpointerleave: (e) => {
				p.series.highlightKey = null;
			},
			selected: F(b).length === 0 || F(b).includes(e)
		};
	}
	let C = /* @__PURE__ */ M(() => {
		if (F(g)) return F(g).map((e) => S(e.key, e.label, e.color));
		if (F(h) && F(_).thresholds) {
			let e = F(h), n = F(_).thresholds, r = e.domain(), i = !!(e.thresholds || e.quantiles), a = (e) => t.tickFormat ? nm(e, b1(t.tickFormat)) : e, o = e.range();
			return o.map((e, t) => {
				let s = t > 0 ? n[t - 1] : i ? Jl(r) : void 0, c = t < o.length - 1 ? n[t] : i ? ql(r) : void 0, l = s == null ? `< ${a(c)}` : c == null ? `≥ ${a(s)}` : `${a(s)}–${a(c)}`;
				return S(String(t), l, e);
			});
		}
		return (F(_).tickValues ?? F(_).xScale?.ticks?.(a()) ?? []).map((e) => ({
			value: e,
			label: t.tickFormat ? nm(e, b1(t.tickFormat)) : e,
			color: F(h)?.(e) ?? "",
			onclick: (t) => p.series?.selectedKeys?.toggle?.(e),
			onpointerenter: (t) => {
				p.series.highlightKey = e;
			},
			onpointerleave: (e) => {
				p.series.highlightKey = null;
			},
			selected: F(b).length === 0 || F(b).includes(e)
		}));
	});
	var w = Lk();
	Ac(w, (e) => ({
		...d,
		"data-placement": t.placement,
		class: e
	}), [() => W("lc-legend-container", t.class, l().root)], void 0, void 0, "svelte-1odwfni");
	var T = na(w), ee = ra(T, !0), E = L(T, 2), D = (e) => {
		var n = B(), r = I(n);
		{
			let e = /* @__PURE__ */ M(() => ({
				values: F(_).tickValues ?? F(_).xScale?.ticks?.(a()) ?? [],
				scale: F(h),
				seriesItems: F(g)
			}));
			H(r, () => t.children, () => F(e));
		}
		V(e, n);
	}, O = (e) => {
		let n = /* @__PURE__ */ M(() => 6), c = /* @__PURE__ */ M(() => i() + s() + o()), u = /* @__PURE__ */ M(() => F(_).thresholds ? F(_).tickValues : void 0), d = /* @__PURE__ */ M(() => F(c));
		var f = Pk(), p = na(f), m = na(p), h = (e) => {
			Ck(e, {
				get width() {
					return r();
				},
				get height() {
					return i();
				},
				get interpolator() {
					return F(_).interpolator;
				},
				class: "lc-legend-color-ramp"
			});
		}, g = (e) => {
			var t = B();
			Fs(I(t), 17, () => F(_).swatches, ks, (e, t) => {
				var n = Ak();
				Ac(n, (e) => ({ ...e }), [() => sv(F(t), "lc-legend-ramp-swatch")], void 0, void 0, "svelte-1odwfni"), V(e, n);
			}), V(e, t);
		};
		U(m, (e) => {
			F(_).interpolator ? e(h) : F(_).swatches && e(g, 1);
		}), ve(p);
		var v = L(p);
		Fs(v, 21, () => t.tickValues ?? F(u) ?? F(_).xScale?.ticks?.(a()) ?? [], ks, (e, n) => {
			var r = Mk(), a = I(r);
			let d;
			var f = ra(a, !0), p = L(a), m = (e) => {
				var t = jk();
				Oc(t, "y1", 0), _r((e, n, r) => {
					Oc(t, "x1", e), Oc(t, "x2", n), Oc(t, "y2", i() + s()), mc(t, 0, r, "svelte-1odwfni");
				}, [
					() => F(_).xScale?.(F(n)),
					() => F(_).xScale?.(F(n)),
					() => xs(W("lc-legend-tick-line", l().tick))
				]), V(e, t);
			};
			U(p, (e) => {
				F(_).tickLine && e(m);
			}), _r((e, t, n) => {
				Oc(a, "x", e), Oc(a, "y", F(c)), mc(a, 0, t, "svelte-1odwfni"), d = _c(a, "", d, { "font-size": o() }), Lo(f, n);
			}, [
				() => F(_).xScale?.(F(n)) + F(_).tickLabelOffset,
				() => xs(W("lc-legend-tick-text", l().label)),
				() => F(u) && !t.tickValues && typeof F(_).tickFormat == "function" ? F(_).tickFormat(F(n)) : t.tickFormat ? nm(F(n), b1(t.tickFormat)) : F(n)
			]), V(e, r);
		}), ve(v);
		var y = L(v), b = (e) => {
			var t = Nk();
			_r((e) => {
				Oc(t, "d", `M${F(x) - 4},${i() + F(n) + 1} L${F(x) + 4},${i() + F(n) + 1} L${F(x) ?? ""},${i() ?? ""} Z`), mc(t, 0, e, "svelte-1odwfni");
			}, [() => xs(W("lc-legend-indicator"))]), V(e, t);
		};
		U(y, (e) => {
			F(x) != null && e(b);
		}), ve(f), _r((e) => {
			Oc(f, "width", r()), Oc(f, "height", F(d)), Oc(f, "viewBox", `0 0 ${r() ?? ""} ${F(d) ?? ""}`), mc(f, 0, e, "svelte-1odwfni");
		}, [() => xs(W("lc-legend-ramp-svg"))]), V(e, f);
	}, te = (e) => {
		var n = Ik();
		Fs(n, 21, () => F(C), ks, (e, n) => {
			var r = Fk();
			let i;
			var a = na(r);
			let o;
			var s = L(a, 2), c = ra(s, !0);
			ve(r), _r((e, t, l, u) => {
				mc(r, 1, e, "svelte-1odwfni"), i = _c(r, "", i, { opacity: t }), mc(a, 1, l, "svelte-1odwfni"), o = _c(a, "", o, { "background-color": F(n).color }), mc(s, 1, u, "svelte-1odwfni"), Lo(c, F(n).label);
			}, [
				() => xs(W("lc-legend-swatch-button", n1(l()?.item, F(n)))),
				() => F(b).length === 0 || F(b).includes(F(n).value) ? 1 : .3,
				() => xs(W("lc-legend-swatch", l().swatch)),
				() => xs(W("lc-legend-swatch-label", l().label))
			]), so("click", r, (e) => t.onclick?.(e, F(n)) ?? F(n).onclick?.(e)), oo("pointerenter", r, (e) => t.onpointerenter?.(e, F(n)) ?? F(n).onpointerenter?.(e)), oo("pointerleave", r, (e) => t.onpointerleave?.(e, F(n)) ?? F(n).onpointerleave?.(e)), V(e, r);
		}), ve(n), _r((e) => {
			mc(n, 1, e, "svelte-1odwfni"), Oc(n, "data-orientation", c());
		}, [() => xs(W("lc-legend-swatch-group", l().items))]), V(e, n);
	};
	U(E, (e) => {
		t.children ? e(D) : F(y) === "ramp" ? e(O, 1) : F(y) === "swatches" && e(te, 2);
	}), ve(w), nl(w, (e) => P(f, e), () => F(f)), _r((e) => {
		mc(T, 1, e, "svelte-1odwfni"), Lo(ee, n());
	}, [() => xs(W("lc-legend-title", l().title))]), V(e, w), A();
}
var kk, Ak, jk, Mk, Nk, Pk, Fk, Ik, Lk, Rk = t((() => {
	R(), z(), Y(), c_(), sg(), du(), gm(), Ek(), bs(), D1(), cv(), r1(), kk = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"scale",
		"title",
		"width",
		"height",
		"ticks",
		"tickFormat",
		"tickValues",
		"tickFontSize",
		"tickLength",
		"placement",
		"orientation",
		"onclick",
		"onpointerenter",
		"onpointerleave",
		"variant",
		"selected",
		"value",
		"classes",
		"ref",
		"class",
		"children"
	]), Ak = /* @__PURE__ */ Do("<rect></rect>"), jk = /* @__PURE__ */ Do("<line></line>"), Mk = /* @__PURE__ */ Do("<text text-anchor=\"middle\"> </text><!>", 1), Nk = /* @__PURE__ */ Do("<path></path>"), Pk = /* @__PURE__ */ Do("<svg><g class=\"lc-legend-ramp-g\"><!></g><g class=\"lc-legend-tick-group\"></g><!></svg>"), Fk = /* @__PURE__ */ To("<button type=\"button\"><div></div> <div> </div></button>"), Ik = /* @__PURE__ */ To("<div></div>"), Lk = /* @__PURE__ */ To("<div><div> </div> <!></div>"), co(["click"]);
})), zk = /* @__PURE__ */ n({ default: () => Bk });
function Bk(e, t) {
	k(t, !0);
	let n = {
		Root: MS,
		Header: uS,
		List: bS,
		Item: hS,
		Separator: wS
	}, r = J(t, "canHaveTotal", 3, !1), i = x1(), a = /* @__PURE__ */ M(() => i.tooltip.series.filter((e) => e.visible));
	function o(e) {
		if (i.facetBand) return i.facet.panels.find((t) => t.has(e))?.data ?? [e];
		let t = i.props.x1 == null ? i.props.y1 == null ? i.cKey(e) == null ? null : i.valueAxis === "y" ? i.x : i.y : i.y : i.x;
		if (!t) return [e];
		let n = t(e);
		return (i.facet.enabled ? i.facet.panels.find((t) => t.has(e))?.data ?? Z_(i.data) : Z_(i.data)).filter((e) => $_(t(e), n));
	}
	function s(e) {
		let t = o(e);
		if (t.length > 1 && i.series.isDefaultSeries) {
			let e = i.valueAxis === "y" ? i.y : i.x, n = i.facetBand ? i.valueAxis === "y" ? i.x : i.y : i.props.x1 == null ? i.props.y1 == null ? i.c : i.y1 : i.x1;
			return t.map((t, r) => ({
				key: [n(t), i.cKey(t) ?? r].join("\0"),
				seriesKey: i.cKey(t) ?? null,
				label: i.cKey(t) ?? n(t),
				value: e(t),
				color: i.cChannel ? i.cGet(t) : void 0
			}));
		}
		return (t.length === 1 && e === i.tooltip.data ? F(a) : F(a).map((e) => {
			let n = e.config, r = X_(n?.value ?? (n?.data ? i.props.y ?? i.props.x : n?.key)), a = t.find((e) => r(e) != null);
			return {
				...e,
				value: a == null ? void 0 : r(a)
			};
		})).filter((e) => e.value != null).map((e) => ({
			key: e.key,
			seriesKey: e.key,
			label: e.label,
			value: e.value,
			color: e.color
		}));
	}
	let c = /* @__PURE__ */ M(() => Xy(i.tooltip.mode)), l = /* @__PURE__ */ M(() => F(c) ? i.tooltip.series.find((e) => e.key === i.tooltip.data?.seriesKey) ?? i.tooltip.series[0] : null);
	function u(e) {
		if (e) return i.facetBand ? i.facet.tooltipLabel(e) : i.valueAxis === "y" ? i.x(e) : i.y(e);
	}
	function d(e) {
		if (e && !i.facetBand && i.facet.enabled) return i.facet.tooltipLabel(e);
	}
	function f(e) {
		let n = d(e);
		return n == null ? void 0 : `${n} · ${nm(u(e), t.tooltipProps?.header?.format)}`;
	}
	function p(e) {
		return e ? i.series.isHighlighted(e, !0) : void 0;
	}
	function m(e) {
		return i.cKey(e) ?? F(l)?.key ?? null;
	}
	var h = B(), g = I(h);
	{
		let e = (e, a) => {
			let o = () => (a?.()).data;
			var d = B(), h = I(d), g = (e) => {
				var r = Hk(), a = I(r), s = (e) => {
					var r = B(), i = I(r);
					{
						let e = /* @__PURE__ */ M(() => F(l).label ?? F(l).key);
						G(i, () => n.Header, (n, r) => {
							r(n, q({
								get value() {
									return F(e);
								},
								get color() {
									return F(l).color;
								}
							}, () => t.tooltipProps?.header));
						});
					}
					V(e, r);
				};
				U(a, (e) => {
					F(l) && F(l).key !== "default" && e(s);
				}), G(L(a, 2), () => n.List, (e, r) => {
					r(e, q(() => t.tooltipProps?.list, {
						children: (e, r) => {
							var a = Vk(), s = I(a);
							{
								let e = /* @__PURE__ */ M(() => typeof i.config.x == "string" ? i.config.x : "x"), r = /* @__PURE__ */ M(() => i.x(o())), a = /* @__PURE__ */ M(() => p(m(o())));
								G(s, () => n.Item, (n, s) => {
									s(n, q({
										get label() {
											return F(e);
										},
										get value() {
											return F(r);
										},
										get "data-highlighted"() {
											return F(a);
										},
										get format() {
											return nm;
										},
										onpointerenter: () => i.series.highlightKey = m(o()),
										onpointerleave: () => i.series.highlightKey = null
									}, () => t.tooltipProps?.item));
								});
							}
							var c = L(s, 2);
							{
								let e = /* @__PURE__ */ M(() => typeof i.config.y == "string" ? i.config.y : "y"), r = /* @__PURE__ */ M(() => i.y(o())), a = /* @__PURE__ */ M(() => p(m(o())));
								G(c, () => n.Item, (n, s) => {
									s(n, q({
										get label() {
											return F(e);
										},
										get value() {
											return F(r);
										},
										get "data-highlighted"() {
											return F(a);
										},
										get format() {
											return nm;
										},
										onpointerenter: () => i.series.highlightKey = m(o()),
										onpointerleave: () => i.series.highlightKey = null
									}, () => t.tooltipProps?.item));
								});
							}
							var l = L(c, 2), u = (e) => {
								var r = B(), a = I(r);
								{
									let e = /* @__PURE__ */ M(() => typeof i.config.r == "string" ? i.config.r : "r"), r = /* @__PURE__ */ M(() => i.r(o())), s = /* @__PURE__ */ M(() => p(m(o())));
									G(a, () => n.Item, (n, a) => {
										a(n, q({
											get label() {
												return F(e);
											},
											get value() {
												return F(r);
											},
											get "data-highlighted"() {
												return F(s);
											},
											get format() {
												return nm;
											},
											onpointerenter: () => i.series.highlightKey = m(o()),
											onpointerleave: () => i.series.highlightKey = null
										}, () => t.tooltipProps?.item));
									});
								}
								V(e, r);
							};
							U(l, (e) => {
								i.config.r && e(u);
							}), V(e, a);
						},
						$$slots: { default: !0 }
					}));
				}), V(e, r);
			}, _ = (e) => {
				let i = /* @__PURE__ */ M(() => f(o()));
				var a = Hk(), c = I(a), l = (e) => {
					var r = B();
					G(I(r), () => n.Header, (e, n) => {
						n(e, q(() => t.tooltipProps?.header, {
							get value() {
								return F(i);
							},
							format: void 0
						}));
					}), V(e, r);
				}, d = (e) => {
					var r = B(), i = I(r);
					{
						let e = /* @__PURE__ */ M(() => u(o()));
						G(i, () => n.Header, (n, r) => {
							r(n, q({
								get value() {
									return F(e);
								},
								get format() {
									return nm;
								}
							}, () => t.tooltipProps?.header));
						});
					}
					V(e, r);
				};
				U(c, (e) => {
					F(i) == null ? e(d, -1) : e(l);
				}), G(L(c, 2), () => n.List, (e, i) => {
					i(e, q(() => t.tooltipProps?.list, {
						children: (e, i) => {
							var a = Hk(), c = I(a);
							Fs(c, 19, () => s(o()), (e, t) => e.key ?? t, (e, r) => {
								var i = B(), a = I(i);
								{
									let e = /* @__PURE__ */ M(() => F(r).seriesKey ?? void 0);
									G(a, () => n.Item, (n, i) => {
										i(n, q({
											get seriesKey() {
												return F(e);
											},
											get label() {
												return F(r).label;
											},
											get value() {
												return F(r).value;
											},
											get color() {
												return F(r).color;
											},
											get format() {
												return nm;
											},
											valueAlign: "right"
										}, () => t.tooltipProps?.item));
									});
								}
								V(e, i);
							});
							var l = L(c, 2), u = (e) => {
								var r = Hk(), i = I(r);
								G(i, () => n.Separator, (e, n) => {
									n(e, q(() => t.tooltipProps?.separator, { children: void 0 }));
								});
								var a = L(i, 2);
								{
									let e = /* @__PURE__ */ M(() => nu(s(o()), (e) => e.value ?? 0));
									G(a, () => n.Item, (n, r) => {
										r(n, q({
											label: "total",
											get value() {
												return F(e);
											},
											format: "integer",
											valueAlign: "right"
										}, () => t.tooltipProps?.item));
									});
								}
								V(e, r);
							}, d = /* @__PURE__ */ M(() => r() && s(o()).length > 1 && !t.tooltipProps?.hideTotal);
							U(l, (e) => {
								F(d) && e(u);
							}), V(e, a);
						},
						$$slots: { default: !0 }
					}));
				}), V(e, a);
			};
			U(h, (e) => {
				F(c) ? e(g) : e(_, -1);
			}), V(e, d);
		};
		G(g, () => n.Root, (n, r) => {
			r(n, q({ get context() {
				return i;
			} }, () => t.tooltipProps?.root, {
				children: e,
				$$slots: { default: !0 }
			}));
		});
	}
	V(e, h), A();
}
var Vk, Hk, Uk = t((() => {
	R(), z(), Y(), du(), D1(), r1(), s2(), FS(), mS(), CS(), yS(), DS(), gm(), Vk = /* @__PURE__ */ To("<!> <!> <!>", 1), Hk = /* @__PURE__ */ To("<!> <!>", 1);
}));
R(), z(), Y(), D1(), r1();
var Wk = /* @__PURE__ */ To("<!> <!> <!> <!>", 1), Gk = /* @__PURE__ */ To("<!> <!>", 1), Kk = /* @__PURE__ */ To("<!> <!> <!>", 1), qk = /* @__PURE__ */ To("<!> <!> <!> <!> <!>", 1);
function Jk(e, t) {
	k(t, !0);
	let n = x1(), r = f2(), i = J(t, "props", 19, () => ({})), a = J(t, "grid", 3, !0), o = J(t, "axis", 3, !0), s = J(t, "rule", 3, !0), c = J(t, "points", 3, !1), l = J(t, "labels", 3, !1), u = J(t, "highlight", 3, !0), d = J(t, "annotations", 19, () => []), f = /* @__PURE__ */ M(() => ({ context: n })), p = /* @__PURE__ */ M(() => r.layer);
	var m = B(), h = I(m), g = (e) => {
		var n = B();
		H(I(n), () => t.children, () => F(f)), V(e, n);
	}, _ = (e) => {
		var m = qk(), h = I(m);
		H(h, () => t.belowContext ?? Ue, () => F(f));
		var g = L(h, 2);
		{
			let e = (e, r) => {
				let f = () => (r?.()).facet, p = /* @__PURE__ */ M(() => ({
					context: n,
					facet: f()
				}));
				var m = qk(), h = I(m);
				tE(h, {});
				var g = L(h, 2), _ = (e) => {
					var t = B();
					H(I(t), a, () => F(p)), V(e, t);
				}, v = (e) => {
					var r = B(), o = I(r);
					{
						let e = /* @__PURE__ */ M(() => n.valueAxis === "x" || n.radial), r = /* @__PURE__ */ M(() => n.valueAxis === "y" || n.radial), s = /* @__PURE__ */ M(() => t1(a()));
						G(o, () => t.Grid, (t, n) => {
							n(t, q({
								get x() {
									return F(e);
								},
								get y() {
									return F(r);
								}
							}, () => F(s), () => i().grid));
						});
					}
					V(e, r);
				};
				U(g, (e) => {
					typeof a() == "function" ? e(_) : a() && e(v, 1);
				});
				var y = L(g, 2);
				{
					let e = /* @__PURE__ */ M(() => !n.props.brush && n.transformState?.mode !== "domain");
					G(y, () => t.ChartClipPath, (n, r) => {
						r(n, {
							get disabled() {
								return F(e);
							},
							children: (e, n) => {
								var r = Wk(), i = I(r), a = (e) => {
									var t = B();
									us(I(t), () => Promise.resolve().then(() => (_O(), hO)), null, (e, t) => {
										var n = /* @__PURE__ */ M(() => {
											var { default: e } = F(t);
											return { ChartAnnotations: e };
										}), r = /* @__PURE__ */ M(() => F(n).ChartAnnotations), i = B();
										G(I(i), () => F(r), (e, t) => {
											t(e, {
												get annotations() {
													return d();
												},
												layer: "below"
											});
										}), V(e, i);
									}), V(e, t);
								};
								U(i, (e) => {
									d().length > 0 && e(a);
								});
								var o = L(i, 2);
								H(o, () => t.belowMarks ?? Ue, () => F(p));
								var s = L(o, 2);
								H(s, () => t.marks ?? Ue, () => F(p)), H(L(s, 2), () => t.aboveMarks ?? Ue, () => F(p)), V(e, r);
							},
							$$slots: { default: !0 }
						});
					});
				}
				var b = L(y, 2), x = (e) => {
					var r = Gk(), a = I(r);
					H(a, o, () => F(p));
					var c = L(a, 2), l = (e) => {
						var t = B();
						H(I(t), s, () => F(p)), V(e, t);
					}, u = (e) => {
						var r = B(), a = I(r);
						{
							let e = /* @__PURE__ */ M(() => n.valueAxis === "x" && 0), r = /* @__PURE__ */ M(() => n.valueAxis === "y" && 0), o = /* @__PURE__ */ M(() => t1(s()));
							G(a, () => t.Rule, (t, n) => {
								n(t, q({
									get x() {
										return F(e);
									},
									get y() {
										return F(r);
									}
								}, () => F(o), () => i().rule));
							});
						}
						V(e, r);
					};
					U(c, (e) => {
						typeof s() == "function" ? e(l) : s() && e(u, 1);
					}), V(e, r);
				}, S = (e) => {
					var r = Kk(), a = I(r), c = (e) => {
						var r = B(), a = I(r);
						{
							let e = /* @__PURE__ */ M(() => n.radial ? "radius" : "left"), r = /* @__PURE__ */ M(() => t1(o()));
							G(a, () => t.Axis, (t, n) => {
								n(t, q({ get placement() {
									return F(e);
								} }, () => F(r), () => i().yAxis));
							});
						}
						V(e, r);
					};
					U(a, (e) => {
						o() !== "x" && e(c);
					});
					var l = L(a, 2), u = (e) => {
						var r = B(), a = I(r);
						{
							let e = /* @__PURE__ */ M(() => n.radial ? "angle" : "bottom"), r = /* @__PURE__ */ M(() => t1(o()));
							G(a, () => t.Axis, (t, n) => {
								n(t, q({ get placement() {
									return F(e);
								} }, () => F(r), () => i().xAxis));
							});
						}
						V(e, r);
					};
					U(l, (e) => {
						o() !== "y" && e(u);
					});
					var d = L(l, 2), f = (e) => {
						var t = B();
						H(I(t), s, () => F(p)), V(e, t);
					}, m = (e) => {
						var r = B(), a = I(r);
						{
							let e = /* @__PURE__ */ M(() => n.valueAxis === "x" && 0), r = /* @__PURE__ */ M(() => n.valueAxis === "y" && 0), o = /* @__PURE__ */ M(() => t1(s()));
							G(a, () => t.Rule, (t, n) => {
								n(t, q({
									get x() {
										return F(e);
									},
									get y() {
										return F(r);
									}
								}, () => F(o), () => i().rule));
							});
						}
						V(e, r);
					};
					U(d, (e) => {
						typeof s() == "function" ? e(f) : s() && e(m, 1);
					}), V(e, r);
				};
				U(b, (e) => {
					typeof o() == "function" ? e(x) : o() && e(S, 1);
				});
				var C = L(b, 2);
				{
					let e = /* @__PURE__ */ M(() => !n.props.brush && n.transformState?.mode !== "domain");
					G(C, () => t.ChartClipPath, (r, a) => {
						a(r, {
							get disabled() {
								return F(e);
							},
							full: !0,
							children: (e, r) => {
								var a = Wk(), o = I(a), s = (e) => {
									var t = B();
									H(I(t), c, () => F(p)), V(e, t);
								}, f = (e) => {
									var t = B();
									us(I(t), () => Promise.resolve().then(() => (FO(), MO)), null, (e, t) => {
										var r = /* @__PURE__ */ M(() => {
											var { default: e } = F(t);
											return { Points: e };
										}), a = /* @__PURE__ */ M(() => F(r).Points), o = B();
										Fs(I(o), 19, () => n.series.visibleSeries, (e) => e.key, (e, t) => {
											var n = B(), r = I(n);
											{
												let e = /* @__PURE__ */ M(() => t1(c()));
												G(r, () => F(a), (n, r) => {
													r(n, q({
														get seriesKey() {
															return F(t).key;
														},
														stroke: "var(--color-surface-100, light-dark(white, black))"
													}, () => F(e), () => i().points));
												});
											}
											V(e, n);
										}), V(e, o);
									}), V(e, t);
								};
								U(o, (e) => {
									typeof c() == "function" ? e(s) : c() && e(f, 1);
								});
								var m = L(o, 2), h = (e) => {
									var t = B();
									H(I(t), l, () => F(p)), V(e, t);
								}, g = (e) => {
									var t = B();
									us(I(t), () => Promise.resolve().then(() => (Sk(), yk)), null, (e, t) => {
										var r = /* @__PURE__ */ M(() => {
											var { default: e } = F(t);
											return { Labels: e };
										}), a = /* @__PURE__ */ M(() => F(r).Labels);
										let o = /* @__PURE__ */ M(() => typeof l() == "object" ? l().seriesKey : void 0);
										var s = B();
										Fs(I(s), 19, () => n.series.visibleSeries.filter((e) => !F(o) || e.key === F(o)), (e) => e.key, (e, t) => {
											var n = B(), r = I(n);
											{
												let e = /* @__PURE__ */ M(() => t1(l()));
												G(r, () => F(a), (n, r) => {
													r(n, q({ get seriesKey() {
														return F(t).key;
													} }, () => F(e), () => i().labels));
												});
											}
											V(e, n);
										}), V(e, s);
									}), V(e, t);
								};
								U(m, (e) => {
									typeof l() == "function" ? e(h) : l() && e(g, 1);
								});
								var _ = L(m, 2), v = (e) => {
									var t = B();
									H(I(t), u, () => F(p)), V(e, t);
								}, y = (e) => {
									var n = B();
									G(I(n), () => t.Highlight, (e, t) => {
										t(e, q(() => typeof u() == "object" ? u() : {}, () => i().highlight));
									}), V(e, n);
								};
								U(_, (e) => {
									typeof u() == "function" ? e(v) : u() && e(y, 1);
								});
								var b = L(_, 2), x = (e) => {
									var t = B();
									us(I(t), () => Promise.resolve().then(() => (_O(), hO)), null, (e, t) => {
										var n = /* @__PURE__ */ M(() => {
											var { default: e } = F(t);
											return { ChartAnnotations: e };
										}), r = /* @__PURE__ */ M(() => F(n).ChartAnnotations), i = B();
										G(I(i), () => F(r), (e, t) => {
											t(e, {
												get annotations() {
													return d();
												},
												layer: "above"
											});
										}), V(e, i);
									}), V(e, t);
								};
								U(b, (e) => {
									d().length > 0 && e(x);
								}), V(e, a);
							},
							$$slots: { default: !0 }
						});
					});
				}
				V(e, m);
			}, f = /* @__PURE__ */ M(() => b1(F(p) === "canvas" ? i().canvas : i().svg));
			G(g, () => t.Layer, (t, i) => {
				i(t, q({
					get type() {
						return F(p);
					},
					get center() {
						return n.radial;
					}
				}, () => F(f), {
					get debug() {
						return r.debug;
					},
					children: e,
					$$slots: { default: !0 }
				}));
			});
		}
		var _ = L(g, 2);
		H(_, () => t.aboveContext ?? Ue, () => F(f));
		var v = L(_, 2), y = (e) => {
			var n = B();
			H(I(n), () => t.legend, () => F(f)), V(e, n);
		}, b = (e) => {
			var n = B();
			us(I(n), () => Promise.resolve().then(() => (Rk(), Dk)), null, (e, n) => {
				var r = /* @__PURE__ */ M(() => {
					var { default: e } = F(n);
					return { Legend: e };
				}), a = /* @__PURE__ */ M(() => F(r).Legend), o = B(), s = I(o);
				{
					let e = /* @__PURE__ */ M(() => t1(t.legend));
					G(s, () => F(a), (t, n) => {
						n(t, q({ placement: "bottom" }, () => F(e), () => i().legend));
					});
				}
				V(e, o);
			}), V(e, n);
		};
		U(v, (e) => {
			typeof t.legend == "function" ? e(y) : t.legend && e(b, 1);
		});
		var x = L(v, 2), S = (e) => {
			var n = B();
			H(I(n), () => t.tooltip, () => F(f)), V(e, n);
		}, C = (e) => {
			var t = B();
			us(I(t), () => Promise.resolve().then(() => (Uk(), zk)), null, (e, t) => {
				var n = /* @__PURE__ */ M(() => {
					var { default: e } = F(t);
					return { DefaultTooltip: e };
				}), r = /* @__PURE__ */ M(() => F(n).DefaultTooltip), a = B();
				G(I(a), () => F(r), (e, t) => {
					t(e, {
						get tooltipProps() {
							return i().tooltip;
						},
						canHaveTotal: !0
					});
				}), V(e, a);
			}), V(e, t);
		};
		U(x, (e) => {
			typeof t.tooltip == "function" ? e(S) : t.tooltipContext && e(C, 1);
		}), V(e, m);
	};
	U(h, (e) => {
		t.children ? e(g) : e(_, -1);
	}), V(e, m), A();
}
// node_modules/layerchart/dist/server/renderTree.js
function Yk(e, t) {
	if (t.kind === "group" && t.canvasRender) {
		e.save(), t.canvasRender.render(e);
		for (let n of Xk(t)) Yk(e, n);
		e.restore();
	} else if (t.canvasRender) e.save(), t.canvasRender.render(e), e.restore();
	else for (let n of Xk(t)) Yk(e, n);
}
function Xk(e) {
	let t = e.children;
	if (!e.paintByDepth) return t;
	let n = t, r = -1, i = t.map((e) => e.canvasRender?.depth?.());
	for (let e = 0; e <= t.length; e++) e < t.length && i[e] != null ? r === -1 && (r = e) : (r !== -1 && e - r > 1 && (n === t && (n = [...t]), t.slice(r, e).map((e, t) => ({
		child: e,
		depth: i[r + t]
	})).sort((e, t) => e.depth - t.depth).forEach(({ child: e }, t) => n[r + t] = e)), r = -1);
	return n;
}
R(), z(), Y(), es(), gm(), D1(), R1(), m0(), tv(), q7();
var Zk = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"ref",
	"canvasContext",
	"ssrCapture",
	"ssrCaptureCallback",
	"willReadFrequently",
	"debug",
	"zIndex",
	"pointerEvents",
	"fallback",
	"center",
	"ignoreTransform",
	"disableHitCanvas",
	"class",
	"children",
	"onclick",
	"ondblclick",
	"onpointerenter",
	"onpointermove",
	"onpointerleave",
	"onpointerdown",
	"ontouchmove"
]), Qk = /* @__PURE__ */ To("<canvas><!></canvas> <canvas></canvas> <!> ", 1);
function $k(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = J(t, "canvasContext", 15), i = J(t, "willReadFrequently", 3, !1), a = J(t, "debug", 3, !1), o = J(t, "zIndex", 3, 0), s = J(t, "pointerEvents", 3, !0), c = J(t, "center", 3, !1), l = J(t, "ignoreTransform", 3, !1), u = J(t, "disableHitCanvas", 3, !1), d = /* @__PURE__ */ K(t, Zk), f = /* @__PURE__ */ N(void 0), p = /* @__PURE__ */ N(void 0);
	dr(() => {
		n(F(f));
	}), dr(() => {
		r(F(p));
	});
	let m = x1(), h = /* @__PURE__ */ M(() => m.layerMatrix({
		ignoreTransform: l(),
		center: c()
	})), g = new lm("Canvas"), _ = m.registerComponent({
		name: "Canvas",
		kind: "group"
	}), v = !1, y, b = /* @__PURE__ */ N(void 0), x = /* @__PURE__ */ N(void 0), S = IS(), C = /* @__PURE__ */ N(!1), w = null, T = /* @__PURE__ */ new Map();
	function ee(e) {
		let { x: t, y: n } = Gp(e), r = LS(L7(F(x), t, n)), i = T.get(r);
		return g.debug({
			colorKey: r,
			node: i,
			nodeByColor: T
		}), i;
	}
	function E(e, t, n) {
		e?.canvasRender?.events?.[t]?.(n);
		let r = e?.parent;
		for (; r;) (r.kind === "group" ? r.canvasRender?.events?.[t] : void 0)?.(n), r = r.parent;
	}
	let D = (e) => {
		P(C, !0);
		let t = ee(e);
		t != w && (w && (E(w, "pointerleave", e), E(w, "pointerout", e)), E(t, "pointerenter", e), E(t, "pointerover", e)), E(t, "pointermove", e), w = t;
	}, O = (e) => {
		E(w, "pointerleave", e), E(w, "pointerout", e), w = null, P(C, !1);
	};
	if (typeof window < "u") {
		let { dark: e } = new SC();
		lr(() => {
			e.current, Di(() => oe.invalidate());
		}), lr(() => {
			let e = new MutationObserver(() => oe.invalidate());
			return e.observe(document.documentElement, {
				attributes: !0,
				attributeFilter: ["class", "data-theme"]
			}), () => e.disconnect();
		});
	}
	$o(() => (P(p, F(f)?.getContext("2d", { willReadFrequently: i() }), !0), P(x, F(b)?.getContext("2d", { willReadFrequently: !1 }), !0), () => {
		y && cancelAnimationFrame(y);
	}));
	function te() {
		if (F(p)) {
			if (I7(F(p), m.containerWidth, m.containerHeight), F(p).clearRect(0, 0, m.containerWidth, m.containerHeight), F(p).translate(m.padding.left ?? 0, m.padding.top ?? 0), F(h)) {
				let { a: e, b: t, c: n, d: r, e: i, f: a } = F(h);
				F(p).transform(e, t, n, r, i, a);
			}
			if (Yk(F(p), _), F(x)) {
				let e = !F(C) && m.transform.moving;
				u() || m.transform.dragging || e ? F(x).clearRect(0, 0, m.containerWidth, m.containerHeight) : (I7(F(x), m.containerWidth, m.containerHeight), F(x).clearRect(0, 0, m.containerWidth, m.containerHeight), F(x).setTransform(F(p).getTransform()), S = IS(), T.clear(), re(F(x), _));
			}
			v = !1;
		}
	}
	function ne(e) {
		return e.canvasRender?.events && Object.values(e.canvasRender.events).some((e) => e);
	}
	function re(e, t, n = !1) {
		if (t.kind === "group" && t.canvasRender) {
			let r = n || ne(t);
			e.save(), t.canvasRender.render(e);
			for (let n of Xk(t)) re(e, n, r);
			e.restore();
		} else if (t.canvasRender) {
			if (ne(t) || n) {
				let n = LS(S.next().value), r = { styles: {
					fill: n,
					stroke: n,
					_fillOpacity: .1
				} };
				e.save(), t.canvasRender.render(e, r), e.restore(), T.set(n, t);
			}
		} else for (let r of Xk(t)) re(e, r, n);
	}
	function ie() {
		function e(e) {
			return () => {};
		}
		function t() {
			v || typeof requestAnimationFrame < "u" && (v = !0, y = requestAnimationFrame(te));
		}
		function n() {
			return _;
		}
		return {
			register: e,
			invalidate: t,
			getRootNode: n
		};
	}
	function ae() {
		if (typeof window < "u" || !t.ssrCapture && !t.ssrCaptureCallback) return "";
		let e = {
			chartState: m,
			rootNode: _
		};
		return t.ssrCapture && Object.assign(t.ssrCapture, e), t.ssrCaptureCallback?.(e), "";
	}
	let oe = ie();
	dr(() => {
		m.height, m.width, m.containerHeight, m.containerWidth, m.transform.dragging, F(h), oe.invalidate();
	}), aC(oe), F1("canvas"), u0(() => l() ? null : m.isometricMatrix), lr(() => {
		!l() && !Z0(m.view) && Q0("canvas", m.view);
	});
	var se = Qk(), ce = I(se), le = (e) => {
		E(ee(e), "click", e), t.onclick?.(e);
	}, ue = (e) => {
		E(ee(e), "dblclick", e), t.ondblclick?.(e);
	}, de = (e) => {
		E(ee(e), "pointerdown", e), t.onpointerdown?.(e);
	}, fe = (e) => {
		t.onpointerenter?.(e), D(e);
	}, pe = (e) => {
		t.onpointermove?.(e), D(e);
	}, me = (e) => {
		t.onpointerleave?.(e), O(e);
	}, he = (e) => {
		w && e.preventDefault(), E(ee(e), "touchmove", e);
	};
	Ac(ce, () => ({
		class: ["lc-layout-canvas", t.class],
		onclick: le,
		ondblclick: ue,
		onpointerdown: de,
		onpointerenter: fe,
		onpointermove: pe,
		onpointerleave: me,
		ontouchmove: he,
		...d,
		[Nc]: { disablePointerEvents: s() === !1 },
		[Pc]: { "z-index": o() }
	}), void 0, void 0, void 0, "svelte-110ngnm");
	var ge = na(ce), _e = (e) => {
		var n = B(), r = I(n), i = (e) => {
			var n = B();
			H(I(n), () => t.fallback), V(e, n);
		}, a = (e) => {
			var n = Oo();
			_r(() => Lo(n, t.fallback)), V(e, n);
		};
		U(r, (e) => {
			typeof t.fallback == "function" ? e(i) : e(a, -1);
		}), V(e, n);
	};
	U(ge, (e) => {
		t.fallback && e(_e);
	}), ve(ce), nl(ce, (e) => P(f, e), () => F(f));
	var ye = L(ce, 2);
	let be;
	nl(ye, (e) => P(b, e), () => F(b));
	var xe = L(ye, 2);
	J0(xe, {
		children: (e, n) => {
			let r = () => (n?.()).facet;
			var i = B();
			H(I(i), () => t.children ?? Ue, () => ({
				ref: F(f),
				canvasContext: F(p),
				facet: r()
			})), V(e, i);
		},
		$$slots: { default: !0 }
	});
	var Se = L(xe);
	_r((e) => {
		be = mc(ye, 1, "lc-hit-canvas svelte-110ngnm", null, be, { debug: a() }), Lo(Se, ` ${e ?? ""}`);
	}, [() => ae()]), V(e, se), A();
}
R(), z(), Y(), D1(), R1(), m0(), tv(), k0();
var eA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"ref",
	"zIndex",
	"pointerEvents",
	"role",
	"aria-label",
	"aria-labelledby",
	"aria-describedby",
	"center",
	"ignoreTransform",
	"clip",
	"class",
	"children"
]), tA = /* @__PURE__ */ To("<div><!></div>");
function nA(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = J(t, "zIndex", 3, 0), i = J(t, "pointerEvents", 3, !0), a = J(t, "center", 3, !1), o = J(t, "ignoreTransform", 3, !1), s = /* @__PURE__ */ K(t, eA), c = /* @__PURE__ */ N(void 0);
	dr(() => {
		n(F(c));
	});
	let l = /* @__PURE__ */ M(() => t.role || (t["aria-label"] || t["aria-labelledby"] || t["aria-describedby"] ? "figure" : void 0)), u = x1(), d = /* @__PURE__ */ M(() => u.layerMatrix({
		ignoreTransform: o(),
		center: a()
	})), f = /* @__PURE__ */ M(() => F(d) ? C0(F(d)) : void 0);
	F1("html"), u0(() => o() ? null : u.isometricMatrix), lr(() => {
		!o() && !Z0(u.view) && Q0("html", u.view);
	});
	let p = /* @__PURE__ */ M(() => t.clip ?? (u.props.transform?.mode ?? "none") !== "none"), m = /* @__PURE__ */ M(() => {
		if (!F(p)) return;
		let e = F(d) ? x0(F(d)) : {
			a: 1,
			b: 0,
			c: 0,
			d: 1,
			e: 0,
			f: 0
		};
		if (!e) return;
		let t = -u.padding.left, n = -u.padding.top, r = t + u.containerWidth, i = n + u.containerHeight;
		return `polygon(${[
			{
				x: t,
				y: n
			},
			{
				x: r,
				y: n
			},
			{
				x: r,
				y: i
			},
			{
				x: t,
				y: i
			}
		].map((t) => b0(e, t)).map(({ x: e, y: t }) => `${e}px ${t}px`).join(", ")})`;
	});
	var h = tA();
	Ac(h, () => ({
		class: ["lc-layout-html", t.class],
		role: F(l),
		"aria-label": t["aria-label"],
		"aria-labelledby": t["aria-labelledby"],
		"aria-describedby": t["aria-describedby"],
		...s,
		[Nc]: { disablePointerEvents: i() === !1 },
		[Pc]: {
			transform: F(f),
			"transform-origin": "top left",
			"clip-path": F(m),
			"z-index": r(),
			top: `${u.padding.top ?? ""}px`,
			bottom: `${u.padding.bottom ?? ""}px`,
			left: `${u.padding.left ?? ""}px`,
			right: `${u.padding.right ?? ""}px`
		}
	}), void 0, void 0, void 0, "svelte-1pwiuy1"), J0(na(h), {
		children: (e, n) => {
			let r = () => (n?.()).facet;
			var i = B();
			H(I(i), () => t.children ?? Ue, () => ({
				ref: F(c),
				facet: r()
			})), V(e, i);
		},
		$$slots: { default: !0 }
	}), ve(h), nl(h, (e) => P(c, e), () => F(c)), V(e, h), A();
}
R(), z(), Y(), D1(), cv(), m0();
var rA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"Rect",
	"ref",
	"full"
]), iA = /* @__PURE__ */ To("<!> <!>", 1);
function aA(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = J(t, "full", 3, !1), i = /* @__PURE__ */ K(t, rA), a = /* @__PURE__ */ N(void 0);
	dr(() => {
		n(F(a));
	});
	let o = x1(), s = l0(), c = /* @__PURE__ */ M(() => !s() || o.props.z == null || o.zDepth <= 0 ? [] : o.isometric.backWalls({
		width: o.width,
		height: o.height
	}, s()).map(({ from: e, to: t }) => ({
		x: Math.min(e.x, t.x),
		y: Math.min(e.y, t.y),
		width: Math.abs(t.x - e.x),
		height: Math.abs(t.y - e.y)
	}))), l = /* @__PURE__ */ M(() => sv(i, "lc-frame lc-frame-wall"));
	var u = iA(), d = I(u);
	Fs(d, 17, () => F(c), ks, (e, n) => {
		var r = B();
		G(I(r), () => t.Rect, (e, t) => {
			t(e, q(() => F(n), {
				get z() {
					return o.zDepth;
				},
				shade: !1
			}, () => F(l)));
		}), V(e, r);
	});
	var f = L(d, 2);
	{
		let e = /* @__PURE__ */ M(() => r() && o.padding?.left ? -o.padding.left : 0), n = /* @__PURE__ */ M(() => r() && o.padding?.top ? -o.padding.top : 0), s = /* @__PURE__ */ M(() => o.width + (r() ? (o.padding?.left ?? 0) + (o.padding?.right ?? 0) : 0)), c = /* @__PURE__ */ M(() => o.height + (r() ? (o.padding?.top ?? 0) + (o.padding?.bottom ?? 0) : 0)), l = /* @__PURE__ */ M(() => sv(i, "lc-frame"));
		G(f, () => t.Rect, (t, r) => {
			r(t, q({
				get x() {
					return F(e);
				},
				get y() {
					return F(n);
				},
				get width() {
					return F(s);
				},
				get height() {
					return F(c);
				}
			}, () => F(l), {
				get ref() {
					return F(a);
				},
				set ref(e) {
					P(a, e, !0);
				}
			}));
		});
	}
	V(e, u), A();
}
R(), z(), Y(), BD();
var oA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function sA(e, t) {
	let n = /* @__PURE__ */ K(t, oA);
	aA(e, q({ get Rect() {
		return ID;
	} }, () => n));
}
R(), z(), Y(), XD();
var cA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function lA(e, t) {
	let n = /* @__PURE__ */ K(t, cA);
	aA(e, q({ get Rect() {
		return JD;
	} }, () => n));
}
R(), z(), Y(), cO();
var uA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function dA(e, t) {
	let n = /* @__PURE__ */ K(t, uA);
	aA(e, q({ get Rect() {
		return iO;
	} }, () => n));
}
R(), z(), Y(), R1();
var fA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function pA(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, fA);
	var i = B(), a = I(i), o = (e) => {
		sA(e, q(() => r));
	}, s = (e) => {
		lA(e, q(() => r));
	}, c = (e) => {
		dA(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
R(), z(), Y();
var mA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"type",
	"children"
]), hA = /* @__PURE__ */ To("<!> <!>", 1);
function gA(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, mA), r = f2(), i = /* @__PURE__ */ M(() => t.type ?? r.layer);
	var a = B(), o = I(a), s = (e) => {
		$k(e, q(() => n, {
			children: (e, n = Ue) => {
				var i = hA(), a = I(i), o = (e) => {
					var t = hA(), n = I(t);
					pA(n, { class: "lc-debug-frame" }), pA(L(n, 2), {
						class: "lc-debug-frame",
						full: !0
					}), V(e, t);
				};
				U(a, (e) => {
					r.debug && e(o);
				}), H(L(a, 2), () => t.children ?? Ue, n), V(e, i);
			},
			$$slots: { default: !0 }
		}));
	}, c = (e) => {
		av(e, q(() => n, {
			children: (e, n = Ue) => {
				var i = hA(), a = I(i), o = (e) => {
					var t = hA(), n = I(t);
					pA(n, { class: "lc-debug-frame" }), pA(L(n, 2), {
						class: "lc-debug-frame",
						full: !0
					}), V(e, t);
				};
				U(a, (e) => {
					r.debug && e(o);
				}), H(L(a, 2), () => t.children ?? Ue, n), V(e, i);
			},
			$$slots: { default: !0 }
		}));
	}, l = (e) => {
		nA(e, q(() => n, {
			children: (e, n = Ue) => {
				var i = hA(), a = I(i), o = (e) => {
					var t = hA(), n = I(t);
					pA(n, { class: "lc-debug-frame" }), pA(L(n, 2), {
						class: "lc-debug-frame",
						full: !0
					}), V(e, t);
				};
				U(a, (e) => {
					r.debug && e(o);
				}), H(L(a, 2), () => t.children ?? Ue, n), V(e, i);
			},
			$$slots: { default: !0 }
		}));
	};
	U(o, (e) => {
		F(i) === "canvas" ? e(s) : F(i) === "svg" ? e(c, 1) : F(i) === "html" && e(l, 2);
	}), V(e, a), A();
}
Y(), t0(), Y_(), g1(), D1();
var _A = class {
	#e = () => ({});
	#t = /* @__PURE__ */ M(() => this.#e());
	ctx = x1();
	constructor(e) {
		this.#e = e, this.ctx.registerComponent({
			name: "Grid",
			kind: "composite-mark"
		});
	}
	#n = /* @__PURE__ */ M(() => F(this.#t).yTicks ?? (Q(this.ctx.yScale) ? void 0 : 4));
	get yTicks() {
		return F(this.#n);
	}
	set yTicks(e) {
		P(this.#n, e);
	}
	#r = /* @__PURE__ */ M(() => W_(F(this.#t).motion));
	get tweenConfig() {
		return F(this.#r);
	}
	set tweenConfig(e) {
		P(this.#r, e);
	}
	#i = /* @__PURE__ */ M(() => F(this.#t).transitionIn ?? this.tweenConfig?.options ? Q1 : () => ({}));
	get defaultTransitionIn() {
		return F(this.#i);
	}
	set defaultTransitionIn(e) {
		P(this.#i, e);
	}
	defaultTransitionInParams = { easing: N_ };
	#a = /* @__PURE__ */ M(() => Sw(this.ctx.xScale, F(this.#t).xTicks));
	get xTickVals() {
		return F(this.#a);
	}
	set xTickVals(e) {
		P(this.#a, e);
	}
	#o = /* @__PURE__ */ M(() => Sw(this.ctx.yScale, this.yTicks));
	get yTickVals() {
		return F(this.#o);
	}
	set yTickVals(e) {
		P(this.#o, e);
	}
	#s = /* @__PURE__ */ M(() => Sw(this.ctx.zScale, F(this.#t).zTicks ?? 4));
	get zTickVals() {
		return F(this.#s);
	}
	set zTickVals(e) {
		P(this.#s, e);
	}
	#c = /* @__PURE__ */ M(() => {
		let e = F(this.#t).bandAlign ?? "center";
		return Q(this.ctx.xScale) ? e === "between" ? -(this.ctx.xScale.padding() * this.ctx.xScale.step()) / 2 : this.ctx.xScale.step() / 2 - this.ctx.xScale.padding() * this.ctx.xScale.step() / 2 : 0;
	});
	get xBandOffset() {
		return F(this.#c);
	}
	set xBandOffset(e) {
		P(this.#c, e);
	}
	#l = /* @__PURE__ */ M(() => {
		let e = F(this.#t).bandAlign ?? "center";
		return Q(this.ctx.yScale) ? e === "between" ? -(this.ctx.yScale.padding() * this.ctx.yScale.step()) / 2 : this.ctx.yScale.step() / 2 - this.ctx.yScale.padding() * this.ctx.yScale.step() / 2 : 0;
	});
	get yBandOffset() {
		return F(this.#l);
	}
	set yBandOffset(e) {
		P(this.#l, e);
	}
};
// node_modules/layerchart/dist/components/Spline/Spline.shared.svelte.js
function vA(e, t) {
	if (e.length < 2) return [];
	let n = [], r = t(e[0], 0, e), i = 0;
	for (let a = 1; a < e.length; a++) {
		let o = t(e[a], a, e);
		o.key !== r.key && (n.push({
			key: r.key,
			style: r.style,
			data: e.slice(i, a + 1)
		}), i = a, r = o);
	}
	return e.length - i >= 2 && n.push({
		key: r.key,
		style: r.style,
		data: e.slice(i)
	}), n;
}
var yA, bA = t((() => {
	Y(), es(), O5(), s8(), du(), m7(), r1(), g1(), Y_(), X1(), D1(), m0(), k0(), c0(), N1(), yA = class {
		#e = () => ({});
		#t = /* @__PURE__ */ M(() => this.#e());
		ctx = x1();
		#n = l0();
		#r = /* @__PURE__ */ M(() => this.ctx.radial || !this.#n() || F(this.#t).z == null && this.ctx.props.z == null ? null : this.ctx.isometricLift);
		get lift() {
			return F(this.#r);
		}
		set lift(e) {
			P(this.#r, e);
		}
		height(e) {
			return this.ctx.heightOf(e, F(this.#t).z)[1];
		}
		markData = i0();
		geo = O1();
		#i;
		#a = null;
		constructor(e) {
			this.#e = e;
			let t = e();
			this.ctx.registerComponent({
				name: "Spline",
				kind: "mark",
				markInfo: () => {
					let e = F(this.#t);
					return {
						data: e.data,
						x: e.x,
						y: e.y,
						seriesKey: e.seriesKey,
						color: typeof e.stroke == "string" ? e.stroke : void 0
					};
				}
			});
			let n = W_(F(this.#t).motion);
			if (this.#i = z_(this.#D(), () => this.d, n ? {
				type: "tween",
				interpolate: d7,
				...n.options
			} : void 0, { instant: T0(() => this.lift) }), this.#a = U_(t.motion, d7), this.#a) {
				let e = this.#a, t = /* @__PURE__ */ new Set(), n = T0(() => this.lift);
				lr(() => {
					let r = F(this.#b);
					if (!r) return;
					let i = n(), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
					for (let n of r) {
						if (n.key === void 0) continue;
						a.add(n.key), n.lineKey !== void 0 && o.add(n.lineKey);
						let r = n.lineKey !== void 0 && t.has(n.lineKey);
						Di(() => e.update(n.key, n.d, () => r ? this.#O(n.data) : this.#D(n.data), i));
					}
					t = o, Di(() => e.cleanup(a));
				});
			}
		}
		#o(e, t, n) {
			let r = n(e);
			return Array.isArray(r) && (r = ql(r)), t.domain().length ? t(r) : r;
		}
		#s = /* @__PURE__ */ M(() => this.ctx.series.series.find((e) => e.key === F(this.#t).seriesKey));
		get series() {
			return F(this.#s);
		}
		set series(e) {
			P(this.#s, e);
		}
		#c = /* @__PURE__ */ M(() => this.ctx.series.valueAccessor(F(this.#t).seriesKey));
		get seriesAccessor() {
			return F(this.#c);
		}
		set seriesAccessor(e) {
			P(this.#c, e);
		}
		#l = /* @__PURE__ */ M(() => X_(F(this.#t).x ?? (this.ctx.valueAxis === "x" ? this.seriesAccessor : void 0) ?? this.ctx.x));
		get xAccessor() {
			return F(this.#l);
		}
		set xAccessor(e) {
			P(this.#l, e);
		}
		#u = /* @__PURE__ */ M(() => this.ctx.stackAccessorsFor({
			seriesKey: F(this.#t).seriesKey,
			ownData: F(this.#t).data != null
		}));
		get stackAccessors() {
			return F(this.#u);
		}
		set stackAccessors(e) {
			P(this.#u, e);
		}
		#d = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			if (e.y) return X_(e.y);
			if (this.ctx.valueAxis === "y") {
				if (this.stackAccessors) return this.stackAccessors.y1;
				if (this.seriesAccessor) return X_(this.seriesAccessor);
			}
			return X_(this.ctx.y);
		});
		get yAccessor() {
			return F(this.#d);
		}
		set yAccessor(e) {
			P(this.#d, e);
		}
		#f = /* @__PURE__ */ M(() => this.markData(F(this.#t).data, this.series?.data));
		get resolvedData() {
			return F(this.#f);
		}
		set resolvedData(e) {
			P(this.#f, e);
		}
		#p = /* @__PURE__ */ M(() => {
			let e = F(this.#t), t = e.g ?? this.ctx.props.g;
			if (t != null) return X_(t);
			let n = this.resolvedData?.[0], r = K1(e.stroke, n) ?? K1(e.fill, n);
			return r == null ? e.data != null || this.series?.data != null ? null : n != null && this.ctx.cKey(n) != null ? this.ctx.cKey : null : X_(r);
		});
		get gAccessor() {
			return F(this.#p);
		}
		set gAccessor(e) {
			P(this.#p, e);
		}
		#m = /* @__PURE__ */ M(() => this.gAccessor ? Array.from(zl(this.resolvedData, this.gAccessor).values()).filter((e) => this.#E(e[0])) : [this.resolvedData]);
		get lines() {
			return F(this.#m);
		}
		set lines(e) {
			P(this.#m, e);
		}
		#h = /* @__PURE__ */ M(() => Q(this.ctx.xScale) ? this.ctx.xScale.bandwidth() / 2 : 0);
		get xOffset() {
			return F(this.#h);
		}
		set xOffset(e) {
			P(this.#h, e);
		}
		#g = /* @__PURE__ */ M(() => Q(this.ctx.yScale) ? this.ctx.yScale.bandwidth() / 2 : 0);
		get yOffset() {
			return F(this.#g);
		}
		set yOffset(e) {
			P(this.#g, e);
		}
		#_(e) {
			let t = F(this.#t), n = this.ctx.radial ? Tx().angle((e) => this.#o(e, this.ctx.xScale, this.xAccessor) + 0).radius((e) => this.#o(e, this.ctx.yScale, this.yAccessor) + this.yOffset) : xx().x((e) => this.#o(e, this.ctx.xScale, this.xAccessor) + this.xOffset).y((e) => this.#o(e, this.ctx.yScale, this.yAccessor) + this.yOffset), r = this.lift;
			return r && !this.ctx.radial && n.x((e) => this.#o(e, this.ctx.xScale, this.xAccessor) + this.xOffset + r.x * this.height(e)).y((e) => this.#o(e, this.ctx.yScale, this.yAccessor) + this.yOffset + r.y * this.height(e)), n.defined(t.defined ?? ((e) => this.xAccessor(e) != null && this.yAccessor(e) != null)), t.curve && n.curve(t.curve), n(e) ?? "";
		}
		#v = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			return typeof e.stroke == "function" || typeof e.fill == "function" || typeof e.opacity == "function" || typeof e.class == "function";
		});
		get hasAnyStyleFn() {
			return F(this.#v);
		}
		set hasAnyStyleFn(e) {
			P(this.#v, e);
		}
		#y = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			if ((this.hasAnyStyleFn || this.gAccessor) && !this.geo.projection) return "";
			let t = this.resolvedData;
			if (this.geo.projection) {
				let n = {
					type: "LineString",
					coordinates: t.filter((n) => e.defined ? e.defined(n, 0, t) : this.xAccessor(n) != null && this.yAccessor(n) != null).map((e) => [this.xAccessor(e), this.yAccessor(e)])
				};
				return X3(this.geo.projection)(n) ?? "";
			}
			return this.#_(t);
		});
		get d() {
			return F(this.#y);
		}
		set d(e) {
			P(this.#y, e);
		}
		#b = /* @__PURE__ */ M(() => {
			if (!this.hasAnyStyleFn && !this.gAccessor) return null;
			let e = F(this.#t);
			if (this.geo.projection) return null;
			let t = [];
			for (let n of this.lines) {
				let r = this.#C(n);
				if (this.hasAnyStyleFn) {
					let i = vA(n, (t, n, r) => {
						let i = q1(e.stroke, t, this.ctx.cScale, n, r), a = q1(e.fill, t, this.ctx.cScale, n, r), o = Y1(e.opacity, t, n, r), s = Y1(e.class, t, n, r);
						return {
							key: `${i}\0${a}\0${o}\0${s}`,
							style: {
								stroke: i,
								fill: a,
								opacity: o,
								class: s
							}
						};
					}), a = this.#S(n[0]) ?? this.series?.color, o = this.gAccessor ? this.gAccessor(n[0]) : "", s = /* @__PURE__ */ new Map();
					i.forEach((e, n) => {
						let c = s.get(e.key) ?? 0;
						s.set(e.key, c + 1), t.push({
							...e.style,
							stroke: e.style.stroke ?? a,
							opacity: e.style.opacity ?? r,
							d: this.#_(e.data),
							data: e.data,
							key: `${o}\0${e.key}\0${c}`,
							lineKey: o,
							lineStart: n === 0,
							lineEnd: n === i.length - 1
						});
					});
				} else t.push({
					stroke: q1(e.stroke, n[0], this.ctx.cScale) ?? this.#S(n[0]) ?? this.series?.color,
					fill: q1(e.fill, n[0], this.ctx.cScale),
					opacity: Y1(e.opacity, n[0]) ?? r,
					class: Y1(e.class, n[0]),
					d: this.#_(n),
					data: n,
					key: this.gAccessor ? this.gAccessor(n[0]) : void 0,
					lineStart: !0,
					lineEnd: !0
				});
			}
			return t;
		});
		#x = /* @__PURE__ */ M(() => {
			let e = F(this.#b), t = this.#a;
			return !e || !t ? e : e.map((e) => e.key === void 0 ? e : {
				...e,
				d: t.get(e.key) ?? e.d
			});
		});
		get segments() {
			return F(this.#x);
		}
		set segments(e) {
			P(this.#x, e);
		}
		#S(e) {
			return e != null && this.ctx.cKey(e) != null ? this.ctx.cGet(e) : void 0;
		}
		#C(e) {
			let t = this.#w(e[0]);
			if (t != null) return this.ctx.series.isHighlighted(t, !0) ? 1 : .1;
		}
		#w(e) {
			let t = this.ctx.cKey(e);
			if (t != null) return t;
			if (!this.gAccessor || e == null) return null;
			let n = this.gAccessor(e);
			return this.#T(n) ? n : null;
		}
		#T(e) {
			return e != null && this.ctx.series.series.some((t) => t.key === e);
		}
		#E(e) {
			if (e == null || !this.gAccessor) return !0;
			let t = this.gAccessor(e);
			return !this.#T(t) || this.ctx.series.visibleSeries.some((e) => e.key === t);
		}
		#D(e) {
			let t = F(this.#t);
			if (!W_(t.motion)) return "";
			if (this.ctx.config.x) {
				let n = e ?? this.resolvedData, r = Math.min(this.ctx.yScale(0) ?? this.ctx.yRange[0], this.ctx.yRange[0]), i = this.ctx.radial ? Tx().angle((e) => this.#o(e, this.ctx.xScale, this.xAccessor) + 0).radius(() => r) : xx().x((e) => this.#o(e, this.ctx.xScale, this.xAccessor) + this.xOffset).y(() => r);
				return i.defined(t.defined ?? ((e) => this.xAccessor(e) != null && this.yAccessor(e) != null)), t.curve && i.curve(t.curve), i(n) ?? "";
			}
			return "";
		}
		#O(e) {
			let t = F(this.#t);
			if (!W_(t.motion) || e[0] == null) return "";
			let n = this.#o(e[0], this.ctx.xScale, this.xAccessor), r = this.#o(e[0], this.ctx.yScale, this.yAccessor);
			if (!Number.isFinite(n) || !Number.isFinite(r)) return "";
			let i = this.ctx.radial ? Tx().angle(() => n).radius(() => r + this.yOffset) : xx().x(() => n + this.xOffset).y(() => r + this.yOffset);
			return i.defined(t.defined ?? ((e) => this.xAccessor(e) != null && this.yAccessor(e) != null)), t.curve && i.curve(t.curve), i(e) ?? "";
		}
		#k = /* @__PURE__ */ M(() => q1(F(this.#t).stroke, this.lines[0]?.[0], this.ctx.cScale) ?? this.#S(this.lines[0]?.[0]) ?? this.series?.color);
		get resolvedStroke() {
			return F(this.#k);
		}
		set resolvedStroke(e) {
			P(this.#k, e);
		}
		#A = /* @__PURE__ */ M(() => q1(F(this.#t).fill, this.lines[0]?.[0], this.ctx.cScale));
		get resolvedFill() {
			return F(this.#A);
		}
		set resolvedFill(e) {
			P(this.#A, e);
		}
		#j = /* @__PURE__ */ M(() => Y1(F(this.#t).class, this.lines[0]?.[0]));
		get resolvedClass() {
			return F(this.#j);
		}
		set resolvedClass(e) {
			P(this.#j, e);
		}
		#M = /* @__PURE__ */ M(() => W_(F(this.#t).motion) != null);
		get isTweened() {
			return F(this.#M);
		}
		set isTweened(e) {
			P(this.#M, e);
		}
		get tweenedPath() {
			return this.#i.current;
		}
		#N = /* @__PURE__ */ M(() => this.series?.key == null || this.ctx.series.visibleSeries.length <= 1 || this.ctx.series.isHighlighted(this.series.key, !0) ? 1 : .1);
		get seriesOpacity() {
			return F(this.#N);
		}
		set seriesOpacity(e) {
			P(this.#N, e);
		}
	};
}));
// node_modules/layerchart/dist/components/Spline/Spline.base.svelte
function xA(e, t) {
	k(t, !0);
	let n = /* @__PURE__ */ K(t, SA), r = new yA(() => ({
		data: t.data,
		x: t.x,
		y: t.y,
		z: t.z,
		g: t.g,
		seriesKey: t.seriesKey,
		defined: t.defined,
		curve: t.curve,
		stroke: t.stroke,
		fill: t.fill,
		opacity: t.opacity,
		class: t.class,
		motion: t.motion
	}));
	var i = B(), a = I(i), o = (e) => {
		var i = B();
		Fs(I(i), 17, () => r.segments, ks, (e, i) => {
			var a = B(), o = I(a);
			{
				let e = /* @__PURE__ */ M(() => F(i).opacity ?? (r.seriesOpacity === 1 ? void 0 : r.seriesOpacity)), a = /* @__PURE__ */ M(() => t.markerMid ?? t.marker), s = /* @__PURE__ */ M(() => F(i).lineStart ? t.markerStart ?? t.marker : t.markerMid ?? t.marker), c = /* @__PURE__ */ M(() => F(i).lineEnd ? t.markerEnd ?? t.marker : void 0), l = /* @__PURE__ */ M(() => F(i).lineStart ? t.startContent : void 0), u = /* @__PURE__ */ M(() => F(i).lineEnd ? t.endContent : void 0);
				G(o, () => t.Path, (t, o) => {
					o(t, q({
						get pathData() {
							return F(i).d;
						},
						get stroke() {
							return F(i).stroke;
						},
						get fill() {
							return F(i).fill;
						},
						get opacity() {
							return F(e);
						},
						get class() {
							return F(i).class;
						},
						get markerMid() {
							return F(a);
						},
						get markerStart() {
							return F(s);
						},
						get markerEnd() {
							return F(c);
						},
						get startContent() {
							return F(l);
						},
						get endContent() {
							return F(u);
						}
					}, () => r.series?.props, () => n));
				});
			}
			V(e, a);
		}), V(e, i);
	}, s = (e) => {
		var i = B(), a = I(i);
		{
			let e = /* @__PURE__ */ M(() => r.isTweened ? r.tweenedPath : r.d), i = /* @__PURE__ */ M(() => (typeof t.opacity == "number" ? t.opacity : void 0) ?? (r.seriesOpacity === 1 ? void 0 : r.seriesOpacity));
			G(a, () => t.Path, (a, o) => {
				o(a, q({
					get pathData() {
						return F(e);
					},
					get stroke() {
						return r.resolvedStroke;
					},
					get fill() {
						return r.resolvedFill;
					},
					get opacity() {
						return F(i);
					},
					get class() {
						return r.resolvedClass;
					},
					get marker() {
						return t.marker;
					},
					get markerStart() {
						return t.markerStart;
					},
					get markerMid() {
						return t.markerMid;
					},
					get markerEnd() {
						return t.markerEnd;
					},
					get startContent() {
						return t.startContent;
					},
					get endContent() {
						return t.endContent;
					}
				}, () => r.series?.props, () => n));
			});
		}
		V(e, i);
	};
	U(a, (e) => {
		r.segments ? e(o) : e(s, -1);
	}), V(e, i), A();
}
var SA, CA = t((() => {
	R(), z(), Y(), bA(), SA = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"Path",
		"data",
		"x",
		"y",
		"z",
		"g",
		"seriesKey",
		"defined",
		"curve",
		"stroke",
		"fill",
		"opacity",
		"class",
		"motion",
		"marker",
		"markerStart",
		"markerMid",
		"markerEnd",
		"startContent",
		"endContent"
	]);
}));
// node_modules/layerchart/dist/components/Spline/Spline.svg.svelte
function wA(e, t) {
	let n = /* @__PURE__ */ K(t, TA);
	xA(e, q({ get Path() {
		return y7;
	} }, () => n));
}
var TA, EA = t((() => {
	R(), z(), Y(), CA(), S7(), TA = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Spline/Spline.canvas.svelte
function DA(e, t) {
	let n = /* @__PURE__ */ K(t, OA);
	xA(e, q({ get Path() {
		return X7;
	} }, () => n));
}
var OA, kA = t((() => {
	R(), z(), Y(), CA(), Q7(), OA = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), AA = /* @__PURE__ */ n({ default: () => jA });
function jA(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, MA);
	var i = B(), a = I(i), o = (e) => {
		wA(e, q(() => r));
	}, s = (e) => {
		DA(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" && e(s, 1);
	}), V(e, i), A();
}
var MA, NA = t((() => {
	R(), z(), Y(), R1(), EA(), kA(), MA = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
R(), z(), Y(), O5(), bs(), g1(), cv();
var PA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"Group",
	"Line",
	"Circle",
	"Rule",
	"x",
	"y",
	"z",
	"xTicks",
	"yTicks",
	"zTicks",
	"bandAlign",
	"radialY",
	"stroke",
	"motion",
	"transitionIn",
	"transitionInParams",
	"classes",
	"class",
	"ref"
]), FA = /* @__PURE__ */ To("<!> <!>", 1), IA = /* @__PURE__ */ To("<!> <!> <!>", 1);
function LA(e, t) {
	k(t, !0);
	let n = J(t, "x", 3, !1), r = J(t, "y", 3, !1), i = J(t, "z", 3, !1), a = J(t, "bandAlign", 3, "center"), o = J(t, "radialY", 3, "circle"), s = J(t, "classes", 19, () => ({})), c = J(t, "ref", 15), l = /* @__PURE__ */ K(t, PA), u = new _A(() => ({
		x: n(),
		y: r(),
		z: i(),
		xTicks: t.xTicks,
		yTicks: t.yTicks,
		zTicks: t.zTicks,
		bandAlign: a(),
		radialY: o(),
		stroke: t.stroke,
		motion: t.motion,
		transitionIn: t.transitionIn,
		transitionInParams: t.transitionInParams,
		classes: s()
	})), d = /* @__PURE__ */ N(void 0);
	dr(() => {
		c(F(d));
	});
	let f = /* @__PURE__ */ M(() => t.transitionIn ?? u.defaultTransitionIn), p = /* @__PURE__ */ M(() => t.transitionInParams ?? u.defaultTransitionInParams);
	var m = B(), h = I(m);
	{
		let e = /* @__PURE__ */ M(() => W("lc-grid", s().root, t.class));
		G(h, () => t.Group, (c, m) => {
			m(c, q({ get class() {
				return F(e);
			} }, () => l, {
				get ref() {
					return F(d);
				},
				set ref(e) {
					P(d, e, !0);
				},
				children: (e, c) => {
					var l = IA(), d = I(l), m = (e) => {
						let r = /* @__PURE__ */ M(() => sv(n(), "lc-grid-x-line"));
						var i = B();
						G(I(i), () => t.Group, (e, n) => {
							n(e, {
								get transitionIn() {
									return F(f);
								},
								get transitionInParams() {
									return F(p);
								},
								class: "lc-grid-x",
								children: (e, n) => {
									var i = FA(), o = I(i);
									Fs(o, 16, () => u.xTickVals, (e) => e, (e, n) => {
										var i = B(), a = I(i), o = (e) => {
											let i = /* @__PURE__ */ M(() => {
												let [e, t] = Ex(u.ctx.xScale(n), u.ctx.yRange[0]);
												return {
													x1: e,
													y1: t
												};
											}), a = /* @__PURE__ */ M(() => {
												let [e, t] = Ex(u.ctx.xScale(n), u.ctx.yRange[1]);
												return {
													x2: e,
													y2: t
												};
											});
											var o = B(), c = I(o);
											{
												let e = /* @__PURE__ */ M(() => W("lc-grid-x-radial-line", s().line, F(r)?.class));
												G(c, () => t.Line, (n, o) => {
													o(n, q({
														get x1() {
															return F(i).x1;
														},
														get y1() {
															return F(i).y1;
														},
														get x2() {
															return F(a).x2;
														},
														get y2() {
															return F(a).y2;
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return u.tweenConfig;
														}
													}, () => F(r), { get class() {
														return F(e);
													} }));
												});
											}
											V(e, o);
										}, c = (e) => {
											var i = B(), a = I(i);
											{
												let e = /* @__PURE__ */ M(() => W("lc-grid-x-rule", s().line, F(r)?.class));
												G(a, () => t.Rule, (i, a) => {
													a(i, q({
														get x() {
															return n;
														},
														get xOffset() {
															return u.xBandOffset;
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return t.motion;
														}
													}, () => F(r), { get class() {
														return F(e);
													} }));
												});
											}
											V(e, i);
										};
										U(a, (e) => {
											u.ctx.radial ? e(o) : e(c, -1);
										}), V(e, i);
									});
									var c = L(o, 2), l = (e) => {
										var n = B(), i = I(n);
										{
											let e = /* @__PURE__ */ M(() => u.ctx.xScale.step() + u.xBandOffset), n = /* @__PURE__ */ M(() => W("lc-grid-x-end-rule", s().line, F(r)?.class));
											G(i, () => t.Rule, (i, a) => {
												a(i, q({
													get x() {
														return u.xTickVals[u.xTickVals.length - 1];
													},
													get xOffset() {
														return F(e);
													},
													get stroke() {
														return t.stroke;
													},
													get motion() {
														return t.motion;
													}
												}, () => F(r), { get class() {
													return F(n);
												} }));
											});
										}
										V(e, n);
									}, d = /* @__PURE__ */ M(() => Q(u.ctx.xScale) && a() === "between" && !u.ctx.radial && u.xTickVals.length);
									U(c, (e) => {
										F(d) && e(l);
									}), V(e, i);
								},
								$$slots: { default: !0 }
							});
						}), V(e, i);
					};
					U(d, (e) => {
						n() && e(m);
					});
					var h = L(d, 2), g = (e) => {
						let n = /* @__PURE__ */ M(() => sv(r(), "lc-grid-y-line"));
						var i = B();
						G(I(i), () => t.Group, (e, r) => {
							r(e, {
								get transitionIn() {
									return F(f);
								},
								get transitionInParams() {
									return F(p);
								},
								class: "lc-grid-y",
								children: (e, r) => {
									var i = FA(), c = I(i);
									Fs(c, 16, () => u.yTickVals, (e) => e, (e, r) => {
										var i = B(), a = I(i), c = (e) => {
											var i = B(), a = I(i), c = (e) => {
												var i = B(), a = I(i);
												{
													let e = /* @__PURE__ */ M(() => u.ctx.yScale(r) + u.yBandOffset), i = /* @__PURE__ */ M(() => W("lc-grid-y-radial-circle", s().line, F(n)?.class));
													G(a, () => t.Circle, (r, a) => {
														a(r, q({
															get r() {
																return F(e);
															},
															get stroke() {
																return t.stroke;
															},
															get motion() {
																return t.motion;
															}
														}, () => F(n), { get class() {
															return F(i);
														} }));
													});
												}
												V(e, i);
											}, l = (e) => {
												var i = B();
												us(I(i), () => Promise.resolve().then(() => (NA(), AA)), null, (e, i) => {
													var a = /* @__PURE__ */ M(() => {
														var { default: e } = F(i);
														return { Spline: e };
													}), o = /* @__PURE__ */ M(() => F(a).Spline), c = B(), l = I(c);
													{
														let e = /* @__PURE__ */ M(() => u.xTickVals.map((e) => ({
															x: e,
															y: r
														}))), i = /* @__PURE__ */ M(() => W("lc-grid-y-radial-line", s().line, F(n)?.class));
														G(l, () => F(o), (r, a) => {
															a(r, q({
																get data() {
																	return F(e);
																},
																x: "x",
																y: "y",
																get stroke() {
																	return t.stroke;
																},
																get motion() {
																	return u.tweenConfig;
																},
																get curve() {
																	return qx;
																}
															}, () => F(n), { get class() {
																return F(i);
															} }));
														});
													}
													V(e, c);
												}), V(e, i);
											};
											U(a, (e) => {
												o() === "circle" ? e(c) : e(l, -1);
											}), V(e, i);
										}, l = (e) => {
											var i = B(), a = I(i);
											{
												let e = /* @__PURE__ */ M(() => u.ctx.yScale(r) + u.yBandOffset), i = /* @__PURE__ */ M(() => u.ctx.yScale(r) + u.yBandOffset), o = /* @__PURE__ */ M(() => W("lc-grid-y-rule", s().line, F(n)?.class));
												G(a, () => t.Line, (r, a) => {
													a(r, q({
														get x1() {
															return u.ctx.xRange[0];
														},
														get y1() {
															return F(e);
														},
														get x2() {
															return u.ctx.xRange[1];
														},
														get y2() {
															return F(i);
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return t.motion;
														}
													}, () => F(n), { get class() {
														return F(o);
													} }));
												});
											}
											V(e, i);
										};
										U(a, (e) => {
											u.ctx.radial ? e(c) : e(l, -1);
										}), V(e, i);
									});
									var l = L(c, 2), d = (e) => {
										var r = B(), i = I(r), a = (e) => {
											var r = B(), i = I(r);
											{
												let e = /* @__PURE__ */ M(() => u.ctx.yScale(u.yTickVals[u.yTickVals.length - 1]) + u.ctx.yScale.step() + u.yBandOffset), r = /* @__PURE__ */ M(() => W("lc-grid-y-radial-circle", s().line, F(n)?.class));
												G(i, () => t.Circle, (i, a) => {
													a(i, q({
														get r() {
															return F(e);
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return t.motion;
														}
													}, () => F(n), { get class() {
														return F(r);
													} }));
												});
											}
											V(e, r);
										}, o = (e) => {
											let r = /* @__PURE__ */ M(() => u.ctx.yScale(u.yTickVals[u.yTickVals.length - 1]) + u.ctx.yScale.step() + u.yBandOffset);
											var i = B(), a = I(i);
											{
												let e = /* @__PURE__ */ M(() => W("lc-grid-y-end-rule", s().line, F(n)?.class));
												G(a, () => t.Line, (i, a) => {
													a(i, q({
														get x1() {
															return u.ctx.xRange[0];
														},
														get y1() {
															return F(r);
														},
														get x2() {
															return u.ctx.xRange[1];
														},
														get y2() {
															return F(r);
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return t.motion;
														}
													}, () => F(n), { get class() {
														return F(e);
													} }));
												});
											}
											V(e, i);
										};
										U(i, (e) => {
											u.ctx.radial ? e(a) : e(o, -1);
										}), V(e, r);
									}, f = /* @__PURE__ */ M(() => Q(u.ctx.yScale) && a() === "between" && u.yTickVals.length);
									U(l, (e) => {
										F(f) && e(d);
									}), V(e, i);
								},
								$$slots: { default: !0 }
							});
						}), V(e, i);
					};
					U(h, (e) => {
						r() && e(g);
					});
					var _ = L(h, 2), v = (e) => {
						let a = /* @__PURE__ */ M(() => u.ctx.isometric.GridWalls);
						var o = B();
						G(I(o), () => F(a), (e, a) => {
							a(e, {
								get Group() {
									return t.Group;
								},
								get Line() {
									return t.Line;
								},
								get grid() {
									return u;
								},
								get x() {
									return n();
								},
								get y() {
									return r();
								},
								get z() {
									return i();
								},
								get stroke() {
									return t.stroke;
								},
								get lineClass() {
									return s().line;
								},
								get transitionIn() {
									return F(f);
								},
								get transitionInParams() {
									return F(p);
								}
							});
						}), V(e, o);
					};
					U(_, (e) => {
						i() && u.ctx.isometric && e(v);
					}), V(e, l);
				},
				$$slots: { default: !0 }
			}));
		});
	}
	V(e, m), A();
}
R(), z(), Y(), I0(), Rw(), hT();
var RA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function zA(e, t) {
	let n = /* @__PURE__ */ K(t, RA);
	LA(e, q({
		get Group() {
			return N0;
		},
		get Line() {
			return Nw;
		},
		get Circle() {
			return fT;
		},
		get Rule() {
			return _T;
		}
	}, () => n));
}
R(), z(), Y(), z0(), ST(), OT();
var BA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function VA(e, t) {
	let n = /* @__PURE__ */ K(t, BA);
	LA(e, q({
		get Group() {
			return L0;
		},
		get Line() {
			return bT;
		},
		get Circle() {
			return ET;
		},
		get Rule() {
			return AT;
		}
	}, () => n));
}
R(), z(), Y(), U0(), IT(), qT();
var HA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function UA(e, t) {
	let n = /* @__PURE__ */ K(t, HA);
	LA(e, q({
		get Group() {
			return B0;
		},
		get Line() {
			return NT;
		},
		get Circle() {
			return UT;
		},
		get Rule() {
			return YT;
		}
	}, () => n));
}
R(), z(), Y(), R1();
var WA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function GA(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, WA);
	var i = B(), a = I(i), o = (e) => {
		zA(e, q(() => r));
	}, s = (e) => {
		VA(e, q(() => r));
	}, c = (e) => {
		UA(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
R(), z(), Y(), R1();
var KA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function qA(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, KA);
	var i = B(), a = I(i), o = (e) => {
		_T(e, q(() => r));
	}, s = (e) => {
		AT(e, q(() => r));
	}, c = (e) => {
		YT(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
Y(), du(), O5(), gm(), r1(), g1(), s2(), D1(), c0(), m0();
var JA = class {
	#e = () => ({});
	#t = /* @__PURE__ */ M(() => this.#e());
	ctx = x1();
	#n = n0();
	constructor(e) {
		this.#e = e;
	}
	#r = /* @__PURE__ */ M(() => X_(F(this.#t).x ?? this.ctx.x));
	get x() {
		return F(this.#r);
	}
	set x(e) {
		P(this.#r, e);
	}
	#i = /* @__PURE__ */ M(() => X_(F(this.#t).y ?? this.ctx.y));
	get y() {
		return F(this.#i);
	}
	set y(e) {
		P(this.#i, e);
	}
	#a = /* @__PURE__ */ M(() => F(this.#t).data ?? this.ctx.tooltip.data);
	get highlightData() {
		return F(this.#a);
	}
	set highlightData(e) {
		P(this.#a, e);
	}
	#o = l0();
	#s = /* @__PURE__ */ M(() => {
		let e = this.ctx.isometricLift, t = F(this.#c);
		return !e || t == null ? null : {
			x: e.x * t,
			y: e.y * t
		};
	});
	get lift() {
		return F(this.#s);
	}
	set lift(e) {
		P(this.#s, e);
	}
	#c = /* @__PURE__ */ M(() => {
		let e = F(this.#t).z ?? this.ctx.props.z;
		if (!this.#o() || !this.ctx.isometricLift || e == null || this.highlightData == null) return null;
		let t = F(this.#t).z;
		return this.ctx.heightOf(this.highlightData, t == null ? void 0 : X_(t))[1];
	});
	#l = /* @__PURE__ */ M(() => this.#n?.().has(this.highlightData) ?? !0);
	get inPanel() {
		return F(this.#l);
	}
	set inPanel(e) {
		P(this.#l, e);
	}
	#u = /* @__PURE__ */ M(() => this.x(this.highlightData));
	get xValue() {
		return F(this.#u);
	}
	set xValue(e) {
		P(this.#u, e);
	}
	#d = /* @__PURE__ */ M(() => Array.isArray(this.xValue) ? this.xValue.map((e) => this.ctx.xScale(e)) : this.ctx.xScale(this.xValue));
	get xCoord() {
		return F(this.#d);
	}
	set xCoord(e) {
		P(this.#d, e);
	}
	#f = /* @__PURE__ */ M(() => Q(this.ctx.xScale) && !this.ctx.radial ? this.ctx.xScale.bandwidth() / 2 : 0);
	get xOffset() {
		return F(this.#f);
	}
	set xOffset(e) {
		P(this.#f, e);
	}
	#p = /* @__PURE__ */ M(() => Array.isArray(this.xCoord) ? (this.xCoord[0] + this.xCoord[this.xCoord.length - 1]) / 2 : this.xCoord);
	get xCoordScalar() {
		return F(this.#p);
	}
	set xCoordScalar(e) {
		P(this.#p, e);
	}
	#m = /* @__PURE__ */ M(() => this.y(this.highlightData));
	get yValue() {
		return F(this.#m);
	}
	set yValue(e) {
		P(this.#m, e);
	}
	#h = /* @__PURE__ */ M(() => Array.isArray(this.yValue) ? this.yValue.map((e) => this.ctx.yScale(e)) : this.ctx.yScale(this.yValue));
	get yCoord() {
		return F(this.#h);
	}
	set yCoord(e) {
		P(this.#h, e);
	}
	#g = /* @__PURE__ */ M(() => Q(this.ctx.yScale) && !this.ctx.radial ? this.ctx.yScale.bandwidth() / 2 : 0);
	get yOffset() {
		return F(this.#g);
	}
	set yOffset(e) {
		P(this.#g, e);
	}
	#_ = /* @__PURE__ */ M(() => Array.isArray(this.yCoord) ? (this.yCoord[0] + this.yCoord[this.yCoord.length - 1]) / 2 : this.yCoord);
	get yCoordScalar() {
		return F(this.#_);
	}
	set yCoordScalar(e) {
		P(this.#_, e);
	}
	#v = /* @__PURE__ */ M(() => F(this.#t).axis ?? (Q(this.ctx.yScale) || a1(this.ctx.yScale) || this.ctx.valueAxis === "x" ? "y" : "x"));
	get axis() {
		return F(this.#v);
	}
	set axis(e) {
		P(this.#v, e);
	}
	getPointRadius(e) {
		let t = F(this.#t).r;
		if (!t || !e) return;
		if (t === !0) return this.ctx.config.r ? this.ctx.rGet(e) : void 0;
		let n = X_(t)(e);
		return n == null ? void 0 : this.ctx.rScale(n);
	}
	#y = /* @__PURE__ */ M(() => {
		let e = F(this.#S), t = F(this.#x);
		return t ? [...e, ...this.ctx.isometric.highlightWallLines(t, this.axis)] : e;
	});
	get lines() {
		return F(this.#y);
	}
	set lines(e) {
		P(this.#y, e);
	}
	#b = /* @__PURE__ */ M(() => {
		let e = F(this.#x);
		if (!e) return [];
		let t = F(this.#t).shadows, n = (typeof t == "object" ? t.r : void 0) ?? 6;
		return this.ctx.isometric.highlightShadows(e, n);
	});
	get shadows() {
		return F(this.#b);
	}
	set shadows(e) {
		P(this.#b, e);
	}
	#x = /* @__PURE__ */ M(() => {
		let e = this.#o(), t = this.ctx.isometricLift, n = F(this.#c), r = this.ctx.zDepth;
		return !e || !t || n == null || r <= 0 || this.xCoordScalar == null || this.yCoordScalar == null ? null : {
			x: this.xCoordScalar + this.xOffset,
			y: this.yCoordScalar + this.yOffset,
			height: n,
			depth: r,
			lift: t,
			floor: {
				width: this.ctx.width,
				height: this.ctx.height
			},
			m: e
		};
	});
	#S = /* @__PURE__ */ M(() => {
		let e = [];
		if (!this.highlightData || !this.inPanel && !F(this.#t).facetAll) return e;
		let t = this.axis;
		return (t === "x" || t === "both") && (Array.isArray(this.xCoord) ? e = [...e, ...this.xCoord.filter(np).map((e) => ({
			x1: e + this.xOffset,
			y1: Jl(this.ctx.yRange),
			x2: e + this.xOffset,
			y2: ql(this.ctx.yRange)
		}))] : this.xCoord != null && (e = [...e, {
			x1: this.xCoord + this.xOffset,
			y1: Jl(this.ctx.yRange),
			x2: this.xCoord + this.xOffset,
			y2: ql(this.ctx.yRange)
		}])), (t === "y" || t === "both") && (Array.isArray(this.yCoord) ? e = [...e, ...this.yCoord.filter(np).map((e) => ({
			x1: Jl(this.ctx.xRange),
			y1: e + this.yOffset,
			x2: ql(this.ctx.xRange),
			y2: e + this.yOffset
		}))] : this.yCoord != null && (e = [...e, {
			x1: Jl(this.ctx.xRange),
			y1: this.yCoord + this.yOffset,
			x2: ql(this.ctx.xRange),
			y2: this.yCoord + this.yOffset
		}])), this.ctx.radial && (e = e.map((e) => {
			let [t, n] = Ex(e.x1, e.y1), [r, i] = Ex(e.x2, e.y2);
			return {
				...e,
				x1: t,
				y1: n,
				x2: r,
				y2: i
			};
		})), e;
	});
	#C = /* @__PURE__ */ M(() => {
		let e = {
			x: 0,
			y: 0,
			width: 0,
			height: 0
		};
		if (!this.highlightData) return e;
		if (this.ctx.facetBand) return {
			x: Jl(this.ctx.xRange),
			y: Jl(this.ctx.yRange),
			width: ql(this.ctx.xRange) - Jl(this.ctx.xRange),
			height: ql(this.ctx.yRange) - Jl(this.ctx.yRange)
		};
		let t = this.axis;
		if (t === "x" || t === "both") {
			if (Array.isArray(this.xCoord)) e.x = Jl(this.xCoord), e.width = ql(this.xCoord) - Jl(this.xCoord);
			else if (Q(this.ctx.xScale)) e.x = this.xCoord - this.ctx.xScale.padding() * this.ctx.xScale.step() / 2, e.width = this.ctx.xScale.step();
			else if (this.ctx.xInterval) {
				let t = this.ctx.xInterval.floor(this.xValue), n = this.ctx.xInterval.offset(t), r = this.ctx.xScale(t), i = this.ctx.xScale(n);
				e.x = Math.min(r, i), e.width = Math.abs(i - r);
			} else {
				let t = this.ctx.flatData.findIndex((e) => Number(this.x(e)) === Number(this.x(this.highlightData))), n = t + 1 === this.ctx.flatData.length ? ql(this.ctx.xDomain) : this.x(this.ctx.flatData[t + 1]);
				e.x = this.xCoord, e.width = (this.ctx.xScale(n) ?? 0) - (this.xCoord ?? 0);
			}
			t === "x" && (e.y = Jl(this.ctx.yRange), e.height = ql(this.ctx.yRange) - Jl(this.ctx.yRange));
		}
		if (t === "y" || t === "both") {
			if (Array.isArray(this.yCoord)) e.y = Jl(this.yCoord), e.height = ql(this.yCoord) - Jl(this.yCoord);
			else if (Q(this.ctx.yScale)) e.y = this.yCoord - this.ctx.yScale.padding() * this.ctx.yScale.step() / 2, e.height = this.ctx.yScale.step();
			else if (this.ctx.yInterval) {
				let t = this.ctx.yInterval.floor(this.yValue), n = this.ctx.yInterval.offset(t), r = this.ctx.yScale(t), i = this.ctx.yScale(n);
				e.y = Math.min(r, i), e.height = Math.abs(i - r);
			} else {
				let t = this.ctx.flatData.findIndex((e) => Number(this.y(e)) === Number(this.y(this.highlightData))), n = t + 1 === this.ctx.flatData.length ? ql(this.ctx.yDomain) : this.y(this.ctx.flatData[t + 1]);
				e.y = this.yCoord, e.height = (this.ctx.yScale(n) ?? 0) - (this.yCoord ?? 0);
			}
			t === "y" && (e.width = ql(this.ctx.xRange));
		}
		return e;
	});
	get area() {
		return F(this.#C);
	}
	set area(e) {
		P(this.#C, e);
	}
	#w(e) {
		return this.ctx.cChannel && this.ctx.series.isDefaultSeries ? this.ctx.cGet(this.highlightData) ?? e.color ?? "" : e.color ?? "";
	}
	#T = /* @__PURE__ */ M(() => {
		let e = this.#n?.();
		if (!F(this.#t).facetAll || !e || !this.highlightData) return null;
		let t = o2(this.ctx, e, this.highlightData);
		if (t == null) return null;
		let n = this.x(t), r = this.y(t);
		return {
			x: this.ctx.xScale(n) + this.xOffset,
			y: this.ctx.yScale(r) + this.yOffset,
			fill: this.ctx.cChannel ? this.ctx.cGet(t) : null,
			data: {
				x: n,
				y: r
			},
			seriesKey: void 0
		};
	});
	#E = /* @__PURE__ */ M(() => {
		let e = [];
		if (!this.highlightData) return e;
		if (!this.inPanel) return F(this.#T) ? [F(this.#T)] : e;
		let t = F(this.#t), n = this.ctx.valueAxis !== "z";
		if (n && t.data === void 0 && this.ctx.cGroups && this.ctx.series.isDefaultSeries && !Xy(this.ctx.tooltip.mode)) {
			let e = this.ctx.valueAxis === "y" ? this.ctx.y : this.ctx.x, t = (this.#n?.().data ?? Z_(this.ctx.flatData)).filter((e) => $_(this.x(e), this.xValue));
			if (!t.some((t) => Array.isArray(e(t)))) return t.map((t) => {
				let n = e(t);
				return {
					x: this.ctx.valueAxis === "x" ? this.ctx.xScale(n) + this.xOffset : this.xCoordScalar + this.xOffset,
					y: this.ctx.valueAxis === "x" ? this.yCoordScalar + this.yOffset : this.ctx.yScale(n) + this.yOffset,
					fill: this.ctx.cChannel ? this.ctx.cGet(t) : null,
					data: {
						x: this.xValue,
						y: n
					},
					seriesKey: this.ctx.cKey(t) ?? void 0
				};
			}).filter(np);
		}
		if (n && t.data === void 0 && this.ctx.tooltip.series.length > 0) e = this.ctx.tooltip.series.flatMap((e) => {
			if (!e.visible) return [];
			let t, n, r, i;
			if (this.ctx.isStacked) {
				let a = this.ctx.flatData.find((e) => this.x(e) === this.xValue), o = a ? this.ctx.series.getStackValue(e.key, a) : null, s = o ? this.ctx.series.stackLayout === "stackDiverging" && o[1] <= 0 ? o[0] : o[1] : 0;
				this.ctx.valueAxis === "x" ? (t = this.ctx.xScale(s) + this.xOffset, n = this.yCoordScalar + this.yOffset, r = s, i = this.yValue) : (t = this.xCoordScalar + this.xOffset, n = this.ctx.yScale(s) + this.yOffset, r = this.xValue, i = s);
			} else {
				let a = e.value;
				if (a == null) return [];
				if (Array.isArray(a)) return this.ctx.valueAxis === "x" ? a.map((t) => ({
					x: this.ctx.xScale(t) + this.xOffset,
					y: this.yCoordScalar + this.yOffset,
					fill: this.#w(e),
					data: {
						x: t,
						y: this.yValue
					},
					seriesKey: e.key
				})) : a.map((t) => ({
					x: this.xCoordScalar + this.xOffset,
					y: this.ctx.yScale(t) + this.yOffset,
					fill: this.#w(e),
					data: {
						x: this.xValue,
						y: t
					},
					seriesKey: e.key
				}));
				this.ctx.valueAxis === "x" ? (t = this.ctx.xScale(a) + this.xOffset, n = this.yCoordScalar + this.yOffset, r = a, i = this.yValue) : (t = this.xCoordScalar + this.xOffset, n = this.ctx.yScale(a) + this.yOffset, r = this.xValue, i = a);
			}
			return {
				x: t,
				y: n,
				fill: this.#w(e),
				data: {
					x: r,
					y: i
				},
				seriesKey: e.key
			};
		}).filter(np);
		else if (Array.isArray(this.xCoord)) {
			if (Array.isArray(this.highlightData)) {
				let t = this.highlightData;
				Array.isArray(this.ctx.data) && (e = this.ctx.data.map((e) => ({
					series: e,
					point: e.find((e) => this.y(e) === this.y(t))
				})).filter((e) => e.point).map((e) => {
					let t = this.ctx.cChannel ? this.ctx.cGet(e.series) : null;
					return {
						x: this.ctx.xScale(e.point[1]) + this.xOffset,
						y: this.yCoordScalar + this.yOffset,
						fill: t,
						data: {
							x: e.point[1],
							y: this.yValue
						},
						seriesKey: void 0
					};
				}).filter(np));
			} else e = this.xCoord.map((e, t) => {
				if (e == null) return null;
				let n = this.ctx.config.x?.[t], r = this.ctx.cChannel ? this.ctx.cGet({
					...this.highlightData,
					$key: n
				}) : null;
				return {
					x: e + this.xOffset,
					y: this.yCoordScalar + this.yOffset,
					fill: r,
					data: {
						x: this.xValue,
						y: this.yValue
					},
					seriesKey: n
				};
			}).filter(np);
		} else if (Array.isArray(this.yCoord)) {
			if (Array.isArray(this.highlightData)) {
				let t = this.highlightData;
				Array.isArray(this.ctx.data) && (e = this.ctx.data.map((e) => ({
					series: e,
					point: e.find((e) => this.x(e) === this.x(t))
				})).filter((e) => e.point).map((e) => {
					let t = this.ctx.cChannel ? this.ctx.cGet(e.series) : null;
					return {
						x: this.xCoord + this.xOffset,
						y: this.ctx.yScale(e.point[1]) + this.yOffset,
						fill: t,
						data: {
							x: this.xValue,
							y: e.point[1]
						},
						seriesKey: void 0
					};
				}).filter(np));
			} else e = this.yCoord.map((e, t) => {
				if (e == null) return null;
				let n = this.ctx.config.y[t], r = this.ctx.cChannel ? this.ctx.cGet({
					...this.highlightData,
					$key: n
				}) : null;
				return {
					x: this.xCoord + this.xOffset,
					y: e + this.yOffset,
					fill: r,
					data: {
						x: this.xValue,
						y: this.yValue
					},
					seriesKey: n
				};
			}).filter(np);
		} else if (this.xCoord != null && this.yCoord != null) {
			let t = this.ctx.cChannel ? this.ctx.cGet(this.highlightData) : null;
			e = [{
				x: this.xCoord + this.xOffset,
				y: this.yCoord + this.yOffset,
				fill: t,
				data: {
					x: this.xValue,
					y: this.yValue
				},
				seriesKey: void 0
			}];
		} else e = [];
		if (this.ctx.radial && (e = e.map((e) => {
			let [t, n] = Ex(e.x, e.y);
			return {
				...e,
				x: t,
				y: n
			};
		})), t.r) {
			let t = this.getPointRadius(this.highlightData);
			t != null && (e = e.map((e) => ({
				...e,
				r: t
			})));
		}
		let r = this.lift;
		return r && (e = e.map((e) => ({
			...e,
			x: e.x + r.x,
			y: e.y + r.y
		}))), e;
	});
	get points() {
		return F(this.#E);
	}
	set points(e) {
		P(this.#E, e);
	}
}, YA, XA = t((() => {
	Y(), gm(), jD(), r1(), D1(), X1(), YA = class {
		#e = () => ({});
		#t = /* @__PURE__ */ M(() => this.#e());
		ctx = x1();
		constructor(e) {
			this.#e = e;
		}
		#n = /* @__PURE__ */ M(() => {
			let e = F(this.#t).seriesKey;
			return e ? this.ctx.series.series.find((t) => t.key === e) : void 0;
		});
		get series() {
			return F(this.#n);
		}
		set series(e) {
			P(this.#n, e);
		}
		#r = /* @__PURE__ */ M(() => this.ctx.series.valueAccessor(F(this.#t).seriesKey));
		get seriesAccessor() {
			return F(this.#r);
		}
		set seriesAccessor(e) {
			P(this.#r, e);
		}
		#i = /* @__PURE__ */ M(() => this.ctx.stackAccessorsFor({
			seriesKey: F(this.#t).seriesKey,
			stacksImplicitly: !0
		}));
		get stackAccessors() {
			return F(this.#i);
		}
		set stackAccessors(e) {
			P(this.#i, e);
		}
		#a = /* @__PURE__ */ M(() => F(this.#t).x ?? (this.ctx.valueAxis === "x" ? this.stackAccessors?.value ?? this.seriesAccessor : void 0) ?? this.ctx.x);
		get x() {
			return F(this.#a);
		}
		set x(e) {
			P(this.#a, e);
		}
		#o = /* @__PURE__ */ M(() => F(this.#t).y ?? (this.ctx.valueAxis === "y" ? this.stackAccessors?.value ?? this.seriesAccessor : void 0) ?? this.ctx.y);
		get y() {
			return F(this.#o);
		}
		set y(e) {
			P(this.#o, e);
		}
		#s = /* @__PURE__ */ M(() => F(this.#t).x1);
		get x1() {
			return F(this.#s);
		}
		set x1(e) {
			P(this.#s, e);
		}
		#c = /* @__PURE__ */ M(() => F(this.#t).y1);
		get y1() {
			return F(this.#c);
		}
		set y1(e) {
			P(this.#c, e);
		}
		#l = /* @__PURE__ */ M(() => {
			let e = F(this.#t).seriesKey;
			return e ? this.ctx.series.visibleSeries.findIndex((t) => t.key === e) : void 0;
		});
		get seriesIndex() {
			return F(this.#l);
		}
		set seriesIndex(e) {
			P(this.#l, e);
		}
		#u = /* @__PURE__ */ M(() => this.ctx.series.visibleSeries.length);
		get seriesCount() {
			return F(this.#u);
		}
		set seriesCount(e) {
			P(this.#u, e);
		}
		#d = /* @__PURE__ */ M(() => {
			let e = F(this.#t).stackPadding ?? 0;
			if (this.ctx.series.stackLayout == null || e === 0 || this.seriesIndex === void 0) return;
			let t = this.seriesIndex === 0, n = this.seriesIndex === this.seriesCount - 1, r = e / 2;
			return this.ctx.valueAxis === "y" ? {
				bottom: t ? void 0 : r,
				top: n ? void 0 : r
			} : {
				left: t ? void 0 : r,
				right: n ? void 0 : r
			};
		});
		get stackInsets() {
			return F(this.#d);
		}
		set stackInsets(e) {
			P(this.#d, e);
		}
		#f = /* @__PURE__ */ M(() => F(this.#t).insets ?? this.stackInsets);
		get insets() {
			return F(this.#f);
		}
		set insets(e) {
			P(this.#f, e);
		}
		#p = /* @__PURE__ */ M(() => DD(this.ctx, () => ({
			x: this.x,
			y: this.y,
			x1: this.x1,
			y1: this.y1,
			insets: this.insets
		})));
		get getDimensions() {
			return F(this.#p);
		}
		set getDimensions(e) {
			P(this.#p, e);
		}
		#m = /* @__PURE__ */ M(() => {
			if (this.ctx.valueAxis !== "z") return null;
			let e = F(this.#t).data, t = ED(this.insets), n = (e, t, n, r, i, a) => {
				let o = r && n, s = (e(t) ?? 0) + (o ? n(r()) ?? 0 : 0) + i, c = (o ? n.bandwidth?.() : e.bandwidth?.()) ?? 0;
				return [s, Math.max(0, c - i - a)];
			}, r = this.x1 ?? this.ctx.config.x1, i = this.y1 ?? this.ctx.config.y1, [a, o] = n(this.ctx.xScale, X_(this.x)(e), this.ctx.x1Scale, r == null ? null : () => X_(r)(e), t.left, t.right), [s, c] = n(this.ctx.yScale, X_(this.y)(e), this.ctx.y1Scale, i == null ? null : () => X_(i)(e), t.top, t.bottom);
			return {
				x: a,
				y: s,
				width: o,
				height: c
			};
		});
		#h = /* @__PURE__ */ M(() => {
			if (this.ctx.valueAxis !== "z") return;
			let e = F(this.#t).data, t = this.stackAccessors?.value(e) ?? this.ctx.z(e), [n, r] = Array.isArray(t) ? t : [0, t], i = this.ctx.zScale(Number(n) || 0), a = this.ctx.zScale(Number(r) || 0);
			return [Math.min(i, a), Math.max(i, a)];
		});
		get zExtent() {
			return F(this.#h);
		}
		set zExtent(e) {
			P(this.#h, e);
		}
		#g = /* @__PURE__ */ M(() => F(this.#m) ?? this.getDimensions(F(this.#t).data) ?? {
			x: 0,
			y: 0,
			width: 0,
			height: 0
		});
		get scaleDimensions() {
			return F(this.#g);
		}
		set scaleDimensions(e) {
			P(this.#g, e);
		}
		#_ = /* @__PURE__ */ M(() => {
			let { x: e, y: t, width: n, height: r } = this.scaleDimensions, i = F(this.#t);
			return i.width != null && (e += (n - i.width) / 2, n = i.width), i.height != null && (t += (r - i.height) / 2, r = i.height), {
				x: e,
				y: t,
				width: n,
				height: r
			};
		});
		get dimensions() {
			return F(this.#_);
		}
		set dimensions(e) {
			P(this.#_, e);
		}
		#v = /* @__PURE__ */ M(() => X_(this.ctx.valueAxis === "y" ? this.y : this.x));
		get valueAccessor() {
			return F(this.#v);
		}
		set valueAccessor(e) {
			P(this.#v, e);
		}
		#y = /* @__PURE__ */ M(() => {
			let e = this.valueAccessor(F(this.#t).data);
			return Array.isArray(e) ? Nu(e) : e;
		});
		get resolvedValue() {
			return F(this.#y);
		}
		set resolvedValue(e) {
			P(this.#y, e);
		}
		#b = /* @__PURE__ */ M(() => {
			let e = Y1(F(this.#t).rounded, F(this.#t).data) ?? "all";
			return e === "edge" ? this.ctx.valueAxis === "y" ? this.resolvedValue >= 0 && this.ctx.yRange[0] > this.ctx.yRange[1] ? "top" : "bottom" : this.resolvedValue >= 0 && this.ctx.xRange[0] < this.ctx.xRange[1] ? "right" : "left" : e;
		});
		get rounded() {
			return F(this.#b);
		}
		set rounded(e) {
			P(this.#b, e);
		}
		#x = /* @__PURE__ */ M(() => {
			let e = F(this.#t).radius ?? 0, t = this.rounded, n = [
				"all",
				"top",
				"left",
				"top-left"
			].includes(t), r = [
				"all",
				"top",
				"right",
				"top-right"
			].includes(t), i = [
				"all",
				"bottom",
				"left",
				"bottom-left"
			].includes(t), a = [
				"all",
				"bottom",
				"right",
				"bottom-right"
			].includes(t);
			return [
				n ? e : 0,
				r ? e : 0,
				a ? e : 0,
				i ? e : 0
			];
		});
		get corners() {
			return F(this.#x);
		}
		set corners(e) {
			P(this.#x, e);
		}
		#S = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			return e.initialY ?? (e.motion && this.ctx.valueAxis === "y" ? Math.max(this.ctx.yRange[0], this.ctx.yRange[1]) : void 0);
		});
		get resolvedInitialY() {
			return F(this.#S);
		}
		set resolvedInitialY(e) {
			P(this.#S, e);
		}
		#C = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			return e.initialHeight ?? (e.motion && this.ctx.valueAxis === "y" ? 0 : void 0);
		});
		get resolvedInitialHeight() {
			return F(this.#C);
		}
		set resolvedInitialHeight(e) {
			P(this.#C, e);
		}
		#w = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			return e.initialX ?? (e.motion && this.ctx.valueAxis === "x" ? Math.min(this.ctx.xRange[0], this.ctx.xRange[1]) : void 0);
		});
		get resolvedInitialX() {
			return F(this.#w);
		}
		set resolvedInitialX(e) {
			P(this.#w, e);
		}
		#T = /* @__PURE__ */ M(() => {
			let e = F(this.#t);
			return e.initialWidth ?? (e.motion && this.ctx.valueAxis === "x" ? 0 : void 0);
		});
		get resolvedInitialWidth() {
			return F(this.#T);
		}
		set resolvedInitialWidth(e) {
			P(this.#T, e);
		}
	};
}));
// node_modules/layerchart/dist/components/Bar/Bar.base.svelte
function ZA(e, t) {
	k(t, !0);
	let n = J(t, "stackPadding", 3, 0), r = J(t, "stroke", 3, "black"), i = J(t, "strokeWidth", 3, 0), a = J(t, "radius", 3, 0), o = J(t, "rounded", 3, "all"), s = /* @__PURE__ */ K(t, QA), c = /* @__PURE__ */ M(() => r() === null || r() === void 0 ? "black" : r()), l = /* @__PURE__ */ M(() => Y1(t.fillOpacity, t.data)), u = /* @__PURE__ */ M(() => Y1(i(), t.data)), d = /* @__PURE__ */ M(() => Y1(t.opacity, t.data)), f = new YA(() => ({
		data: t.data,
		x: t.x,
		y: t.y,
		x1: t.x1,
		y1: t.y1,
		seriesKey: t.seriesKey,
		stackPadding: n(),
		radius: a(),
		rounded: o(),
		motion: t.motion,
		insets: t.insets,
		initialX: t.initialX,
		initialY: t.initialY,
		initialHeight: t.initialHeight,
		initialWidth: t.initialWidth,
		width: t.width,
		height: t.height,
		tooltip: t.tooltip
	})), p = (e) => {
		t.onpointerenter?.(e), t.tooltip && f.ctx.tooltip.show(e, t.data);
	}, m = (e) => {
		t.onpointermove?.(e), t.tooltip && f.ctx.tooltip.show(e, t.data);
	}, h = (e) => {
		t.onpointerleave?.(e), t.tooltip && f.ctx.tooltip.hide();
	};
	var g = B(), _ = I(g), v = (e) => {
		var n = B(), r = I(n);
		{
			let e = /* @__PURE__ */ M(() => f.dimensions.y + f.dimensions.height), n = /* @__PURE__ */ M(() => f.dimensions.x + f.dimensions.width), i = /* @__PURE__ */ M(() => sv(s, "lc-bar"));
			G(r, () => t.Arc, (r, o) => {
				o(r, q({
					get innerRadius() {
						return f.dimensions.y;
					},
					get outerRadius() {
						return F(e);
					},
					get startAngle() {
						return f.dimensions.x;
					},
					get endAngle() {
						return F(n);
					},
					get fill() {
						return t.fill;
					},
					get fillOpacity() {
						return F(l);
					},
					get stroke() {
						return F(c);
					},
					get strokeWidth() {
						return F(u);
					},
					get opacity() {
						return F(d);
					},
					get cornerRadius() {
						return a();
					},
					onpointerenter: p,
					onpointermove: m,
					onpointerleave: h
				}, () => F(i)));
			});
		}
		V(e, n);
	}, y = (e) => {
		var n = B(), r = I(n);
		{
			let e = /* @__PURE__ */ M(() => sv(s, "lc-bar"));
			G(r, () => t.Rect, (n, r) => {
				r(n, q({
					get fill() {
						return t.fill;
					},
					get fillOpacity() {
						return F(l);
					},
					get stroke() {
						return F(c);
					},
					get strokeWidth() {
						return F(u);
					},
					get opacity() {
						return F(d);
					},
					get corners() {
						return f.corners;
					},
					get motion() {
						return t.motion;
					},
					get initialX() {
						return f.resolvedInitialX;
					},
					get initialY() {
						return f.resolvedInitialY;
					},
					get initialHeight() {
						return f.resolvedInitialHeight;
					},
					get initialWidth() {
						return f.resolvedInitialWidth;
					}
				}, () => f.dimensions, {
					get z() {
						return f.zExtent;
					},
					onpointerenter: p,
					onpointermove: m,
					onpointerleave: h
				}, () => F(e)));
			});
		}
		V(e, n);
	};
	U(_, (e) => {
		f.ctx.radial && t.Arc ? e(v) : e(y, -1);
	}), V(e, g), A();
}
var QA, $A = t((() => {
	R(), z(), Y(), cv(), X1(), XA(), QA = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.Rect.Arc.data.x.y.x1.y1.seriesKey.stackPadding.fill.fillOpacity.stroke.strokeWidth.opacity.radius.rounded.motion.insets.initialX.initialY.initialHeight.initialWidth.width.height.tooltip.onpointerenter.onpointermove.onpointerleave".split("."));
}));
// node_modules/layerchart/dist/components/Bar/Bar.svg.svelte
function ej(e, t) {
	let n = /* @__PURE__ */ K(t, tj);
	ZA(e, q({
		get Rect() {
			return ID;
		},
		get Arc() {
			return Y9;
		}
	}, () => n));
}
var tj, nj = t((() => {
	R(), z(), Y(), $A(), BD(), Z9(), tj = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Bar/Bar.canvas.svelte
function rj(e, t) {
	let n = /* @__PURE__ */ K(t, ij);
	ZA(e, q({
		get Rect() {
			return JD;
		},
		get Arc() {
			return Q9;
		}
	}, () => n));
}
var ij, aj = t((() => {
	R(), z(), Y(), $A(), XD(), eS(), ij = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Bar/Bar.html.svelte
function oj(e, t) {
	let n = /* @__PURE__ */ K(t, sj);
	ZA(e, q({ get Rect() {
		return iO;
	} }, () => n));
}
var sj, cj = t((() => {
	R(), z(), Y(), $A(), cO(), sj = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), lj = /* @__PURE__ */ n({ default: () => uj });
function uj(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, dj);
	var i = B(), a = I(i), o = (e) => {
		ej(e, q(() => r));
	}, s = (e) => {
		rj(e, q(() => r));
	}, c = (e) => {
		oj(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
var dj, fj = t((() => {
	R(), z(), Y(), R1(), nj(), aj(), cj(), dj = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
R(), z(), Y(), cv(), D1();
var pj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"Circle",
	"Path",
	"Line",
	"Rect",
	"Arc",
	"points",
	"lines",
	"shadows",
	"area",
	"bar",
	"opacity",
	"motion",
	"onAreaClick",
	"onBarClick",
	"onPointClick",
	"onPointEnter",
	"onPointLeave"
]), mj = /* @__PURE__ */ To("<!> <!> <!>", 1);
function hj(e, t) {
	k(t, !0);
	let n = J(t, "points", 3, !1), r = J(t, "lines", 3, !1), i = J(t, "shadows", 3, !1), a = J(t, "area", 3, !1), o = J(t, "bar", 3, !1), s = /* @__PURE__ */ K(t, pj), c = x1(), l = /* @__PURE__ */ M(() => t.motion ?? "spring"), u = /* @__PURE__ */ M(() => c.props.transform?.mode === "domain" ? JSON.stringify([c.xScale, c.yScale].map((e) => [e.domain(), e.range()])) : null), d = new JA(() => ({
		...s,
		points: n(),
		lines: r(),
		shadows: i(),
		area: a(),
		bar: o(),
		opacity: t.opacity,
		motion: F(l)
	}));
	var f = B(), p = I(f), m = (e) => {
		var s = mj(), c = I(s);
		gs(c, () => F(u), (e) => {
			var n = B(), r = I(n), i = (e) => {
				var n = B(), r = I(n), i = (e) => {
					var t = B();
					H(I(t), a, () => ({ area: d.area })), V(e, t);
				}, o = (e) => {
					var n = B(), r = I(n);
					{
						let e = /* @__PURE__ */ M(() => F(l) === "spring" ? "spring" : void 0), n = /* @__PURE__ */ M(() => d.area.x + d.area.width), i = /* @__PURE__ */ M(() => d.area.y + d.area.height), a = /* @__PURE__ */ M(() => t.onAreaClick && ((e) => t.onAreaClick(e, { data: d.highlightData })));
						G(r, () => t.Arc, (r, o) => {
							o(r, {
								get motion() {
									return F(e);
								},
								get startAngle() {
									return d.area.x;
								},
								get endAngle() {
									return F(n);
								},
								get innerRadius() {
									return d.area.y;
								},
								get outerRadius() {
									return F(i);
								},
								get opacity() {
									return t.opacity;
								},
								class: "lc-highlight-area",
								get onclick() {
									return F(a);
								}
							});
						});
					}
					V(e, n);
				}, s = (e) => {
					var n = B(), r = I(n);
					{
						let e = /* @__PURE__ */ M(() => F(l) === "spring" ? "spring" : void 0), n = /* @__PURE__ */ M(() => sv(a(), "lc-highlight-area")), i = /* @__PURE__ */ M(() => t.onAreaClick && ((e) => t.onAreaClick(e, { data: d.highlightData })));
						G(r, () => t.Rect, (r, a) => {
							a(r, q({
								get motion() {
									return F(e);
								},
								get opacity() {
									return t.opacity;
								}
							}, () => d.area, () => F(n), { get onclick() {
								return F(i);
							} }));
						});
					}
					V(e, n);
				};
				U(r, (e) => {
					typeof a() == "function" ? e(i) : d.ctx.radial ? e(o, 1) : e(s, -1);
				}), V(e, n);
			};
			U(r, (e) => {
				a() && d.inPanel && e(i);
			}), V(e, n);
		});
		var f = L(c, 2), p = (e) => {
			var n = B(), r = I(n), i = (e) => {
				var t = B();
				H(I(t), o), V(e, t);
			}, a = (e) => {
				var n = B();
				us(I(n), () => Promise.resolve().then(() => (fj(), lj)), null, (e, n) => {
					var r = /* @__PURE__ */ M(() => {
						var { default: e } = F(n);
						return { Bar: e };
					}), i = /* @__PURE__ */ M(() => F(r).Bar), a = B(), s = I(a);
					{
						let e = /* @__PURE__ */ M(() => F(l) === "spring" ? "spring" : void 0), n = /* @__PURE__ */ M(() => sv(o(), "lc-highlight-bar")), r = /* @__PURE__ */ M(() => t.onBarClick && ((e) => t.onBarClick(e, { data: d.highlightData })));
						G(s, () => F(i), (i, a) => {
							a(i, q({
								get motion() {
									return F(e);
								},
								get data() {
									return d.highlightData;
								},
								get opacity() {
									return t.opacity;
								}
							}, () => F(n), { get onclick() {
								return F(r);
							} }));
						});
					}
					V(e, a);
				}), V(e, n);
			};
			U(r, (e) => {
				typeof o() == "function" ? e(i) : e(a, -1);
			}), V(e, n);
		};
		U(f, (e) => {
			o() && d.inPanel && e(p);
		}), gs(L(f, 2), () => F(u), (e) => {
			var a = mj(), o = I(a), s = (e) => {
				var n = B(), i = I(n), a = (e) => {
					var t = B();
					H(I(t), r, () => ({ lines: d.lines })), V(e, t);
				}, o = (e) => {
					var n = B();
					Fs(I(n), 17, () => d.lines, ks, (e, n) => {
						var i = B(), a = I(i);
						{
							let e = /* @__PURE__ */ M(() => F(l) === "spring" ? "spring" : void 0), i = /* @__PURE__ */ M(() => sv(r(), "lc-highlight-line"));
							G(a, () => t.Line, (r, a) => {
								a(r, q({
									get motion() {
										return F(e);
									},
									get x1() {
										return F(n).x1;
									},
									get y1() {
										return F(n).y1;
									},
									get x2() {
										return F(n).x2;
									},
									get y2() {
										return F(n).y2;
									},
									dashArray: [2, 2],
									get opacity() {
										return t.opacity;
									}
								}, () => F(i)));
							});
						}
						V(e, i);
					}), V(e, n);
				};
				U(i, (e) => {
					typeof r() == "function" ? e(a) : e(o, -1);
				}), V(e, n);
			};
			U(o, (e) => {
				r() && e(s);
			});
			var c = L(o, 2), u = (e) => {
				let n = /* @__PURE__ */ M(() => {
					let { r: e, ...t } = typeof i() == "object" ? i() : {};
					return {
						_r: e,
						shadowProps: t
					};
				}), r = /* @__PURE__ */ M(() => d.ctx.isometric.HighlightShadows);
				var a = B();
				G(I(a), () => F(r), (e, r) => {
					r(e, {
						get Path() {
							return t.Path;
						},
						get Rect() {
							return t.Rect;
						},
						get shadows() {
							return d.shadows;
						},
						get opacity() {
							return t.opacity;
						},
						get props() {
							return F(n).shadowProps;
						}
					});
				}), V(e, a);
			};
			U(c, (e) => {
				i() && d.shadows.length && e(u);
			});
			var f = L(c, 2), p = (e) => {
				var r = B(), i = I(r), a = (e) => {
					var t = B();
					H(I(t), n, () => ({ points: d.points })), V(e, t);
				}, o = (e) => {
					var r = B();
					Fs(I(r), 17, () => d.points, ks, (e, r) => {
						let i = /* @__PURE__ */ M(() => t.opacity ?? (F(r).seriesKey ? d.ctx.series.isHighlighted(F(r).seriesKey, !0) ? 1 : .1 : void 0));
						var a = B(), o = I(a);
						{
							let e = /* @__PURE__ */ M(() => F(l) === "spring" ? "spring" : void 0), a = /* @__PURE__ */ M(() => F(r).r ?? 4), s = /* @__PURE__ */ M(() => F(r).r ? 2 : 6), c = /* @__PURE__ */ M(() => d.lift != null), u = /* @__PURE__ */ M(() => sv(n(), "lc-highlight-point")), f = /* @__PURE__ */ M(() => t.onPointClick && ((e) => {
								e.stopPropagation();
							})), p = /* @__PURE__ */ M(() => t.onPointClick && ((e) => t.onPointClick(e, {
								point: F(r),
								data: d.highlightData
							})));
							G(o, () => t.Circle, (n, o) => {
								o(n, q({
									get motion() {
										return F(e);
									},
									get cx() {
										return F(r).x;
									},
									get cy() {
										return F(r).y;
									},
									get fill() {
										return F(r).fill;
									},
									get r() {
										return F(a);
									},
									get strokeWidth() {
										return F(s);
									},
									get opacity() {
										return F(i);
									},
									get viewport() {
										return F(c);
									}
								}, () => F(u), {
									get onpointerdown() {
										return F(f);
									},
									get onclick() {
										return F(p);
									},
									onpointerenter: (e) => {
										t.onPointClick && (b1(e.target).style.cursor = "pointer"), F(r).seriesKey && (d.ctx.series.highlightKey = F(r).seriesKey), t.onPointEnter?.(e, {
											point: F(r),
											data: d.highlightData
										});
									},
									onpointerleave: (e) => {
										t.onPointClick && (b1(e.target).style.cursor = "default"), F(r).seriesKey && (d.ctx.series.highlightKey = null), t.onPointLeave?.(e, {
											point: F(r),
											data: d.highlightData
										});
									}
								}));
							});
						}
						V(e, a);
					}), V(e, r);
				};
				U(i, (e) => {
					typeof n() == "function" ? e(a) : e(o, -1);
				}), V(e, r);
			};
			U(f, (e) => {
				n() && e(p);
			}), V(e, a);
		}), V(e, s);
	};
	U(p, (e) => {
		d.highlightData && e(m);
	}), V(e, f), A();
}
R(), z(), Y(), S7(), hT(), Rw(), BD(), Z9();
var gj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function _j(e, t) {
	let n = /* @__PURE__ */ K(t, gj);
	hj(e, q({
		get Circle() {
			return fT;
		},
		get Path() {
			return y7;
		},
		get Line() {
			return Nw;
		},
		get Rect() {
			return ID;
		},
		get Arc() {
			return Y9;
		}
	}, () => n));
}
R(), z(), Y(), Q7(), OT(), ST(), XD(), eS();
var vj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function yj(e, t) {
	let n = /* @__PURE__ */ K(t, vj);
	hj(e, q({
		get Circle() {
			return ET;
		},
		get Path() {
			return X7;
		},
		get Line() {
			return bT;
		},
		get Rect() {
			return JD;
		},
		get Arc() {
			return Q9;
		}
	}, () => n));
}
R(), z(), Y(), qT(), IT(), cO(), Z9();
var bj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function xj(e, t) {
	let n = /* @__PURE__ */ K(t, bj);
	hj(e, q({
		get Circle() {
			return UT;
		},
		get Line() {
			return NT;
		},
		get Rect() {
			return iO;
		},
		get Arc() {
			return Y9;
		}
	}, () => n));
}
R(), z(), Y(), R1();
var Sj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Cj(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, Sj);
	var i = B(), a = I(i), o = (e) => {
		_j(e, q(() => r));
	}, s = (e) => {
		yj(e, q(() => r));
	}, c = (e) => {
		xj(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
R(), z(), Y();
var wj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Tj(e, t) {
	let n = /* @__PURE__ */ K(t, wj);
	Jk(e, q({
		get Layer() {
			return gA;
		},
		get Axis() {
			return $T;
		},
		get Grid() {
			return GA;
		},
		get Rule() {
			return qA;
		},
		get Highlight() {
			return Cj;
		},
		get ChartClipPath() {
			return Vv;
		}
	}, () => n));
}
R(), z(), Y();
var Ej = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"ref",
	"context"
]);
function Dj(e, t) {
	k(t, !0);
	let n = J(t, "ref", 15), r = J(t, "context", 15), i = /* @__PURE__ */ K(t, Ej);
	mw(e, q({ get ChartChildren() {
		return Tj;
	} }, () => i, {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		},
		get context() {
			return r();
		},
		set context(e) {
			r(e);
		}
	})), A();
}
Y(), D1(), m0(), c0();
var Oj = class {
	#e = () => ({});
	ctx = x1();
	markData = i0();
	constructor(e) {
		this.#e = e, this.ctx.registerComponent({
			name: "Bars",
			kind: "mark",
			paintByDepth: !0,
			markInfo: () => {
				let t = e();
				return {
					data: t.data,
					seriesKey: t.seriesKey,
					color: t.fill,
					stacks: !0
				};
			}
		});
	}
	#t = /* @__PURE__ */ M(() => {
		let e = this.#e().seriesKey;
		return e ? this.ctx.series.series.find((t) => t.key === e) : void 0;
	});
	get series() {
		return F(this.#t);
	}
	set series(e) {
		P(this.#t, e);
	}
	#n = /* @__PURE__ */ M(() => this.series?.data);
	get seriesData() {
		return F(this.#n);
	}
	set seriesData(e) {
		P(this.#n, e);
	}
	#r = /* @__PURE__ */ M(() => this.markData(this.#e().data, this.seriesData));
	get data() {
		return F(this.#r);
	}
	set data(e) {
		P(this.#r, e);
	}
	#i = l0();
	#a = /* @__PURE__ */ M(() => {
		let e = this.#i(), t = this.ctx;
		if (!e || t.valueAxis !== "z") return this.data;
		let n = (e, t) => (e(t) ?? 0) + (e.bandwidth?.() ?? 0) / 2, r = (r) => e.b * n(t.xScale, t.x(r)) + e.d * n(t.yScale, t.y(r)), i = t.stackAccessorsFor({
			seriesKey: this.#e().seriesKey,
			stacksImplicitly: !0
		}), a = (e) => {
			let t = i?.value(e);
			return Array.isArray(t) ? Math.min(...t) : 0;
		};
		return [...this.data].sort((e, t) => r(e) - r(t) || a(e) - a(t));
	});
	get paintedData() {
		return F(this.#a);
	}
	set paintedData(e) {
		P(this.#a, e);
	}
};
R(), z(), Y(), cv();
var kj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"Bar",
	"Group",
	"fill",
	"key",
	"data",
	"onBarClick",
	"children",
	"radius",
	"strokeWidth",
	"stroke",
	"seriesKey",
	"stackPadding"
]);
function Aj(e, t) {
	k(t, !0);
	let n = J(t, "key", 3, (e, t) => t), r = J(t, "onBarClick", 3, () => {}), i = J(t, "radius", 3, 0), a = J(t, "strokeWidth", 3, 0), o = J(t, "stroke", 3, "black"), s = J(t, "stackPadding", 3, 0), c = /* @__PURE__ */ K(t, kj), l = new Oj(() => ({
		data: t.data,
		key: n(),
		onBarClick: r(),
		seriesKey: t.seriesKey,
		stackPadding: s(),
		fill: t.fill,
		radius: i(),
		strokeWidth: a(),
		stroke: o()
	}));
	var u = B();
	G(I(u), () => t.Group, (e, u) => {
		u(e, {
			class: "lc-bars",
			children: (e, u) => {
				var d = B(), f = I(d), p = (e) => {
					var n = B();
					H(I(n), () => t.children), V(e, n);
				}, m = (e) => {
					var u = B();
					Fs(I(u), 19, () => l.paintedData, (e, t) => n()(e, t), (e, n) => {
						var u = B(), d = I(u);
						{
							let e = /* @__PURE__ */ M(() => t.fill ?? l.series?.color ?? (l.ctx.config.c ? l.ctx.cGet(F(n)) : null)), u = /* @__PURE__ */ M(() => sv(c, "lc-bars-bar"));
							G(d, () => t.Bar, (c, l) => {
								l(c, q({
									get data() {
										return F(n);
									},
									get radius() {
										return i();
									},
									get strokeWidth() {
										return a();
									},
									get stroke() {
										return o();
									},
									get seriesKey() {
										return t.seriesKey;
									},
									get stackPadding() {
										return s();
									},
									get fill() {
										return F(e);
									},
									onclick: (e) => r()(e, { data: F(n) })
								}, () => F(u)));
							});
						}
						V(e, u);
					}), V(e, u);
				};
				U(f, (e) => {
					t.children ? e(p) : e(m, -1);
				}), V(e, d);
			},
			$$slots: { default: !0 }
		});
	}), V(e, u), A();
}
R(), z(), Y(), nj(), I0();
var jj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Mj(e, t) {
	let n = /* @__PURE__ */ K(t, jj);
	Aj(e, q({
		get Bar() {
			return ej;
		},
		get Group() {
			return N0;
		}
	}, () => n));
}
R(), z(), Y(), aj(), z0();
var Nj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Pj(e, t) {
	let n = /* @__PURE__ */ K(t, Nj);
	Aj(e, q({
		get Bar() {
			return rj;
		},
		get Group() {
			return L0;
		}
	}, () => n));
}
R(), z(), Y(), cj(), U0();
var Fj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Ij(e, t) {
	let n = /* @__PURE__ */ K(t, Fj);
	Aj(e, q({
		get Bar() {
			return oj;
		},
		get Group() {
			return B0;
		}
	}, () => n));
}
R(), z(), Y(), R1();
var Lj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Rj(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, Lj);
	var i = B(), a = I(i), o = (e) => {
		Mj(e, q(() => r));
	}, s = (e) => {
		Pj(e, q(() => r));
	}, c = (e) => {
		Ij(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), V(e, i), A();
}
R(), z(), Y(), bs(), du(), r1(), D1(), g1();
var zj = /* @__PURE__ */ To("<!> <!> <!> <!> <!> <!> <!>", 1);
function Bj(e, t) {
	k(t, !0);
	let n = x1(), r = J(t, "iqrMultiplier", 3, 1.5), i = J(t, "capWidth", 3, .5), a = J(t, "radius", 3, 0), o = J(t, "outlierRadius", 3, 3), s = J(t, "strokeWidth", 3, 1);
	n.registerComponent({
		name: "BoxPlot",
		kind: "composite-mark"
	});
	let c = /* @__PURE__ */ M(() => {
		if (!t.values) return null;
		let e = X_(t.values)(t.data);
		if (!e || !Array.isArray(e) || e.length === 0) return null;
		let n = Float64Array.from(e).sort(), i = Ql(n, .25), a = Ql(n, .75), o = Ql(n, .5), s = a - i, c = i - r() * s, l = a + r() * s, u = [], d = 1e400, f = -1e400;
		for (let e of n) e < c || e > l ? u.push(e) : (e < d && (d = e), e > f && (f = e));
		return d === 1e400 && (d = i), f === -1e400 && (f = a), {
			min: d,
			q1: i,
			median: o,
			q3: a,
			max: f,
			outliers: u
		};
	}), l = /* @__PURE__ */ M(() => t.min == null ? F(c)?.min : X_(t.min)(t.data)), u = /* @__PURE__ */ M(() => t.q1 == null ? F(c)?.q1 : X_(t.q1)(t.data)), d = /* @__PURE__ */ M(() => t.median == null ? F(c)?.median : X_(t.median)(t.data)), f = /* @__PURE__ */ M(() => t.q3 == null ? F(c)?.q3 : X_(t.q3)(t.data)), p = /* @__PURE__ */ M(() => t.max == null ? F(c)?.max : X_(t.max)(t.data)), m = /* @__PURE__ */ M(() => t.outliers == null ? F(c)?.outliers ?? [] : X_(t.outliers)(t.data) ?? []), h = /* @__PURE__ */ M(() => n.valueAxis === "y"), g = /* @__PURE__ */ M(() => {
		let e = F(h) ? n.x : n.y, r = F(h) ? n.xScale : n.yScale;
		return r(e(t.data)) + (Q(r) ? r.bandwidth() : 0) / 2;
	}), _ = /* @__PURE__ */ M(() => {
		if (t.width != null) return t.width;
		let e = F(h) ? n.xScale : n.yScale;
		return Q(e) ? e.bandwidth() * .6 : 20;
	}), v = /* @__PURE__ */ M(() => F(_) * i()), y = /* @__PURE__ */ M(() => F(h) ? n.yScale : n.xScale), b = /* @__PURE__ */ M(() => F(l) == null ? 0 : F(y)(F(l))), x = /* @__PURE__ */ M(() => F(u) == null ? 0 : F(y)(F(u))), S = /* @__PURE__ */ M(() => F(d) == null ? 0 : F(y)(F(d))), C = /* @__PURE__ */ M(() => F(f) == null ? 0 : F(y)(F(f))), w = /* @__PURE__ */ M(() => F(p) == null ? 0 : F(y)(F(p))), T = (e) => {
		t.onpointerenter?.(e), t.tooltip && n.tooltip.show(e, t.data);
	}, ee = (e) => {
		t.onpointermove?.(e), t.tooltip && n.tooltip.show(e, t.data);
	}, E = (e) => {
		t.onpointerleave?.(e), t.tooltip && n.tooltip.hide();
	};
	var D = B(), O = I(D), te = (e) => {
		var n = B();
		G(I(n), () => t.Group, (e, n) => {
			n(e, {
				class: "lc-boxplot",
				get opacity() {
					return t.opacity;
				},
				onpointerenter: T,
				onpointermove: ee,
				onpointerleave: E,
				children: (e, n) => {
					var r = B(), i = I(r), c = (e) => {
						var n = zj(), r = I(n);
						{
							let e = /* @__PURE__ */ M(() => W("lc-boxplot-whisker", t.class));
							G(r, () => t.Line, (n, r) => {
								r(n, {
									get x1() {
										return F(g);
									},
									get y1() {
										return F(b);
									},
									get x2() {
										return F(g);
									},
									get y2() {
										return F(x);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return F(e);
									}
								});
							});
						}
						var i = L(r, 2);
						{
							let e = /* @__PURE__ */ M(() => W("lc-boxplot-whisker", t.class));
							G(i, () => t.Line, (n, r) => {
								r(n, {
									get x1() {
										return F(g);
									},
									get y1() {
										return F(C);
									},
									get x2() {
										return F(g);
									},
									get y2() {
										return F(w);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return F(e);
									}
								});
							});
						}
						var c = L(i, 2);
						{
							let e = /* @__PURE__ */ M(() => F(g) - F(v) / 2), n = /* @__PURE__ */ M(() => F(g) + F(v) / 2), r = /* @__PURE__ */ M(() => W("lc-boxplot-cap", t.class));
							G(c, () => t.Line, (i, a) => {
								a(i, {
									get x1() {
										return F(e);
									},
									get y1() {
										return F(b);
									},
									get x2() {
										return F(n);
									},
									get y2() {
										return F(b);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return F(r);
									}
								});
							});
						}
						var l = L(c, 2);
						{
							let e = /* @__PURE__ */ M(() => F(g) - F(v) / 2), n = /* @__PURE__ */ M(() => F(g) + F(v) / 2), r = /* @__PURE__ */ M(() => W("lc-boxplot-cap", t.class));
							G(l, () => t.Line, (i, a) => {
								a(i, {
									get x1() {
										return F(e);
									},
									get y1() {
										return F(w);
									},
									get x2() {
										return F(n);
									},
									get y2() {
										return F(w);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return F(r);
									}
								});
							});
						}
						var u = L(l, 2);
						{
							let e = /* @__PURE__ */ M(() => F(g) - F(_) / 2), n = /* @__PURE__ */ M(() => Math.min(F(x), F(C))), r = /* @__PURE__ */ M(() => Math.abs(F(C) - F(x))), i = /* @__PURE__ */ M(() => W("lc-boxplot-box", t.class));
							G(u, () => t.Rect, (o, c) => {
								c(o, {
									get x() {
										return F(e);
									},
									get y() {
										return F(n);
									},
									get width() {
										return F(_);
									},
									get height() {
										return F(r);
									},
									get fill() {
										return t.fill;
									},
									get fillOpacity() {
										return t.fillOpacity;
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get rx() {
										return a();
									},
									get class() {
										return F(i);
									}
								});
							});
						}
						var d = L(u, 2);
						{
							let e = /* @__PURE__ */ M(() => F(g) - F(_) / 2), n = /* @__PURE__ */ M(() => F(g) + F(_) / 2), r = /* @__PURE__ */ M(() => s() * 2), i = /* @__PURE__ */ M(() => W("lc-boxplot-median", t.class));
							G(d, () => t.Line, (a, o) => {
								o(a, {
									get x1() {
										return F(e);
									},
									get y1() {
										return F(S);
									},
									get x2() {
										return F(n);
									},
									get y2() {
										return F(S);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return F(r);
									},
									get class() {
										return F(i);
									}
								});
							});
						}
						Fs(L(d, 2), 17, () => F(m), ks, (e, n) => {
							var r = B(), i = I(r);
							{
								let e = /* @__PURE__ */ M(() => F(y)(F(n))), r = /* @__PURE__ */ M(() => W("lc-boxplot-outlier", t.class));
								G(i, () => t.Circle, (n, i) => {
									i(n, {
										get cx() {
											return F(g);
										},
										get cy() {
											return F(e);
										},
										get r() {
											return o();
										},
										get stroke() {
											return t.stroke;
										},
										get strokeWidth() {
											return s();
										},
										get class() {
											return F(r);
										}
									});
								});
							}
							V(e, r);
						}), V(e, n);
					}, l = (e) => {
						var n = zj(), r = I(n);
						{
							let e = /* @__PURE__ */ M(() => W("lc-boxplot-whisker", t.class));
							G(r, () => t.Line, (n, r) => {
								r(n, {
									get x1() {
										return F(b);
									},
									get y1() {
										return F(g);
									},
									get x2() {
										return F(x);
									},
									get y2() {
										return F(g);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return F(e);
									}
								});
							});
						}
						var i = L(r, 2);
						{
							let e = /* @__PURE__ */ M(() => W("lc-boxplot-whisker", t.class));
							G(i, () => t.Line, (n, r) => {
								r(n, {
									get x1() {
										return F(C);
									},
									get y1() {
										return F(g);
									},
									get x2() {
										return F(w);
									},
									get y2() {
										return F(g);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return F(e);
									}
								});
							});
						}
						var c = L(i, 2);
						{
							let e = /* @__PURE__ */ M(() => F(g) - F(v) / 2), n = /* @__PURE__ */ M(() => F(g) + F(v) / 2), r = /* @__PURE__ */ M(() => W("lc-boxplot-cap", t.class));
							G(c, () => t.Line, (i, a) => {
								a(i, {
									get x1() {
										return F(b);
									},
									get y1() {
										return F(e);
									},
									get x2() {
										return F(b);
									},
									get y2() {
										return F(n);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return F(r);
									}
								});
							});
						}
						var l = L(c, 2);
						{
							let e = /* @__PURE__ */ M(() => F(g) - F(v) / 2), n = /* @__PURE__ */ M(() => F(g) + F(v) / 2), r = /* @__PURE__ */ M(() => W("lc-boxplot-cap", t.class));
							G(l, () => t.Line, (i, a) => {
								a(i, {
									get x1() {
										return F(w);
									},
									get y1() {
										return F(e);
									},
									get x2() {
										return F(w);
									},
									get y2() {
										return F(n);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return F(r);
									}
								});
							});
						}
						var u = L(l, 2);
						{
							let e = /* @__PURE__ */ M(() => Math.min(F(x), F(C))), n = /* @__PURE__ */ M(() => F(g) - F(_) / 2), r = /* @__PURE__ */ M(() => Math.abs(F(C) - F(x))), i = /* @__PURE__ */ M(() => W("lc-boxplot-box", t.class));
							G(u, () => t.Rect, (o, c) => {
								c(o, {
									get x() {
										return F(e);
									},
									get y() {
										return F(n);
									},
									get width() {
										return F(r);
									},
									get height() {
										return F(_);
									},
									get fill() {
										return t.fill;
									},
									get fillOpacity() {
										return t.fillOpacity;
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get rx() {
										return a();
									},
									get class() {
										return F(i);
									}
								});
							});
						}
						var d = L(u, 2);
						{
							let e = /* @__PURE__ */ M(() => F(g) - F(_) / 2), n = /* @__PURE__ */ M(() => F(g) + F(_) / 2), r = /* @__PURE__ */ M(() => s() * 2), i = /* @__PURE__ */ M(() => W("lc-boxplot-median", t.class));
							G(d, () => t.Line, (a, o) => {
								o(a, {
									get x1() {
										return F(S);
									},
									get y1() {
										return F(e);
									},
									get x2() {
										return F(S);
									},
									get y2() {
										return F(n);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return F(r);
									},
									get class() {
										return F(i);
									}
								});
							});
						}
						Fs(L(d, 2), 17, () => F(m), ks, (e, n) => {
							var r = B(), i = I(r);
							{
								let e = /* @__PURE__ */ M(() => F(y)(F(n))), r = /* @__PURE__ */ M(() => W("lc-boxplot-outlier", t.class));
								G(i, () => t.Circle, (n, i) => {
									i(n, {
										get cx() {
											return F(e);
										},
										get cy() {
											return F(g);
										},
										get r() {
											return o();
										},
										get stroke() {
											return t.stroke;
										},
										get strokeWidth() {
											return s();
										},
										get class() {
											return F(r);
										}
									});
								});
							}
							V(e, r);
						}), V(e, n);
					};
					U(i, (e) => {
						F(h) ? e(c) : e(l, -1);
					}), V(e, r);
				},
				$$slots: { default: !0 }
			});
		}), V(e, n);
	};
	U(O, (e) => {
		F(l) != null && F(u) != null && F(d) != null && F(f) != null && F(p) != null && e(te);
	}), V(e, D), A();
}
R(), z(), Y(), I0(), BD(), Rw(), hT();
var Vj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Hj(e, t) {
	let n = /* @__PURE__ */ K(t, Vj);
	Bj(e, q({
		get Group() {
			return N0;
		},
		get Rect() {
			return ID;
		},
		get Line() {
			return Nw;
		},
		get Circle() {
			return fT;
		}
	}, () => n));
}
R(), z(), Y(), z0(), XD(), ST(), OT();
var Uj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Wj(e, t) {
	let n = /* @__PURE__ */ K(t, Uj);
	Bj(e, q({
		get Group() {
			return L0;
		},
		get Rect() {
			return JD;
		},
		get Line() {
			return bT;
		},
		get Circle() {
			return ET;
		}
	}, () => n));
}
R(), z(), Y(), R1();
var Gj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Kj(e, t) {
	k(t, !0);
	let n = P1(), r = /* @__PURE__ */ K(t, Gj);
	var i = B(), a = I(i), o = (e) => {
		Hj(e, q(() => r));
	}, s = (e) => {
		Wj(e, q(() => r));
	};
	U(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" && e(s, 1);
	}), V(e, i), A();
}
// src/lib/benchData.js
var qj = {
	schema_version: 2,
	headline: {
		max: 17.115335096064296,
		median: 6.052517440873697,
		geomean: 5.507404741052248
	},
	shapes: [
		{
			kind: 1,
			name: "single hop: one customer's orders",
			label: "Single hop",
			rows: 400,
			pg_p50: 1.027022022753954,
			pg_p95: 1.2942927889525886,
			neo_p50: 8.711985021363944,
			neo_p95: 9.770433010999113,
			ratio: 8.482763590602277
		},
		{
			kind: 2,
			name: "join-table hop: an order's products (quantity >= 2)",
			label: "Join-table hop",
			rows: 1,
			pg_p50: .8134390227496624,
			pg_p95: 1.1527813971042633,
			neo_p50: 2.7049650088883936,
			neo_p95: 3.619030641857534,
			ratio: 3.3253445350394166
		},
		{
			kind: 3,
			name: "inferred A-C-B: products bought by one country",
			label: "Inferred A-C-B",
			rows: 2e3,
			pg_p50: 32.43133099749684,
			pg_p95: 42.44001960614696,
			neo_p50: 51.827415998559445,
			neo_p95: 69.5916295866482,
			ratio: 1.5980662650743398
		},
		{
			kind: 4,
			name: "untyped walk: depth 3 from one customer",
			label: "Untyped walk",
			rows: 664,
			pg_p50: 4.510576953180134,
			pg_p95: 5.435048777144401,
			neo_p50: 77.20003603026271,
			neo_p95: 113.35524461464956,
			ratio: 17.115335096064296
		},
		{
			kind: 5,
			name: "property filter: one category under a price bound",
			label: "Property filter",
			rows: 95,
			pg_p50: .5319879855960608,
			pg_p95: .5832369904965162,
			neo_p50: 2.8572180308401585,
			neo_p95: 3.4471973660402,
			ratio: 5.370831876285357
		},
		{
			kind: 6,
			name: "paging: 20 customers by key, SKIP/LIMIT",
			label: "Paging",
			rows: 20,
			pg_p50: .37748401518911123,
			pg_p95: .4733904032036661,
			neo_p50: 2.54205398960039,
			neo_p95: 3.2523511908948417,
			ratio: 6.734203005462037
		}
	],
	hero: [
		{
			kind: 4,
			name: "untyped walk: depth 3 from one customer",
			label: "Untyped walk",
			rows: 664,
			pg_p50: 4.510576953180134,
			pg_p95: 5.435048777144401,
			neo_p50: 77.20003603026271,
			neo_p95: 113.35524461464956,
			ratio: 17.115335096064296
		},
		{
			kind: 1,
			name: "single hop: one customer's orders",
			label: "Single hop",
			rows: 400,
			pg_p50: 1.027022022753954,
			pg_p95: 1.2942927889525886,
			neo_p50: 8.711985021363944,
			neo_p95: 9.770433010999113,
			ratio: 8.482763590602277
		},
		{
			kind: 6,
			name: "paging: 20 customers by key, SKIP/LIMIT",
			label: "Paging",
			rows: 20,
			pg_p50: .37748401518911123,
			pg_p95: .4733904032036661,
			neo_p50: 2.54205398960039,
			neo_p95: 3.2523511908948417,
			ratio: 6.734203005462037
		},
		{
			kind: 5,
			name: "property filter: one category under a price bound",
			label: "Property filter",
			rows: 95,
			pg_p50: .5319879855960608,
			pg_p95: .5832369904965162,
			neo_p50: 2.8572180308401585,
			neo_p95: 3.4471973660402,
			ratio: 5.370831876285357
		},
		{
			kind: 2,
			name: "join-table hop: an order's products (quantity >= 2)",
			label: "Join-table hop",
			rows: 1,
			pg_p50: .8134390227496624,
			pg_p95: 1.1527813971042633,
			neo_p50: 2.7049650088883936,
			neo_p95: 3.619030641857534,
			ratio: 3.3253445350394166
		},
		{
			kind: 3,
			name: "inferred A-C-B: products bought by one country",
			label: "Inferred A-C-B",
			rows: 2e3,
			pg_p50: 32.43133099749684,
			pg_p95: 42.44001960614696,
			neo_p50: 51.827415998559445,
			neo_p95: 69.5916295866482,
			ratio: 1.5980662650743398
		}
	],
	box: [
		{
			category: "1:postgres",
			kind: 1,
			label: "Single hop",
			engine: "PostgreSQL",
			engineKey: "postgres",
			rows: 400,
			min: .7320369477383792,
			q1: .9413379593752325,
			median: 1.027022022753954,
			q3: 1.0818400187417865,
			max: 1.1873079929500818,
			outliers: [
				.6616799510084093,
				.6807700265198946,
				.7128590368665755,
				1.3210389879532158,
				1.331136969383806
			],
			samples: 25
		},
		{
			category: "1:neo4j",
			kind: 1,
			label: "Single hop",
			engine: "Neo4j",
			engineKey: "neo4j",
			rows: 400,
			min: 6.593777041416615,
			q1: 7.161771995015442,
			median: 8.711985021363944,
			q3: 9.104448021389544,
			max: 10.342512978240848,
			outliers: [],
			samples: 25
		},
		{
			category: "2:postgres",
			kind: 2,
			label: "Join-table hop",
			engine: "PostgreSQL",
			engineKey: "postgres",
			rows: 1,
			min: .7281569996848702,
			q1: .7662019925191998,
			median: .8134390227496624,
			q3: .8798569906502962,
			max: .9946019854396582,
			outliers: [
				1.070188998710364,
				1.0945660178549588,
				1.1214190162718296,
				1.1606219923123717,
				1.2373290373943746
			],
			samples: 25
		},
		{
			category: "2:neo4j",
			kind: 2,
			label: "Join-table hop",
			engine: "Neo4j",
			engineKey: "neo4j",
			rows: 1,
			min: 2.3568879696540534,
			q1: 2.481554984115064,
			median: 2.7049650088883936,
			q3: 3.2493670005351305,
			max: 3.6487140459939837,
			outliers: [6.260414025746286],
			samples: 25
		},
		{
			category: "3:postgres",
			kind: 3,
			label: "Inferred A-C-B",
			engine: "PostgreSQL",
			engineKey: "postgres",
			rows: 2e3,
			min: 31.46848495816812,
			q1: 32.00574399670586,
			median: 32.43133099749684,
			q3: 35.799126024357975,
			max: 41.37768200598657,
			outliers: [
				41.65737400762737,
				41.660182003397495,
				42.63497900683433,
				47.90124495048076
			],
			samples: 25
		},
		{
			category: "3:neo4j",
			kind: 3,
			label: "Inferred A-C-B",
			engine: "Neo4j",
			engineKey: "neo4j",
			rows: 2e3,
			min: 49.31025695987046,
			q1: 50.484962994232774,
			median: 51.827415998559445,
			q3: 58.28610004391521,
			max: 67.94581998838112,
			outliers: [70.00308198621497, 79.743693000637],
			samples: 25
		},
		{
			category: "4:postgres",
			kind: 4,
			label: "Untyped walk",
			engine: "PostgreSQL",
			engineKey: "postgres",
			rows: 664,
			min: 4.138490010518581,
			q1: 4.411046975292265,
			median: 4.510576953180134,
			q3: 4.650420974940062,
			max: 4.714581998996437,
			outliers: [
				5.07827999535948,
				5.099105997942388,
				5.2397800027392805,
				5.483865970745683,
				5.611677013803273
			],
			samples: 25
		},
		{
			category: "4:neo4j",
			kind: 4,
			label: "Untyped walk",
			engine: "Neo4j",
			engineKey: "neo4j",
			rows: 664,
			min: 54.34025498107076,
			q1: 58.9848340023309,
			median: 77.20003603026271,
			q3: 90.83448903402314,
			max: 117.87847604136914,
			outliers: [],
			samples: 25
		},
		{
			category: "5:postgres",
			kind: 5,
			label: "Property filter",
			engine: "PostgreSQL",
			engineKey: "postgres",
			rows: 95,
			min: .5221709725446999,
			q1: .5272249691188335,
			median: .5319879855960608,
			q3: .5528110195882618,
			max: .5847089923918247,
			outliers: [.6934960256330669],
			samples: 25
		},
		{
			category: "5:neo4j",
			kind: 5,
			label: "Property filter",
			engine: "Neo4j",
			engineKey: "neo4j",
			rows: 95,
			min: 2.6502310065552592,
			q1: 2.729864965658635,
			median: 2.8572180308401585,
			q3: 3.0936640105210245,
			max: 3.4615639597177505,
			outliers: [5.0323609611950815],
			samples: 25
		},
		{
			category: "6:postgres",
			kind: 6,
			label: "Paging",
			engine: "PostgreSQL",
			engineKey: "postgres",
			rows: 20,
			min: .3283830010332167,
			q1: .3557350137270987,
			median: .37748401518911123,
			q3: .39848702726885676,
			max: .4404200008139014,
			outliers: [.4816330038011074, .5241329781711102],
			samples: 25
		},
		{
			category: "6:neo4j",
			kind: 6,
			label: "Paging",
			engine: "Neo4j",
			engineKey: "neo4j",
			rows: 20,
			min: 2.3490680032409728,
			q1: 2.4557910510338843,
			median: 2.54205398960039,
			q3: 2.6896780473180115,
			max: 2.8845859924331307,
			outliers: [
				3.1130199786275625,
				3.287183993961662,
				5.762589978985488
			],
			samples: 25
		}
	],
	ingest: {
		PostgreSQL: {
			raw_seconds: 8.780620336008724,
			raw_label: "8.781"
		},
		Neo4j: {
			raw_seconds: 26.78567255398957,
			raw_label: "26.786"
		}
	}
};
// src/lib/format.js
function Jj(e) {
	return `${e.toFixed(1)}×`;
}
function Yj(e) {
	return e >= 100 ? Math.round(e).toString() : e >= 10 ? e.toFixed(1) : e.toFixed(2);
}
// src/lib/logScale.js
var Xj = [
	.1,
	1,
	10,
	100,
	1e3,
	1e4
];
function Zj(e) {
	return e >= 1e3 ? `${e / 1e3}k` : `${e}`;
}
function Qj() {
	let e = [1, 100], t = [0, 1], n = (n) => {
		let [r, i] = e, [a, o] = t, s = Math.log(r), c = Math.log(i) - s;
		return c === 0 ? a : a + (Math.log(n) - s) / c * (o - a);
	};
	return n.domain = (t) => t === void 0 ? [...e] : (e = [...t], n), n.range = (e) => e === void 0 ? [...t] : (t = [...e], n), n.copy = () => {
		let n = Qj();
		return n.domain(e), n.range(t), n;
	}, n.invert = (n) => {
		let [r, i] = e, [a, o] = t, s = Math.log(r), c = Math.log(i) - s;
		return c === 0 || o === a ? r : Math.exp(s + (n - a) / (o - a) * c);
	}, n.ticks = () => {
		let [t, n] = e, r = Math.min(t, n), i = Math.max(t, n), a = Xj.filter((e) => e >= r && e <= i);
		return a.length > 0 ? a : [r];
	}, n.tickFormat = () => (e) => Zj(e), n.nice = () => n, n;
}
// src/lib/theme.svelte.js
Y();
var $j = Object.freeze({
	surface: "#ffffff",
	text: "#1f2937",
	grid: "#e5e7eb",
	muted: "#4b5563",
	postgres: "#4f46e5",
	neo4j: "#ea580c",
	error: "#b91c1c",
	tipBackground: "#ffffff",
	tipBorder: "#e5e7eb"
}), eM = Object.freeze({
	surface: "#0f172a",
	text: "#e5e7eb",
	grid: "#334155",
	muted: "#94a3b8",
	postgres: "#818cf8",
	neo4j: "#fb923c",
	error: "#fca5a5",
	tipBackground: "#0f172a",
	tipBorder: "#334155"
}), tM = typeof window < "u" && typeof window.matchMedia == "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null, nM = tM?.matches ?? !1, rM = null;
function iM() {
	let e = typeof document > "u" ? null : document.documentElement, t = typeof document > "u" ? null : document.body;
	return e?.dataset.mdColorScheme || t?.dataset.mdColorScheme || null;
}
function aM(e) {
	let t = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)$/.exec(e ?? "");
	return !t || t[4] !== void 0 && Number(t[4]) < .5 ? null : [
		Number(t[1]),
		Number(t[2]),
		Number(t[3])
	];
}
function oM() {
	if (typeof document > "u" || !document.body) return null;
	let e = aM(getComputedStyle(document.body).backgroundColor);
	if (e === null) return null;
	let [t, n, r] = e;
	return .2126 * t + .7152 * n + .0722 * r < 128;
}
function sM() {
	if (rM === "light" || rM === "dark") return rM;
	let e = iM();
	return e === "slate" ? "dark" : e === "default" ? oM() ?? nM ? "dark" : "light" : nM ? "dark" : "light";
}
var cM = /* @__PURE__ */ N(Gi(sM()));
function lM() {
	P(cM, sM(), !0);
}
if (typeof document < "u") {
	let e = new MutationObserver(() => {
		rM = null, lM();
	});
	for (let t of [document.documentElement, document.body]) t && e.observe(t, {
		attributes: !0,
		attributeFilter: ["data-md-color-scheme"]
	});
	document.readyState === "loading" && document.addEventListener("DOMContentLoaded", lM, { once: !0 });
}
tM?.addEventListener("change", (e) => {
	nM = e.matches, lM();
}), typeof window < "u" && window.addEventListener("message", (e) => {
	let t = e.data?.scheme;
	(t === "light" || t === "dark") && (rM = t, lM());
});
function uM() {
	return F(cM) === "dark" ? eM : $j;
}
function dM(e) {
	return [
		`--c2s-surface:${e.surface}`,
		`--c2s-text:${e.text}`,
		`--c2s-muted:${e.muted}`,
		`--c2s-grid:${e.grid}`,
		`--c2s-error:${e.error}`,
		`--c2s-tip-background:${e.tipBackground}`,
		`--c2s-tip-border:${e.tipBorder}`
	].join(";");
}
// src/lib/validate.js
var fM = [
	"min",
	"q1",
	"median",
	"q3",
	"max"
];
function pM(e) {
	return typeof e == "number" && Number.isFinite(e);
}
function mM(e) {
	if (!Array.isArray(e)) return "the published box data is missing";
	if (e.length !== 12) return `expected 12 boxes (two per shape), found ${e.length}`;
	for (let t of e) {
		let e = `box ${t?.category ?? "(no category)"}`;
		if (!t || typeof t != "object") return `${e} is not an object`;
		for (let n of fM) if (!pM(t[n])) return `${e} has no finite ${n}`;
		if (!(t.min <= t.q1 && t.q1 <= t.median && t.median <= t.q3 && t.q3 <= t.max)) return `${e} is not ordered min <= q1 <= median <= q3 <= max`;
		if (!Array.isArray(t.outliers)) return `${e} has no outlier list`;
	}
	return null;
}
function hM(e, t) {
	if (!Array.isArray(e)) return "the published hero data is missing";
	if (e.length !== 6) return `expected 6 bars (one per shape), found ${e.length}`;
	for (let t of e) {
		let e = `bar ${t?.label ?? "(no label)"}`;
		if (!t || typeof t != "object") return `${e} is not an object`;
		if (!pM(t.ratio) || t.ratio <= 0) return `${e} has no positive ratio`;
		if (typeof t.label != "string" || t.label.length === 0) return `${e} has no label`;
		if (!pM(t.pg_p50) || !pM(t.neo_p50)) return `${e} has no finite p50 pair`;
	}
	return !pM(t?.max) || !pM(t?.median) ? "the headline has no finite maximum and median" : null;
}
R(), z(), Y(), FS();
var gM = /* @__PURE__ */ To("<p class=\"c2s-error\" role=\"alert\"> </p>"), _M = /* @__PURE__ */ To("<!> <!> <!> <!> <!>", 1), vM = /* @__PURE__ */ To("<p class=\"c2s-tip__title\"> </p> <div class=\"c2s-tip__row\"><span>Engine</span> <strong> </strong></div> <div class=\"c2s-tip__row\"><span>Median</span> <strong> </strong></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>Quartiles</span> <span> </span></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>Whiskers</span> <span> </span></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>Outliers</span> <span> </span></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>Rows returned</span> <span> </span></div>", 1), yM = /* @__PURE__ */ To("<!> <!>", 1), bM = /* @__PURE__ */ To("<p class=\"c2s-placeholder\" role=\"status\">Chart has no size yet; it will draw as soon as the page gives it one.</p>"), xM = /* @__PURE__ */ To("<div class=\"chart svelte-1nsn20p\"><!></div>"), SM = /* @__PURE__ */ To("<div class=\"frame svelte-1nsn20p\"><p class=\"title svelte-1nsn20p\">End-to-end latency by query shape</p> <p class=\"subtitle svelte-1nsn20p\">25 timed runs per box · box = quartiles, whisker = 1.5×IQR, dot = outlier · log ms, lower is\n    better · number = median</p> <p class=\"legend svelte-1nsn20p\"><span class=\"legend__item svelte-1nsn20p\"><span class=\"legend__swatch svelte-1nsn20p\"></span>PostgreSQL</span> <span class=\"legend__item svelte-1nsn20p\"><span class=\"legend__swatch svelte-1nsn20p\"></span>Neo4j</span></p> <!></div>"), CM = {
	hash: "svelte-1nsn20p",
	code: ".frame.svelte-1nsn20p {box-sizing:border-box;display:flex;flex-direction:column;gap:2px;width:100%;height:100%;padding:10px 12px 8px;background:var(--c2s-surface);color:var(--c2s-text);border-radius:8px;overflow:hidden;}.title.svelte-1nsn20p {margin:0;font-size:15px;font-weight:650;line-height:1.25;letter-spacing:-0.01em;}.subtitle.svelte-1nsn20p {margin:0;font-size:11px;line-height:1.3;color:var(--c2s-muted);}.legend.svelte-1nsn20p {display:flex;flex-wrap:wrap;align-items:center;gap:0 12px;margin:0 0 2px;font-size:10.5px;line-height:1.3;color:var(--c2s-muted);}.legend__item.svelte-1nsn20p {display:inline-flex;align-items:center;gap:4px;white-space:nowrap;}.legend__swatch.svelte-1nsn20p {width:10px;height:10px;border-radius:2px;flex:none;}.chart.svelte-1nsn20p {position:relative;flex:1 1 auto;min-width:0;min-height:0;width:100%;}.chart.svelte-1nsn20p .lc-root-container {width:100%;}"
};
function wM(e, t) {
	k(t, !0), cc(e, CM);
	let n = /* @__PURE__ */ N(0), r = /* @__PURE__ */ N(0), i = Array.isArray(qj?.box) ? qj.box : [], a = mM(qj?.box);
	a && console.error(`c2s-boxplot: ${a}`);
	let o = i.map((e) => e.category), s = .2, c = new Map(i.map((e) => [e.category, e.engineKey === "postgres" ? e.label : ""])), l = Qj(), u = [.25, 200], d = /* @__PURE__ */ M(uM), f = /* @__PURE__ */ M(() => F(n) > 0 && F(n) < 430), p = /* @__PURE__ */ M(() => F(f) ? 9.5 : 10.5), m = /* @__PURE__ */ M(() => ({
		top: 6,
		right: F(f) ? 36 : 48,
		bottom: 32,
		left: F(f) ? 78 : 112
	})), h = /* @__PURE__ */ M(() => Math.max(0, F(r) - F(m).top - F(m).bottom) / (2 * (o.length + s))), g = (e) => c.get(String(e)) ?? "", _ = (e) => {
		let t = i.find((t) => t.category === String(e));
		return t ? Yj(t.median) : "";
	};
	var v = SM(), y = L(na(v), 4), b = na(y), x = na(b);
	ye(), ve(b);
	var S = L(b, 2), C = na(S);
	ye(), ve(S), ve(y);
	var w = L(y, 2), T = (e) => {
		var t = gM(), n = ra(t);
		_r(() => Lo(n, `Chart failed to render: ${a ?? ""}.`)), V(e, t);
	}, ee = (e) => {
		var t = xM(), a = na(t), c = (e) => {
			Dj(e, {
				get data() {
					return i;
				},
				x: "median",
				y: "category",
				valueAxis: "x",
				get xScale() {
					return l;
				},
				get xDomain() {
					return u;
				},
				get yDomain() {
					return o;
				},
				get width() {
					return F(n);
				},
				get height() {
					return F(r);
				},
				get padding() {
					return F(m);
				},
				bandPadding: s,
				axis: !1,
				grid: !1,
				rule: !1,
				labels: !1,
				points: !1,
				highlight: !1,
				children: (e, t) => {
					var n = yM(), r = I(n);
					gA(r, {
						children: (e, t) => {
							var n = _M(), r = I(n);
							{
								let e = /* @__PURE__ */ M(() => ({
									stroke: F(d).grid,
									strokeWidth: 1
								}));
								GA(r, { get x() {
									return F(e);
								} });
							}
							var a = L(r, 2);
							Fs(a, 17, () => i, (e) => e.category, (e, t) => {
								{
									let n = /* @__PURE__ */ M(() => F(f) ? 2 : 2.5), r = /* @__PURE__ */ M(() => F(t).engineKey === "postgres" ? F(d).postgres : F(d).neo4j), i = /* @__PURE__ */ M(() => F(t).engineKey === "postgres" ? F(d).postgres : F(d).neo4j);
									Kj(e, {
										get data() {
											return F(t);
										},
										min: "min",
										q1: "q1",
										median: "median",
										q3: "q3",
										max: "max",
										outliers: "outliers",
										capWidth: .5,
										radius: 2,
										get outlierRadius() {
											return F(n);
										},
										get fill() {
											return F(r);
										},
										fillOpacity: .9,
										get stroke() {
											return F(i);
										},
										strokeWidth: 1.1,
										tooltip: !0
									});
								}
							});
							var o = L(a, 2);
							{
								let e = /* @__PURE__ */ M(() => ({
									fontSize: F(f) ? 9 : 10,
									fill: F(d).text,
									dx: 2
								}));
								$T(o, {
									placement: "right",
									tickLength: 0,
									tickMarks: !1,
									format: _,
									get tickLabelProps() {
										return F(e);
									}
								});
							}
							var s = L(o, 2);
							{
								let e = /* @__PURE__ */ M(() => ({
									fontSize: F(p),
									fill: F(d).text,
									dy: F(h)
								}));
								$T(s, {
									placement: "left",
									tickLength: 0,
									tickMarks: !1,
									format: g,
									get tickLabelProps() {
										return F(e);
									}
								});
							}
							var c = L(s, 2);
							{
								let e = /* @__PURE__ */ M(() => ({
									fontSize: F(f) ? 9.5 : 10.5,
									fill: F(d).muted
								})), t = /* @__PURE__ */ M(() => ({
									fontSize: F(p),
									fill: F(d).text
								}));
								$T(c, {
									placement: "bottom",
									label: "ms, log scale · lower is better",
									get labelProps() {
										return F(e);
									},
									get tickLabelProps() {
										return F(t);
									},
									tickLength: 3
								});
							}
							V(e, n);
						},
						$$slots: { default: !0 }
					});
					var a = L(r, 2);
					{
						let e = (e, t) => {
							let n = () => (t?.()).data;
							var r = vM(), i = I(r), a = ra(i, !0), o = L(i, 2), s = ra(L(na(o), 2), !0);
							ve(o);
							var c = L(o, 2), l = ra(L(na(c), 2));
							ve(c);
							var u = L(c, 2), d = ra(L(na(u), 2));
							ve(u);
							var f = L(u, 2), p = ra(L(na(f), 2));
							ve(f);
							var m = L(f, 2), h = ra(L(na(m), 2));
							ve(m);
							var g = L(m, 2), _ = ra(L(na(g), 2), !0);
							ve(g), _r((e, t, r, i, o) => {
								Lo(a, n().label), Lo(s, n().engine), Lo(l, `${e ?? ""} ms`), Lo(d, `${t ?? ""} – ${r ?? ""} ms`), Lo(p, `${i ?? ""} – ${o ?? ""} ms`), Lo(h, `${n().outliers.length ?? ""} of ${n().samples ?? ""} runs`), Lo(_, n().rows);
							}, [
								() => n().median.toFixed(3),
								() => n().q1.toFixed(3),
								() => n().q3.toFixed(3),
								() => n().min.toFixed(3),
								() => n().max.toFixed(3)
							]), V(e, r);
						};
						G(a, () => MS, (t, n) => {
							n(t, {
								portal: !1,
								variant: "none",
								classes: { content: "c2s-tip" },
								children: e,
								$$slots: { default: !0 }
							});
						});
					}
					V(e, n);
				},
				$$slots: { default: !0 }
			});
		}, v = (e) => {
			V(e, bM());
		};
		U(a, (e) => {
			F(n) > 0 && F(r) > 0 ? e(c) : e(v, -1);
		}), ve(t), Zc(t, "clientWidth", (e) => P(n, e)), Zc(t, "clientHeight", (e) => P(r, e)), V(e, t);
	};
	U(w, (e) => {
		a ? e(T) : e(ee, -1);
	}), ve(v), _r((e) => {
		_c(v, e), _c(x, `background:${F(d).postgres}`), _c(C, `background:${F(d).neo4j}`);
	}, [() => dM(F(d))]), V(e, v), A();
}
customElements.define("c2s-boxplot", Cl(wM, {}, [], [])), R(), z(), Y(), gE(), Sk(), FS();
var TM = /* @__PURE__ */ To("<p class=\"subtitle svelte-1xkw4xl\"> </p>"), EM = /* @__PURE__ */ To("<p class=\"c2s-error\" role=\"alert\"> </p>"), DM = /* @__PURE__ */ To("<!> <!> <!> <!> <!> <!>", 1), OM = /* @__PURE__ */ To("<p class=\"c2s-tip__title\"> </p> <div class=\"c2s-tip__row\"><span>Faster</span> <strong> </strong></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>PostgreSQL p50</span> <span> </span></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>Neo4j p50</span> <span> </span></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>Rows returned</span> <span> </span></div>", 1), kM = /* @__PURE__ */ To("<!> <!>", 1), AM = /* @__PURE__ */ To("<p class=\"c2s-placeholder\" role=\"status\">Chart has no size yet; it will draw as soon as the page gives it one.</p>"), jM = /* @__PURE__ */ To("<div class=\"chart svelte-1xkw4xl\"><!></div>"), MM = /* @__PURE__ */ To("<div class=\"frame svelte-1xkw4xl\"><p class=\"title svelte-1xkw4xl\">Faster than Neo4j on every shape</p> <!> <!></div>"), NM = {
	hash: "svelte-1xkw4xl",
	code: ".frame.svelte-1xkw4xl {box-sizing:border-box;display:flex;flex-direction:column;gap:2px;width:100%;height:100%;padding:10px 12px 8px;background:var(--c2s-surface);color:var(--c2s-text);border-radius:8px;overflow:hidden;}.title.svelte-1xkw4xl {margin:0;font-size:15px;font-weight:650;line-height:1.25;letter-spacing:-0.01em;}.subtitle.svelte-1xkw4xl {margin:0 0 2px;font-size:11.5px;line-height:1.3;color:var(--c2s-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.chart.svelte-1xkw4xl {position:relative;flex:1 1 auto;min-width:0;min-height:0;width:100%;}.chart.svelte-1xkw4xl .lc-root-container {width:100%;}"
};
function PM(e, t) {
	k(t, !0), cc(e, NM);
	let n = /* @__PURE__ */ N(0), r = /* @__PURE__ */ N(0), i = Array.isArray(qj?.hero) ? qj.hero : [], a = hM(qj?.hero, qj?.headline);
	a && console.error(`c2s-speedup: ${a}`);
	let o = i.map((e) => e.label), s = i[0]?.ratio ?? 1, c = Math.max(5, Math.ceil(s / 5) * 5), l = a ? "" : `up to ${Jj(qj.headline.max)} · median ${Jj(qj.headline.median)}`, u = /* @__PURE__ */ M(uM), d = /* @__PURE__ */ M(() => F(n) > 0 && F(n) < 430), f = /* @__PURE__ */ M(() => F(d) ? 10 : 11), p = /* @__PURE__ */ M(() => F(d) ? 92 : 124);
	var m = MM(), h = L(na(m), 2), g = (e) => {
		var t = TM(), n = ra(t);
		_r(() => Lo(n, `${l} · higher is better`)), V(e, t);
	};
	U(h, (e) => {
		l && e(g);
	});
	var _ = L(h, 2), v = (e) => {
		var t = EM(), n = ra(t);
		_r(() => Lo(n, `Chart failed to render: ${a ?? ""}.`)), V(e, t);
	}, y = (e) => {
		var t = jM(), a = na(t), s = (e) => {
			{
				let t = /* @__PURE__ */ M(() => [0, c]), a = /* @__PURE__ */ M(() => ({
					top: 16,
					right: F(d) ? 38 : 50,
					bottom: 30,
					left: F(p)
				}));
				Dj(e, {
					get data() {
						return i;
					},
					x: "ratio",
					y: "label",
					valueAxis: "x",
					get xDomain() {
						return F(t);
					},
					get yDomain() {
						return o;
					},
					get width() {
						return F(n);
					},
					get height() {
						return F(r);
					},
					get padding() {
						return F(a);
					},
					bandPadding: .22,
					axis: !1,
					grid: !1,
					rule: !1,
					labels: !1,
					points: !1,
					highlight: !1,
					children: (e, t) => {
						var n = kM(), r = I(n);
						gA(r, {
							children: (e, t) => {
								var n = DM(), r = I(n);
								{
									let e = /* @__PURE__ */ M(() => ({
										stroke: F(u).grid,
										strokeWidth: 1
									}));
									GA(r, { get x() {
										return F(e);
									} });
								}
								var i = L(r, 2);
								{
									let e = /* @__PURE__ */ M(() => F(d) ? 2 : 3);
									Rj(i, {
										get fill() {
											return F(u).postgres;
										},
										get radius() {
											return F(e);
										}
									});
								}
								var a = L(i, 2);
								{
									let e = /* @__PURE__ */ M(() => ({
										line: {
											stroke: F(u).muted,
											opacity: .7,
											strokeWidth: 1,
											dashArray: "3 3"
										},
										label: {
											fill: F(u).muted,
											fontSize: F(d) ? 8.5 : 9.5
										}
									}));
									mE(a, {
										x: 1,
										label: "same as Neo4j",
										labelPlacement: "bottom-right",
										labelXOffset: 4,
										get props() {
											return F(e);
										}
									});
								}
								var o = L(a, 2);
								{
									let e = /* @__PURE__ */ M(() => F(d) ? 9.5 : 10.5);
									bk(o, {
										get format() {
											return Jj;
										},
										placement: "outside",
										offset: 4,
										get fontSize() {
											return F(e);
										},
										get fill() {
											return F(u).text;
										}
									});
								}
								var s = L(o, 2);
								{
									let e = /* @__PURE__ */ M(() => ({
										fontSize: F(f),
										fill: F(u).text,
										dx: -6
									}));
									$T(s, {
										placement: "left",
										tickLength: 0,
										get tickLabelProps() {
											return F(e);
										}
									});
								}
								var c = L(s, 2);
								{
									let e = /* @__PURE__ */ M(() => ({
										fontSize: F(d) ? 9.5 : 10.5,
										fill: F(u).muted
									})), t = /* @__PURE__ */ M(() => ({
										fontSize: F(f),
										fill: F(u).text
									}));
									$T(c, {
										placement: "bottom",
										label: "× faster than Neo4j",
										get labelProps() {
											return F(e);
										},
										get tickLabelProps() {
											return F(t);
										},
										tickLength: 3,
										format: (e) => `${e}×`
									});
								}
								V(e, n);
							},
							$$slots: { default: !0 }
						});
						var i = L(r, 2);
						{
							let e = (e, t) => {
								let n = () => (t?.()).data;
								var r = OM(), i = I(r), a = ra(i, !0), o = L(i, 2), s = ra(L(na(o), 2), !0);
								ve(o);
								var c = L(o, 2), l = ra(L(na(c), 2));
								ve(c);
								var u = L(c, 2), d = ra(L(na(u), 2));
								ve(u);
								var f = L(u, 2), p = ra(L(na(f), 2), !0);
								ve(f), _r((e, t, r) => {
									Lo(a, n().name), Lo(s, e), Lo(l, `${t ?? ""} ms`), Lo(d, `${r ?? ""} ms`), Lo(p, n().rows);
								}, [
									() => Jj(n().ratio),
									() => n().pg_p50.toFixed(3),
									() => n().neo_p50.toFixed(3)
								]), V(e, r);
							};
							G(i, () => MS, (t, n) => {
								n(t, {
									portal: !1,
									variant: "none",
									classes: { content: "c2s-tip" },
									children: e,
									$$slots: { default: !0 }
								});
							});
						}
						V(e, n);
					},
					$$slots: { default: !0 }
				});
			}
		}, l = (e) => {
			V(e, AM());
		};
		U(a, (e) => {
			F(n) > 0 && F(r) > 0 ? e(s) : e(l, -1);
		}), ve(t), Zc(t, "clientWidth", (e) => P(n, e)), Zc(t, "clientHeight", (e) => P(r, e)), V(e, t);
	};
	U(_, (e) => {
		a ? e(v) : e(y, -1);
	}), ve(m), _r((e) => _c(m, e), [() => dM(F(u))]), V(e, m), A();
}
customElements.define("c2s-speedup", Cl(PM, {}, [], []));
// src/elements.js
var FM = "c2s-speedup, c2s-boxplot";
function IM(e) {
	return e instanceof Element ? e.closest(FM) ?? e.querySelector(FM) : null;
}
function LM(e) {
	return IM(e.target) ?? IM(e.currentTarget) ?? document.querySelector("c2s-boxplot") ?? document.querySelector("c2s-speedup");
}
function RM(e, t) {
	let n = `Chart failed to render: ${t}`;
	if (e?.querySelector(":scope > .c2s-error")?.textContent !== n && e) {
		let t = document.createElement("p");
		t.className = "c2s-error", t.setAttribute("role", "alert"), t.textContent = n, e.append(t);
	}
}
function zM(e) {
	if (e instanceof Error) return e.message || e.name;
	if (typeof e == "string") return e;
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
window.addEventListener("error", (e) => {
	let t = zM(e.error ?? e.message ?? "unknown error");
	console.error("c2s-charts:", t), RM(LM(e), t);
}), window.addEventListener("unhandledrejection", (e) => {
	let t = zM(e.reason ?? "unhandled rejection");
	console.error("c2s-charts:", t), RM(LM(e), t);
});
export { wM as C2sBoxplot, PM as C2sSpeedup };
