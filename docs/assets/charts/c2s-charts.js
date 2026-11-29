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
}, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T, E, D, O, k, ee, te, ne = t((() => {
	r = 1 << 24, i = 1024, a = 2048, o = 4096, s = 8192, c = 16384, l = 32768, u = 1 << 25, d = 65536, f = 1 << 19, p = 1 << 20, m = 1 << 25, h = 1 << 21, g = 1 << 22, _ = 1 << 23, v = 1 << 27, y = 1 << 26, b = Symbol("$state"), x = Symbol("component"), S = Symbol("legacy props"), C = Symbol(""), w = Symbol("attributes"), T = Symbol("class"), E = Symbol("style"), D = Symbol("text"), O = Symbol("form reset"), k = new class extends Error {
		name = "StaleReactionError";
		message = "The reaction that called `getAbortSignal()` was re-run or destroyed";
	}(), ee = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml"), te = {
		fragment: 11,
		element: 1,
		text: 3,
		comment: 8
	};
})), re, ie, ae = t((() => {
	re = {}, ie = Symbol("uninitialized");
})), oe = t((() => {})), se = t((() => {})), ce = t((() => {
	oe(), se();
}));
function le() {
	console.warn("https://svelte.dev/e/derived_inert");
}
function ue(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function de() {
	console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function fe() {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
var pe = t((() => {
	ce();
}));
// node_modules/svelte/src/internal/client/dom/hydration.js
function me(e) {
	xe = e;
}
function he(e) {
	if (e === null) throw ue(), re;
	return Se = e;
}
function ge() {
	return he(/* @__PURE__ */ ea(Se));
}
function _e(e) {
	if (xe) {
		if (/* @__PURE__ */ ea(Se) !== null) throw ue(), re;
		Se = e;
	}
}
function ve(e = 1) {
	if (xe) {
		for (var t = e, n = Se; t--;) n = /* @__PURE__ */ ea(n);
		Se = n;
	}
}
function ye(e = !0) {
	for (var t = 0, n = Se;;) {
		if (da(n) === 8) {
			var r = Sa(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ ea(n);
		e && va(n), n = i;
	}
}
function be(e) {
	if (!e || da(e) !== 8) throw ue(), re;
	return Sa(e) ?? "";
}
var xe, Se, Ce = t((() => {
	ne(), ae(), pe(), Wa(), xe = !1;
}));
// node_modules/svelte/src/internal/shared/utils.js
function we(e) {
	return typeof e == "function";
}
function Te(e) {
	return typeof e?.then == "function";
}
function Ee(e) {
	for (var t = 0; t < e.length; t++) e[t]();
}
function De() {
	var e, t;
	return {
		promise: new Promise((n, r) => {
			e = n, t = r;
		}),
		resolve: e,
		reject: t
	};
}
function Oe(e, t, n = !1) {
	return e === void 0 ? n ? t() : t : e;
}
function ke(e, t) {
	var n = {};
	for (var r in e) t.includes(r) || (n[r] = e[r]);
	for (var i of Object.getOwnPropertySymbols(e)) Object.propertyIsEnumerable.call(e, i) && !t.includes(i) && (n[i] = e[i]);
	return n;
}
var Ae, je, Me, Ne, Pe, Fe, Ie, Le, Re, ze, Be, Ve, He, Ue = t((() => {
	Ae = Array.isArray, je = Array.prototype.indexOf, Me = Array.prototype.includes, Ne = Array.from, Pe = Object.keys, Fe = Object.defineProperty, Ie = Object.getOwnPropertyDescriptor, Le = Object.getOwnPropertyDescriptors, Re = Object.prototype, ze = Array.prototype, Be = Object.getPrototypeOf, Ve = Object.isExtensible, He = () => {};
}));
// node_modules/svelte/src/internal/client/error-handling.js
function We(e) {
	var t = Pi;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	Ge(e, t);
}
function Ge(e, t) {
	if (e === re) throw e;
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
var Ke = t((() => {
	ce(), ae(), Wa(), ne(), Ue(), Ui();
}));
// node_modules/svelte/src/internal/shared/errors.js
function qe(e) {
	throw Error("https://svelte.dev/e/lifecycle_outside_component");
}
function Je() {
	throw Error("https://svelte.dev/e/missing_context");
}
var Ye = t((() => {
	ce();
}));
// node_modules/svelte/src/internal/client/errors.js
function Xe(e) {
	throw Error("https://svelte.dev/e/custom_renderer_unsupported_operation");
}
function Ze(e, t, n) {
	throw Error("https://svelte.dev/e/each_key_duplicate");
}
function Qe(e) {
	throw Error("https://svelte.dev/e/effect_in_teardown");
}
function $e() {
	throw Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function et(e) {
	throw Error("https://svelte.dev/e/effect_orphan");
}
function tt() {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function nt() {
	throw Error("https://svelte.dev/e/hydration_failed");
}
function rt(e) {
	throw Error("https://svelte.dev/e/props_invalid_value");
}
function it() {
	throw Error("https://svelte.dev/e/state_descriptors_fixed");
}
function at() {
	throw Error("https://svelte.dev/e/state_prototype_fixed");
}
function ot() {
	throw Error("https://svelte.dev/e/state_unsafe_mutation");
}
function st() {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
var ct = t((() => {
	ce(), Ye();
})), lt = t((() => {}));
// node_modules/svelte/src/internal/shared/context.js
function ut(e, t, n) {
	let r = {};
	return [
		() => (n(r) || Je(), e(r)),
		(e) => t(r, e),
		() => n(r)
	];
}
function dt(e) {
	let t = e.p;
	for (; t !== null && t.c === null;) t = t.p;
	return t?.c ?? null;
}
function ft(e, t) {
	return e === null && qe(t), e.c ??= new Map(dt(e) || void 0);
}
var pt = t((() => {
	Ye();
}));
// node_modules/svelte/src/internal/client/context.js
function mt(e) {
	xt = e;
}
function ht() {
	return ut(gt, _t, vt);
}
function gt(e) {
	return ft(xt, "getContext").get(e);
}
function _t(e, t) {
	return ft(xt, "setContext").set(e, t), t;
}
function vt(e) {
	return ft(xt, "hasContext").has(e);
}
function A(e, t = !1, n) {
	xt = {
		p: xt,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: Pi,
		l: null
	};
}
function j(e) {
	var t = xt, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) lr(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, xt = t.p, yt(e);
}
function yt(e = {}) {
	return Fe(e, x, { value: !0 }), e;
}
function bt() {
	return !0;
}
var xt, St = t((() => {
	ce(), ct(), Ui(), jr(), lt(), ne(), Ue(), pt(), xt = null;
}));
// node_modules/svelte/src/internal/client/dom/task.js
function Ct() {
	var e = Et;
	Et = [], Ee(e);
}
function wt(e) {
	if (Et.length === 0 && !Un) {
		var t = Et;
		queueMicrotask(() => {
			t === Et && Ct();
		});
	}
	Et.push(e);
}
function Tt() {
	for (; Et.length > 0;) Ct();
}
var Et, Dt = t((() => {
	Ue(), nr(), Et = [];
}));
// node_modules/svelte/src/internal/client/reactivity/equality.js
function Ot(e) {
	return e === this.v;
}
function kt(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function At(e) {
	return !kt(e, this.v);
}
// node_modules/svelte/src/internal/shared/clone.js
function jt(e, t = !1, n = !1) {
	return Mt(e, /* @__PURE__ */ new Map(), "", Nt, null, n);
}
function Mt(e, t, n, r, i = null, a = !1) {
	if (typeof e == "object" && e) {
		var o = t.get(e);
		if (o !== void 0) return o;
		if (e instanceof Map) return new Map(e);
		if (e instanceof Set) return new Set(e);
		if (Ae(e)) {
			var s = Array(e.length);
			t.set(e, s), i !== null && t.set(i, s);
			for (var c = 0; c < e.length; c += 1) {
				var l = e[c];
				c in e && (s[c] = Mt(l, t, n, r, null, a));
			}
			return s;
		}
		if (Be(e) === Re) {
			s = {}, t.set(e, s), i !== null && t.set(i, s);
			for (var u of Object.keys(e)) s[u] = Mt(e[u], t, n, r, null, a);
			return s;
		}
		if (e instanceof Date) return e.getTime(), structuredClone(e);
		if (typeof e.toJSON == "function" && !a) return Mt(e.toJSON(), t, n, r, e);
	}
	if (e instanceof EventTarget) return e;
	try {
		return structuredClone(e);
	} catch {
		return e;
	}
}
var Nt, Pt = t((() => {
	ce(), Ue(), Nt = [];
})), Ft = t((() => {
	Ue();
})), M, It = t((() => {
	Ce(), M = null;
}));
// node_modules/svelte/src/internal/client/reactivity/async.js
function Lt(e, t, n, r) {
	var i = Pi, a = t.map(bt() ? Xt : $t), o = e.filter((e) => !e.settled);
	if (o.length > 0) {
		var s = Rt(), c = Bt();
		(o.length === 1 ? o[0].promise : Promise.all(o.map((e) => e.promise))).then(() => {
			if (!(i.f & 16384)) {
				s(o[0].run.get_batch());
				try {
					l();
				} catch (e) {
					Ge(e, i);
				}
				zt();
			}
		}).finally(c);
	} else l();
	function l() {
		if (!e.some((e) => e.failed)) {
			if (n.length === 0) r(a);
			else {
				var t = n.map((e) => /* @__PURE__ */ Zt(e)), o = null;
				_r(() => {
					for (var e of t) if (Qt(e)) {
						I(e);
						return;
					}
					o === null ? o = yr(() => {
						try {
							r([...a, ...t]);
						} catch (e) {
							Ge(e, i);
						}
					}) : Fn.revalidate_branch(o);
				}, d);
			}
		}
	}
}
function Rt() {
	var e = Pi, t = Mi, n = xt, r = Fn;
	return function(i = r) {
		Hr(e), Vr(t), mt(n), i !== null && !(e.f & 16384) && Vt(i).activate();
	};
}
function zt(e = !0) {
	Ht = !1, Hr(null), Vr(null), mt(null), e && Fn?.deactivate();
}
function Bt() {
	for (var e = Pi, t = e.b, n = Vt(Fn), r = t; r && !r.is_pending;) r = r.parent;
	return n.increment(e), r?.increment(e, n), t?.update_effect_pending(1), () => {
		Vt(n).decrement(e), r?.decrement(e, n), t?.update_effect_pending(-1);
	};
}
function Vt(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
var Ht, Ut, Wt = t((() => {
	ne(), ce(), St(), It(), lt(), Ke(), Ui(), nr(), cn(), jr(), Ut = null;
}));
// node_modules/svelte/src/internal/client/reactivity/status.js
function Gt(e, t) {
	e.f = e.f & qt | t;
}
function Kt(e) {
	e.f & 512 || e.edges === null ? Gt(e, i) : Gt(e, o);
}
var qt, Jt = t((() => {
	ne(), qt = ~(a | o | i);
})), Yt = t((() => {
	ne(), Pt(), Ui();
}));
// node_modules/svelte/src/internal/client/reactivity/deriveds.js
/*#__NO_SIDE_EFFECTS__*/
function Xt(e) {
	var t = 2 | a;
	return Pi !== null && (Pi.f |= f), {
		ctx: xt,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: Ot,
		f: t,
		fn: e,
		reactions: null,
		rv: 0,
		v: ie,
		wv: 0,
		parent: Pi,
		ac: null
	};
}
/*#__NO_SIDE_EFFECTS__*/
function Zt(e, t, n, r) {
	var i = un(ie);
	i.f |= g;
	var a = /* @__PURE__ */ new Set(), o = Ut, s = o && Fn, c = o && [];
	function l(e = !1) {
		var t = c;
		c = e ? null : [], e && (s = null);
		for (let e of t) e();
	}
	return mr(() => {
		var t = Pi, n = De();
		try {
			var u = e();
			if (u === ie) return;
			var d = Promise.resolve(u), f = Hi?.signal;
			d.then((e) => {
				f?.aborted || n.resolve(e);
			}, (e) => {
				f?.aborted || e === k && o === null || n.reject(e === k ? sn : e);
			}).finally(zt);
		} catch (e) {
			n.reject(e);
		}
		var p = Fn, m = Bt();
		p.async_deriveds.get(t)?.reject(sn), a.add(n), p.async_deriveds.set(t, n);
		let h = (e, u = void 0) => {
			if (c !== null && u !== sn && (s ??= p, Vt(p) !== Vt(s))) c.push(() => {
				var r = !!(t.f & 16384) || (p.linked ? p.async_deriveds.get(t) !== n : !Vt(p).linked);
				h(e, r ? sn : u);
			});
			else {
				if (m(), a.delete(n), u) {
					if (c !== null && s !== null && (a.size > 0 || u === sn) && Vt(s) === Vt(p) && Vt(p).async_deriveds.get(t) === n) {
						s = null, l();
						return;
					}
					if (u === sn) return;
				}
				var d = i.equals(e) && !u && !(i.f & 8388608);
				Vt(p).capture(i, u ?? e, d, !!u), o !== null && (o.switch(p), o.continued.push(() => l(!0)), o = null), r?.(u), r = void 0;
			}
		};
		n.promise.then(h, (e) => h(null, e || "unknown"));
	}), sr(() => {
		for (let e of a) e.reject(sn);
	}), i;
}
function Qt(e) {
	return (Rn?.get(e) ?? e).v === ie;
}
/*#__NO_SIDE_EFFECTS__*/
function N(e) {
	let t = /* @__PURE__ */ Xt(e);
	return Ur(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function $t(e) {
	let t = /* @__PURE__ */ Xt(e);
	return t.equals = At, t;
}
function en(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) Cr(t[n]);
	}
}
function tn(e) {
	var t = Pi, n = e.parent;
	if (!ki && n !== null && e.v !== ie && n.f & 24576) return le(), Kt(e), e.v;
	Hr(n);
	try {
		return en(e), si(e);
	} finally {
		Hr(t);
	}
}
function nn(e) {
	var t = e;
	if (Zr(t)) {
		var n = Bn?.records, r = n?.get(t);
		r !== void 0 && Jr(r.deps, r.dv) ? (n.delete(t), mi(t, r)) : tn(t);
	}
}
function rn(e) {
	var t = zn, n = t.get(e);
	if (n !== void 0) return n;
	var r = Bn, i = Rn.get(e), a = i ?? e, o = i === void 0 ? (e.f & y) !== 0 : i.assigned, s = r.get_record(e);
	return o && !Yr((s ?? e).deps, a.wv) ? n = a : s !== void 0 && Jr(s.deps, s.dv) ? n = s : i === void 0 && !o && e.dv !== null && Jr(e.deps, e.dv) ? n = e : (tn(e), n = r.records?.get(e) ?? e), e.f & 512 && t.set(e, n), n;
}
function an(e) {
	if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), ai(t), t.fn !== null && (t.teardown = He), yi(t), xr(t));
}
function on(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && bi(t);
}
var sn, cn = t((() => {
	ce(), ne(), Ui(), ct(), pe(), jr(), xn(), Ft(), lt(), St(), ae(), nr(), Wt(), Ue(), Jt(), Yt(), sn = Symbol("obsolete");
})), ln = t((() => {
	Pt(), ne(), jr(), nr(), cn(), Ui();
}));
// node_modules/svelte/src/internal/client/reactivity/sources.js
function un(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: Ot,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function P(e, t) {
	let n = un(e, t);
	return Ur(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function dn(e, t = !1, n = !0) {
	let r = un(e);
	return t || (r.equals = At), r;
}
function fn(e) {
	Mi !== null && (!Ni || Mi.f & 131072) && bt() && Mi.f & 4325394 && (Fi === null || !Fi.has(e)) && ot();
}
function F(e, t, n = !1) {
	return fn(e), pn(e, t, n);
}
function pn(e, t, n = !1) {
	return mn(e, n ? Wi(t) : t, Gn);
}
function mn(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = Rn?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = Zn.ensure();
		(e.f & 67110914) == 2050 && tn(e), a.capture(e, t, r, !1, n), bt() && Pi !== null && Pi.f & 1024 && !(Pi.f & 96) && (Ri === null ? Wr([e]) : Ri.push(e));
	} else ki && wn(e);
	return t;
}
function hn() {
	bn = !1, jn(gn);
}
function gn() {
	for (let e of yn) {
		e.f & 1024 && Gt(e, o);
		let t;
		try {
			t = Zr(e);
		} catch {
			t = !0;
		}
		t && bi(e);
	}
	yn.clear();
}
function _n(e) {
	F(e, e.v + 1);
}
function vn(e) {
	pn(e, e.v + 1);
}
var yn, bn, xn = t((() => {
	ce(), Ui(), ne(), ct(), lt(), ln(), Ft(), St(), nr(), qi(), cn(), Jt(), yn = /* @__PURE__ */ new Set(), bn = !1;
}));
// node_modules/svelte/src/internal/client/reactivity/batch.js
function Sn(e) {
	Ln = e;
}
function Cn(e) {
	var t = Ln = {
		reverted_values: new Map(Ln?.reverted_values),
		derived_cache: /* @__PURE__ */ new Map(),
		parent: Ln
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function wn(e) {
	for (var t = Ln; t !== null; t = t.parent) t.reverted_values.delete(e), t.derived_cache.clear();
}
function Tn(e) {
	var t = Un, n = Bn === Fn ? null : Bn;
	Un = !0;
	try {
		var r;
		for (e && (Tn(), r = e());;) {
			if (Tt(), Fn === null) return r;
			Fn.flush();
		}
	} finally {
		Un = t, Bn = n;
	}
}
function En() {
	try {
		tt();
	} catch (e) {
		Ge(e, Vn);
	}
}
function Dn(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function On(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !Fn?.is_skipped(i) && !Dn(i) && Zr(i)) {
			er = /* @__PURE__ */ new Set();
			var a = zi;
			if (bi(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && Tr(i), er?.size > 0) {
				var o = Ln;
				t !== null && Cn(t);
				var s = tr;
				tr = new Map(t);
				try {
					for (let e of er) {
						if (e.f & 24576 || Fn?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) er.has(n) && (er.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || Fn?.is_skipped(n) || bi(n);
						}
					}
				} finally {
					tr = s, er?.clear(), Ln = o;
				}
			}
			if (zi !== a && Fn !== null && $n !== null) for (let e of $n) {
				var c = Fn.current.get(e);
				c !== void 0 && c.wv > a && (t ??= /* @__PURE__ */ new Map()).set(e, c);
			}
		}
		$n?.clear();
	}
	return er = null, t;
}
function kn(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function An(e, t) {
	e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | _ : e.f & ~_, e.f & 2 && (e.f |= y, Kt(e));
}
function jn(e) {
	var t = Rn, n = zn, r = Bn;
	Rn = zn = Bn = null;
	try {
		e();
	} finally {
		Rn = t, zn = n, Bn = r;
	}
}
function Mn(e, t = !1) {
	if (!(!t && e.f & 32 && e.f & 1024)) {
		Gt(e, i);
		for (var n = e.first; n !== null;) Mn(n, t), n = n.next;
	}
}
var Nn, Pn, Fn, In, Ln, Rn, zn, Bn, Vn, Hn, Un, Wn, Gn, Kn, qn, Jn, Yn, Xn, Zn, Qn, $n, er, tr, nr = t((() => {
	ne(), lt(), Ue(), Ui(), ct(), Dt(), ce(), Ke(), xn(), jr(), ae(), Jt(), Ft(), cn(), St(), Wt(), Nn = null, Pn = null, Fn = null, In = null, Ln = null, Rn = null, zn = null, Bn = null, Vn = null, Hn = /* @__PURE__ */ new Set(), Un = !1, Wn = null, Gn = null, Kn = 0, qn = null, Jn = 0, Yn = 1, Xn = null, Zn = class e {
		id = Yn++;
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
			Pn === null ? Nn = Pn = this : (Pn.next = this, this.prev = Pn), Pn = this;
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
			if (Fn = In = this, Ln?.derived_cache.clear(), this.started = !0, Xn = this.id, this.#i.size > 0) {
				for (let [e, t] of this.#i) this.#C(e, t);
				this.#i.clear();
			}
			this.activate();
			for (var t = Wn = [], n = [], r = [], i = Gn = []; this.#a.length > 0;) {
				Kn++ > 1e3 && (this.#E(), En());
				for (let e of this.#d()) try {
					this.#h(e, t, n, r);
				} catch (t) {
					throw Mn(e, !0), this.#l() || this.discard(), t;
				}
				if (this.#a.length > 0) {
					for (let e of n) this.#a.push(e);
					for (let e of t) this.#a.push(e);
					n.length = 0, t.length = 0;
				}
			}
			if (Fn = null, i.length > 0) {
				var a = e.ensure();
				for (let e of i) e.f & 1024 || a.schedule(e, o);
			}
			if (Wn = null, Gn = null, this.merge_requests.size > 0) {
				let e = Array.from(this.merge_requests, Vt).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
				for (let e of this.#o) Mn(e);
				return i.length > 0 ? Fn : null;
			}
			let u = this.#g();
			if (u) return this.#b(n), this.#b(t), u.#v(this), u;
			for (let e of r) e.is_pending && e.is_ready(this) && e.reveal(t);
			this.#w(!0), this.#S(this.#e);
			var d = Qn, f = $n;
			try {
				Qn = !0, On(t, On(n));
			} finally {
				Qn = d, $n = f;
			}
			this.#r?.resolve();
			var p = Fn;
			if (this.#n.size === 0 && (this.#a.length === 0 || p !== null) && this.#E(), p !== null && Ln !== null) for (let [e, t] of Ln.reverted_values) p.previous.get(e)?.wv !== t.wv && Ln.reverted_values.delete(e);
			return p;
		}
		#m(e) {
			var t = new Set(e), n = /* @__PURE__ */ new Set();
			for (let e of t) {
				var r = e.reactions;
				if (r !== null) for (let e of r) {
					var i = e.f;
					if (i & 2) i & 1024 && Gt(e, o), t.add(e);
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
					s ? a.f ^= i : o & 4 ? t.push(a) : Zr(a) && bi(a);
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
				(this.records ??= /* @__PURE__ */ new Map()).set(n, r), e.records?.delete(n), ei(n, t);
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
				r !== 0 && (this.#y(n, n.dv === null ? o : r), Gt(n, i));
			}
		}
		capture(e, t, n, r = !1, i = null) {
			var o = this.previous.get(e), s = kn(this, e);
			o === void 0 && (o = s?.previous.get(e), o === void 0 && e.v !== ie && (o = {
				v: e.v,
				wv: e.wv,
				e: (e.f & _) !== 0,
				assigned: (e.f & y) !== 0
			}), o !== void 0 && this.previous.set(e, o)), ki ? wn(e) : o !== void 0 && (Ln?.reverted_values.set(e, o), Ln?.derived_cache.clear());
			var c = {
				v: t,
				wv: n ? e.wv : Kr(),
				e: r,
				assigned: !!(e.f & 2),
				async: (e.f & g) !== 0
			};
			this.current.set(e, c), Qn && ($n ??= /* @__PURE__ */ new Set()).add(e), Rn?.set(e, c), zn?.delete(e), !this.is_fork && s !== null && s.previous.set(e, c), !this.is_fork && !n && s === null && An(e, c), n || (qn = null, Jn = 0, this.mark(e, a, i), qn = null, yn.size > 0 && !bn && hn());
		}
		deactivate() {
			Fn = In = Rn = zn = Bn = null;
		}
		flush() {
			var e = Cn(this.previous);
			try {
				if (this.#f(), Hn.size > 0) for (let e of Hn) Hn.delete(e), e.linked && !e.#c && e.#f();
			} finally {
				Kn = 0, Vn = null, Wn = null, Gn = null, Ln = e.parent, this.deactivate();
			}
		}
		discard() {
			this.#S(this.#t);
			for (let e of this.async_deriveds.values()) e.reject(sn);
			this.#E(), this.#r?.resolve();
		}
		#x() {
			for (let i = Nn; i !== null; i = i.next) if (i !== this) {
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
					r && e ? i.discard() : t.length > 0 && (i.#m(t), Hn.add(i));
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
			t === 1 ? this.#n.delete(e) : this.#n.set(e, t - 1), this.#c || (this.#c = !0, wt(() => {
				this.#c = !1, this.linked && this.flush();
			}));
		}
		oncommit(e) {
			this.#e.set(e, tr?.size ? tr : null);
		}
		ondiscard(e) {
			this.#t.set(e, tr?.size ? tr : null);
		}
		#S(e) {
			Ei(() => {
				for (let [n, r] of e) if (r === null) n(this);
				else {
					var t = Cn();
					for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
					try {
						n(this);
					} finally {
						Ln = t.parent;
					}
				}
			}), e.clear();
		}
		settled() {
			return (this.#r ??= De()).promise;
		}
		static ensure() {
			if (Fn === null) {
				let t = Fn = new e();
				In === null && !Un && wt(() => {
					t.started || t.flush();
				});
			}
			return Fn;
		}
		activate() {
			Fn = this, Bn = this, Xn !== this.id && (Xn = null), Rn = zn = null;
		}
		get_record(e) {
			for (var t = this.records?.get(e), n = this.folded.length; t === void 0 && n--;) t = this.folded[n].records?.get(e);
			return t;
		}
		mark(e, t, n = null) {
			var r = e.reactions;
			if (r !== null) {
				var i = bt(), s = r.length;
				if (Jn += s, Jn > 1e5 && qn === null && (qn = /* @__PURE__ */ new Set()), qn !== null) {
					if (qn.has(e)) return;
					qn.add(e);
				}
				for (var c = 0; c < s; c++) {
					var l = r[c], u = l.f;
					if (i || l !== Pi) {
						var d = (u & a) === 0;
						if (u & 131072) this.is_fork || (d && Gt(l, t), yn.add(l));
						else if (u & 2) {
							d && Gt(l, t);
							var f = l;
							zn?.delete(f), this.mark(f, o, n);
						} else if (d) {
							var p = l;
							u & 16 && er !== null && (Gt(p, t), er.add(p)), n === null ? this.schedule(p, t) : (Gt(p, t), n.push(p));
						}
					}
				}
			}
		}
		schedule(e, t) {
			if (Vn = e, Bn !== null && Bn !== this && e !== Mi) this.#y(e, e.f & 2097152 ? t : o);
			else {
				if (In !== this && Mi === null) {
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
			e.f & 2048 || Gt(e, t), this.#a.push(e);
		}
		#w(e = !1) {
			var t = this.records;
			if (t !== null) {
				this.records = null;
				for (let [r, i] of t) {
					if (!(r.f & 16386)) {
						var n = !!(r.f & 4194304) && ri(i) && !ri(r);
						if (e && !n && (mi(r, i), r.f & 4194304)) for (let e = Nn; e !== null; e = e.next) e !== this && !e.records?.has(r) && e.async_deriveds.get(r)?.reject(sn);
						gi(r);
					}
					ei(r, i);
				}
			}
		}
		#T() {
			var e = this.prev, t = Nn;
			e.next = this.next, this.next === null ? Pn = e : this.next.prev = e, this.prev = null, this.next = t, t.prev = Nn = this, this.id = t.id - 1;
		}
		#E() {
			if (this.linked) {
				var e = this.prev, t = this.next;
				e === null ? Nn = t : e.next = t, t === null ? Pn = e : t.prev = e, this.linked = !1, this.#w();
			}
		}
	}, Qn = !1, $n = null, er = null, tr = null;
}));
// node_modules/svelte/src/internal/client/reactivity/effects.js
function rr(e) {
	Pi === null && (Mi === null && et(e), $e()), ki && Qe(e);
}
function ir(e, t) {
	var n = t.last;
	n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function ar(e, t) {
	var n = Pi;
	n !== null && n.f & 8192 && (e |= s);
	var r = {
		ctx: xt,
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
		r: M
	}, i = r;
	if (e & 4) Wn === null ? Zn.ensure().schedule(r, a) : Wn.push(r);
	else if (t !== null) {
		try {
			bi(r);
		} catch (e) {
			throw Cr(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= d));
	}
	if (i !== null && (i.parent = n, n !== null && ir(i, n), Mi !== null && Mi.f & 2 && !(e & 64))) {
		var o = Mi;
		(o.effects ??= []).push(i);
	}
	return r;
}
function or() {
	return Mi !== null && !Ni;
}
function sr(e) {
	let t = ar(8, null);
	return Gt(t, i), t.teardown = e, t;
}
function cr(e) {
	rr("$effect");
	var t = Pi.f;
	if (!Mi && t & 32 && xt !== null && !xt.i) {
		var n = xt;
		(n.e ??= []).push(e);
	} else return lr(e);
}
function lr(e) {
	return ar(4 | p, e);
}
function ur(e) {
	return rr("$effect.pre"), ar(8 | p, e);
}
function dr(e) {
	Zn.ensure();
	let t = ar(64 | f, e);
	return () => {
		Cr(t);
	};
}
function fr(e) {
	Zn.ensure();
	let t = ar(64 | f, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? Er(t, () => {
			Cr(t), n(void 0);
		}) : (Cr(t), n(void 0));
	});
}
function pr(e) {
	return ar(4, e);
}
function mr(e) {
	return ar(g | f, e);
}
function hr(e, t = 0) {
	return ar(8 | t, e);
}
function gr(e, t = [], n = [], r = []) {
	Lt(r, t, n, (t) => {
		ar(8, () => {
			e(...t.map(I));
		});
	});
}
function _r(e, t = 0) {
	return ar(16 | t, e);
}
function vr(e, t = 0) {
	return ar(r | t, e);
}
function yr(e) {
	return ar(32 | f, e);
}
function br(e) {
	var t = e.teardown;
	if (t !== null) {
		let n = ki, r = Ai, i = Ln, a = Mi;
		Br(!0), Vr(null);
		try {
			t.call(null);
		} catch (t) {
			Ge(t, e.parent);
		} finally {
			Br(n, r), Sn(i), Vr(a);
		}
	}
}
function xr(e, t = !1) {
	var n = e.first;
	for (e.first = e.last = null; n !== null;) {
		ai(n);
		var r = n.next;
		n.f & 64 ? n.parent = null : Cr(n, t), n = r;
	}
}
function Sr(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 32 || Cr(t), t = n;
	}
}
function Cr(e, t = !0) {
	var n = !1;
	try {
		(t || e.f & 262144) && e.nodes !== null && e.nodes.end !== null && (wr(e.nodes.start, e.nodes.end), n = !0), e.f |= u, xr(e, t && !n), yi(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		br(e);
	} finally {}
	e.f ^= u, e.f |= c;
	var i = e.parent;
	i !== null && i.first !== null && Tr(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function wr(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ ea(e);
		va(e), e = n;
	}
}
function Tr(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function Er(e, t, n = !0) {
	var r = [];
	e.f |= 256, Dr(e, r, !0);
	var i = () => {
		n && Cr(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = Ln, s = () => {
			if (!--a) {
				var e = Ln;
				try {
					o && (o.derived_cache.clear(), Sn(o)), i();
				} finally {
					o && Sn(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function Dr(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= s;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 64)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				Dr(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function Or(e) {
	e.f &= -257, kr(e, !0);
}
function kr(e, t) {
	if (!(e.f & 256) && e.f & 8192) {
		e.f ^= s, e.f & 1024 || Zn.ensure().schedule(e, o);
		for (var n = e.first; n !== null;) {
			var r = n.next, i = !!(n.f & 65536) || !!(n.f & 32);
			kr(n, i ? t : !1), n = r;
		}
		var a = e.nodes && e.nodes.t;
		if (a !== null) for (let e of a) (e.is_global || t) && e.in();
	}
}
function Ar(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : /* @__PURE__ */ ea(n);
			ha(t, n), n = i;
		}
	} finally {}
}
var jr = t((() => {
	Ui(), ne(), Ke(), ct(), ce(), Ue(), Wa(), St(), nr(), Wt(), Jt(), It(), lt();
})), Mr, Nr = t((() => {
	xn(), Ui(), Mr = null;
}));
// node_modules/svelte/src/internal/client/dom/elements/misc.js
function Pr(e, t) {
	if (t) {
		let t = document.body;
		e.autofocus = !0, wt(() => {
			document.activeElement === t && e.focus();
		});
	}
}
function Fr() {
	Ir || (Ir = !0, Na(document, "reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[O]?.();
		});
	}, { capture: !0 }));
}
var Ir, Lr = t((() => {
	Ce(), Wa(), Dt(), ne(), Ir = !1;
}));
// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function Rr(e) {
	var t = Mi, n = Pi;
	Vr(null), Hr(null);
	try {
		return e();
	} finally {
		Vr(t), Hr(n);
	}
}
var zr = t((() => {
	jr(), Ui(), ne(), Lr();
}));
// node_modules/svelte/src/internal/client/runtime.js
function Br(e, t = zi) {
	ki = e, Ai = t;
}
function Vr(e) {
	Mi = e;
}
function Hr(e) {
	Pi = e;
}
function Ur(e) {
	Mi !== null && (Mi.f & 2097152 || Mi.f & 2) && (Fi ??= /* @__PURE__ */ new Set()).add(e);
}
function Wr(e) {
	Ri = e;
}
function Gr(e) {
	Vi = e;
}
function Kr() {
	return ++zi;
}
function qr(e) {
	return Rn === null ? (nn(e), e.wv) : e.f & 2 ? rn(e).wv : (Rn.get(e) ?? e).wv;
}
function Jr(e, t) {
	if (e !== null) {
		for (var n = 0; n < t.length; n++) if (qr(e[n]) !== t[n]) return !1;
	}
	return !0;
}
function Yr(e, t, n = null) {
	if (e !== null) for (var r = 0; r < e.length; r++) {
		var i = e[r];
		if (i.f & 2) {
			var a = i;
			if (Rn === null ? nn(i) : a = rn(i), a.wv > t) {
				if (a === i ? i.f & 67108864 : !("dv" in a)) return !0;
				if (n === null) n = /* @__PURE__ */ new Set();
				else if (n.has(a)) continue;
				if (Yr(a.deps, t, n)) return !0;
				n.add(a);
			}
		} else if (qr(i) > t) return !0;
	}
	return !1;
}
function Xr(e) {
	return !!(e.f & 4194320) && Bn?.get_record(e) || e;
}
function Zr(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if (t & 67108864) {
		if (Yr(e.deps, e.wv)) return !0;
	} else if (t & 2048) return !0;
	else {
		var n = Xr(e), r = n.deps, a = n.dv;
		if (a === null) return !0;
		if (Rn === null) for (var o = 0, s = a.length; o < s; o++) {
			var c = r[o];
			if (nn(c), c.wv !== a[o]) return !0;
		}
		else if (!Jr(r, a)) return !0;
	}
	return t & 512 && Gt(e, i), !1;
}
function Qr(e, t, n = !0) {
	var r = e.reactions;
	if (r !== null && !(Fi !== null && Fi.has(e))) for (var i = 0; i < r.length; i++) {
		var s = r[i];
		s.f & 2 ? Qr(s, t, !1) : t === s && Fn.schedule(s, n ? a : o);
	}
}
function $r(e) {
	e && Rr(() => e.abort(k));
}
function ei(e, t, n = !1) {
	if (t?.ac) {
		for (var r = Nn; r !== null; r = r.next) if (r.records?.get(e) === t && (!n || r !== Bn && !ii(Fn, r))) return;
		$r(t.ac), t.ac = null;
	}
}
function ti(e, t) {
	var n = Fn, r = !!(t & 2);
	if (!(r && ki)) {
		var i = n === null || !n.is_fork;
		ei(e, Bn?.records?.get(e), !0), (r ? Rn === null || i && ri(e) : i) && $r(e.ac);
		for (var a = Nn; a !== null; a = a.next) ii(n, a) && ei(e, a.records?.get(e), !0);
	}
}
function ni(e) {
	$r(e.ac), e.ac = Hi;
}
function ri({ deps: e, dv: t }) {
	return t === null || t.some((t, n) => e[n].wv !== t);
}
function ii(e, t) {
	return e !== null && !e.is_fork && !t.is_fork && t.id < e.id && (Rn === null || t.previous.size === 0 || e.folded.includes(t));
}
function ai(e) {
	if (!(e.f & 0x8000000)) return !1;
	e.f ^= v, $r(e.ac), e.ac = null;
	for (var t = Nn; t !== null; t = t.next) {
		var n = t.records?.get(e);
		n?.ac && ($r(n.ac), n.ac = null);
	}
	return !0;
}
function oi(e) {
	return !(e & 4194304) && (e & 32784) != 32784 ? !1 : Bn !== null && Bn === Fn;
}
function si(e) {
	let t = Fn;
	var n = Ii, r = Li, i = Ri, a = Mi, o = Fi, s = xt, c = Ni, u = Vi, d = e.f;
	Ii = null, Li = 0, Ri = null, Mi = d & 96 ? null : e, Fi = null, mt(e.ctx), Ni = !1, Vi = ++Bi;
	var f = Hi;
	Hi = null, d & 0x8000000 && ti(e, d);
	try {
		e.f |= h;
		var p = (0, e.fn)();
		if (e.f |= l, ci(e, d, p, !1), bt() && Ri !== null && !Ni && (Ii !== null || Li > 0) && !(e.f & 6146)) for (var m = 0; m < Ri.length; m++) Qr(Ri[m], e);
		if (a !== null && a !== e) {
			if (Bi++, a.deps !== null) for (let e = 0; e < r; e += 1) a.deps[e].rv = Bi;
			if (n !== null) for (let e of n) e.rv = Bi;
			Ri !== null && (i === null ? i = Ri : i.push(...Ri));
		}
		return p;
	} catch (t) {
		var g = t;
		try {
			g = We(t);
		} finally {
			ci(e, d, g, g === t);
		}
		return g;
	} finally {
		var _ = Hi?.signal;
		t !== null && _ !== void 0 && _.addEventListener("abort", () => {
			if (Fn !== null) {
				let e = Vt(t);
				e !== Fn && e.linked && !e.is_fork && Fn.merge_requests.add(e);
			}
		}), e.f ^= h, Ii = n, Li = r, Ri = i, Mi = a, Fi = o, mt(s), Ni = c, Vi = u, Hi = f;
	}
}
function ci(e, t, n, r) {
	var i = e.deps, a = Li + (Ii === null ? 0 : Ii.length), o = e.dv;
	if (e.f & 16384) $r(Hi);
	else if (Hi !== null && !(e.f & 0x8000000) && ($r(Hi), Hi = null), t & 2 && ki) {
		for (var s = 0, c = 0; c < a; c++) {
			var l = c < Li ? i[c] : Ii[c - Li];
			s = Math.max(s, Ti(l));
		}
		ji = {
			v: n,
			wv: s,
			e: r,
			assigned: (t & y) !== 0
		};
	} else if (t & 2 && Rn === null && Nn !== null && Nn.next !== null && di(e, t), Ii === null && Rn === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
		for (var u = 0; u < a; u++) o[u] = i[u].wv;
		o.length !== a && (o.length = a), t & 2 && li(e, n, r), (e.ac || Hi) && ni(e);
	} else ui(e, t, a, n, r);
}
function li(e, t, n) {
	var r = e.f & ~y;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = Kr(), r = n ? r | _ : r & ~_), e.f = r, Kt(e);
}
function ui(e, t, n, r, i) {
	var a = oi(t);
	if (Rn !== null && t & 2) {
		var o = Rn.get(e);
		o !== void 0 && o.wv !== e.wv && (a = !0);
	}
	var s = e.deps, c = s;
	(Ii !== null || Li !== s?.length) && (c = Li === 0 ? Ii : s.slice(0, Li).concat(Ii ?? []));
	for (var l = !a && Rn === null && e.dv !== null ? e.dv : [], u = 0; u < n; u++) {
		var d = c[u];
		l[u] = fi(d), Rn !== null && t & 2 && (l[u] !== d.wv || (d.f & 1026) == 2) && (a = !0);
	}
	l.length !== n && (l.length = n), !a && Rn !== null && t & 2 && di(e, t);
	var f = a || hi(e), p = or() && !!(e.f & 512), m = e.edges;
	if (f && m !== null) {
		if (Ii !== null) {
			e.edges = m = m.slice();
			for (d of Ii) Me.call(m, d) || (m.push(d), p && (d.reactions ??= []).push(e));
		}
	} else {
		if (m === s) {
			if (m !== null) for (u = Li; u < m.length; u++) vi(e, m[u]);
			if (p && Ii !== null) for (d of Ii) (d.reactions ??= []).push(e);
		} else {
			var h = new Set(c);
			for (d of m) h.delete(d) || vi(e, d);
			if (p) for (d of h) (d.reactions ??= []).push(e);
		}
		e.edges = c;
	}
	if (a) {
		var g = Bn;
		(g.records ??= /* @__PURE__ */ new Map()).set(e, t & 2 ? {
			deps: c,
			dv: l,
			v: r,
			e: i,
			wv: pi(e, g, r, i),
			ac: Hi
		} : {
			deps: c,
			dv: l,
			ac: Hi
		});
	} else e.deps = c, e.dv = l, (e.ac || Hi) && ni(e), t & 2 && (li(e, r, i), Bn?.records?.delete(e));
}
function di(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) {
		for (var r, i = e.ac, a = i !== null && Fn !== null && Fn.is_fork && !i.signal.aborted, o = Nn; o !== null; o = o.next) o !== Bn && !o.records?.has(e) && (i === null || a || ii(Fn, o)) && (r ??= {
			deps: e.deps,
			dv: n.slice(),
			v: e.v,
			wv: e.wv,
			e: (t & _) !== 0
		}, (o.records ??= /* @__PURE__ */ new Map()).set(e, r));
		a && r !== void 0 && (r.ac = i, e.ac = null);
	}
}
function fi(e) {
	return Rn === null ? e.wv : e.f & 2 ? zn.get(e)?.wv ?? -1 : (Rn.get(e) ?? e).wv;
}
function pi(e, t, n, r) {
	if (!r) {
		var i = t.get_record(e);
		if (i !== void 0 && !i.e && e.equals.call(i, n)) return i.wv;
		if (!(e.f & 8388608) && e.equals(n)) return e.wv;
	}
	return Kr();
}
function mi(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | _ : n.f & ~_) & ~y, Kt(n);
	}
	$r(e.ac), e.ac = t.ac ?? null, t.ac = null;
}
function hi(e) {
	for (var t = Nn; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function gi(e) {
	var t = e.edges, n = e.deps;
	if (!(t === n || hi(e))) {
		for (var r of t) n !== null && Me.call(n, r) || vi(e, r);
		e.edges = n;
	}
}
function _i(e, t) {
	var n = e.reactions ??= [];
	Me.call(n, t) || n.push(t);
}
function vi(e, t) {
	let n = t.reactions;
	if (n !== null) {
		var r = je.call(n, e);
		if (r !== -1) {
			var i = n.length - 1;
			i === 0 ? n = t.reactions = null : (n[r] = n[i], n.pop());
		}
	}
	if (n === null && t.f & 2 && (Ii === null || !Me.call(Ii, t))) {
		var o = t;
		if (o.f & 512 && (o.f ^= 512, zn?.delete(o)), o.v !== ie && Kt(o), ai(o)) {
			Gt(o, a), o.dv = null;
			for (var s = Nn; s !== null; s = s.next) s.records?.delete(o);
			zn?.delete(o);
		}
		an(o), yi(o);
	}
}
function yi(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) vi(e, t[n]);
}
function bi(e) {
	var t = e.f;
	if (!(t & 16384)) {
		Gt(e, i);
		var n = Pi;
		Pi = e;
		try {
			t & 16777232 ? Sr(e) : xr(e), br(e);
			var r = si(e);
			e.teardown = typeof r == "function" ? r : null, e.wv = zi;
		} finally {
			Pi = n;
		}
	}
}
async function xi() {
	await Promise.resolve(), Tn();
}
function I(e) {
	var t = !!(e.f & 2);
	Mr?.add(e);
	var n = null;
	if (Mi !== null && !Ni && !(Pi !== null && Pi.f & 16384) && (Fi === null || !Fi.has(e))) {
		var r = Mi.deps;
		if (Mi.f & 2097152) e.rv < Bi && (e.rv = Bi, Ii === null && r !== null && r[Li] === e ? Li++ : Ii === null ? Ii = [e] : Ii.push(e));
		else {
			n = Mi;
			var i = Mi.edges;
			i !== null && Me.call(i, e) || (Mi.edges = i === null ? [e] : [...i, e]), _i(e, Mi);
		}
	}
	if (ki) {
		var a = wi(e);
		if (a !== void 0) {
			if (a.e) throw a.v;
			return a.v;
		}
	}
	var o;
	if (t) {
		var s = e, c = !(s.f & 512) && !Ni && Mi !== null && !!(Mi.f & 512), u = (s.f & l) === 0;
		c && (s.f |= 512), Rn === null ? nn(s) : o = rn(s), c && !u && (on(s), Ci(s));
	} else Rn !== null && (o = Rn.get(e));
	if (n !== null && Si(n, e, o === void 0 ? e.wv : o.wv), o !== void 0 && o !== e) {
		if (o.e) throw o.v;
		return o.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function Si(e, t, n) {
	var r = Xr(e), i = r.deps;
	r.dv === null || i !== null && Me.call(i, t) || (r.deps = i === null ? [t] : [...i, t], r.dv.push(n));
}
function Ci(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) _i(t, e), t.f & 2 && !(t.f & 512) && (on(t), Ci(t));
}
function wi(e) {
	var t = e.wv > Ai ? void 0 : Ln?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (Ln ?? Cn()).derived_cache, i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? Rn?.get(n), o = a === void 0 ? (n.f & y) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & _) !== 0,
		assigned: (n.f & y) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = Ti(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (tn(n), i = ji, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function Ti(e) {
	return (wi(e) ?? Rn?.get(e) ?? e).wv;
}
function Ei(e) {
	var t = Ni;
	try {
		return Ni = !0, e();
	} finally {
		Ni = t;
	}
}
function Di(e) {
	if (!(typeof e != "object" || !e || e instanceof EventTarget)) {
		if (b in e) Oi(e);
		else if (!Array.isArray(e)) for (let t in e) {
			let n = e[t];
			typeof n == "object" && n && b in n && Oi(n);
		}
	}
}
function Oi(e, t = /* @__PURE__ */ new Set()) {
	if (typeof e == "object" && e && !(e instanceof EventTarget) && !t.has(e)) {
		t.add(e), e instanceof Date && e.getTime();
		for (let n in e) try {
			Oi(e[n], t);
		} catch {}
		let n = Be(e);
		if (n !== Object.prototype && n !== Array.prototype && n !== Map.prototype && n !== Set.prototype && n !== Date.prototype) {
			let t = Le(n);
			for (let n in t) {
				let r = t[n].get;
				if (r) try {
					r.call(e);
				} catch {}
			}
		}
	}
}
var ki, Ai, ji, Mi, Ni, Pi, Fi, Ii, Li, Ri, zi, Bi, Vi, Hi, Ui = t((() => {
	ce(), Ue(), jr(), ne(), cn(), lt(), ln(), Ft(), St(), nr(), Ke(), ae(), Nr(), zr(), Jt(), Wt(), ct(), pe(), It(), ki = !1, Ai = 0, ji = {
		v: void 0,
		wv: 0,
		e: !1,
		assigned: !1
	}, Mi = null, Ni = !1, Pi = null, Fi = null, Ii = null, Li = 0, Ri = null, zi = 1, Bi = 0, Vi = Bi, Hi = null;
}));
// node_modules/svelte/src/internal/client/proxy.js
function Wi(e) {
	if (typeof e != "object" || !e || b in e || x in e) return e;
	let t = Be(e);
	if (t !== Re && t !== ze) return e;
	var n = /* @__PURE__ */ new Map(), r = Ae(e), i = /* @__PURE__ */ P(0), a = null, o = Vi, s = (e) => {
		if (Vi === o) return e();
		var t = Mi, n = Vi;
		Vr(null), Gr(o);
		var r = e();
		return Vr(t), Gr(n), r;
	};
	return r && n.set("length", /* @__PURE__ */ P(e.length, a)), new Proxy(e, {
		defineProperty(e, t, r) {
			"value" in r && r.configurable !== !1 && r.enumerable !== !1 && r.writable !== !1 || it(), fn(i);
			var o = n.get(t);
			return o === void 0 ? s(() => {
				var e = /* @__PURE__ */ P(r.value, a);
				return n.set(t, e), e;
			}) : pn(o, r.value, !0), !0;
		},
		deleteProperty(e, t) {
			fn(i);
			var r = n.get(t);
			if (r === void 0) {
				if (t in e) {
					let e = s(() => /* @__PURE__ */ P(ie, a));
					n.set(t, e), vn(i);
				}
			} else pn(r, ie), vn(i);
			return !0;
		},
		get(t, r, i) {
			if (r === b) return e;
			var o = n.get(r), c = r in t;
			if (o === void 0 && (!c || Ie(t, r)?.writable) && (o = s(() => /* @__PURE__ */ P(Wi(c ? t[r] : ie), a)), n.set(r, o)), o !== void 0) {
				var l = I(o);
				return l === ie ? void 0 : l;
			}
			return Reflect.get(t, r, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var r = Reflect.getOwnPropertyDescriptor(e, t), i = n.get(t);
			if (i !== void 0) {
				var a = I(i);
				if (a === ie) return;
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
			var r = n.get(t), i = r !== void 0 && r.v !== ie || Reflect.has(e, t);
			return (r !== void 0 || (Pi !== null || Mi !== null) && (!i || Ie(e, t)?.writable)) && (r === void 0 && (r = s(() => /* @__PURE__ */ P(i ? Wi(e[t]) : ie, a)), n.set(t, r)), I(r) === ie) ? !1 : i;
		},
		set(e, t, o, c) {
			fn(i);
			var l = n.get(t), u = t in e;
			if (r && t === "length") for (var d = o; d < l.v; d += 1) {
				var f = n.get(d + "");
				f === void 0 ? d in e && (f = s(() => /* @__PURE__ */ P(ie, a)), n.set(d + "", f)) : pn(f, ie);
			}
			if (l === void 0) (!u || Ie(e, t)?.writable) && (l = s(() => /* @__PURE__ */ P(void 0, a)), pn(l, Wi(o)), n.set(t, l));
			else {
				u = l.v !== ie;
				var p = s(() => Wi(o));
				pn(l, p);
			}
			var m = Reflect.getOwnPropertyDescriptor(e, t);
			if (m?.set && m.set.call(c, o), !u) {
				if (r && typeof t == "string") {
					var h = n.get("length"), g = Number(t);
					Number.isInteger(g) && g >= h.v && pn(h, g + 1);
				}
				vn(i);
			}
			return !0;
		},
		ownKeys(e) {
			I(i);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = n.get(e);
				return t === void 0 || t.v !== ie;
			});
			for (var [r, a] of n) a.v !== ie && !(r in e) && t.push(r);
			return t;
		},
		setPrototypeOf() {
			at();
		}
	});
}
function Gi(e) {
	try {
		if (typeof e == "object" && e && b in e) return e[b];
	} catch {}
	return e;
}
function Ki(e, t) {
	return Object.is(Gi(e), Gi(t));
}
var qi = t((() => {
	ce(), Ui(), Ue(), xn(), ne(), ae(), ct(), ln(), Ft();
})), Ji = t((() => {
	qi();
}));
// node_modules/svelte/src/internal/client/dom/operations.js
function Yi() {
	if (za === void 0) {
		za = window, Ba = document, Va = /Firefox/.test(navigator.userAgent);
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		Ha = Ie(t, "firstChild").get, Ua = Ie(t, "nextSibling").get, Ve(e) && (e[T] = void 0, e[w] = null, e[E] = void 0, e.__e = void 0), Ve(n) && (n[D] = void 0);
	}
}
function Xi(e) {
	return M ? M.createText(e) : document.createTextNode(e);
}
function Zi() {
	return M ? M.createText("") : document.createTextNode("");
}
function Qi() {
	return M ? M.createComment("") : document.createTextNode("");
}
/*@__NO_SIDE_EFFECTS__*/
function $i(e) {
	return M ? M.getFirstChild(e) : Ha.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function ea(e) {
	return M ? M.getNextSibling(e) : Ua.call(e);
}
function ta(e, t) {
	if (!xe) return /* @__PURE__ */ $i(e);
	var n = /* @__PURE__ */ $i(Se);
	if (n === null) n = ha(Se, Zi());
	else if (t && da(n) !== 3) {
		var r = Zi();
		return ga(n, r), he(r), r;
	}
	return t && la(n), he(n), n;
}
function L(e, t = !1) {
	if (!xe) {
		var n = /* @__PURE__ */ $i(e);
		return ua(n) && Sa(n) === "" ? /* @__PURE__ */ ea(n) : n;
	}
	if (t) {
		if (da(Se) !== 3) {
			var r = Zi();
			return Se && ga(Se, r), he(r), r;
		}
		la(Se);
	}
	return Se;
}
function na(e, t = !1) {
	if (!xe) return /* @__PURE__ */ $i(e);
	var n = ta(e, t);
	return _e(e), n;
}
function R(e, t = 1, n = !1) {
	let r = xe ? Se : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ ea(r);
	if (!xe) return r;
	if (n) {
		if (da(r) !== 3) {
			var a = Zi();
			return r === null ? i && _a(i, a) : ga(r, a), he(a), a;
		}
		la(r);
	}
	return he(r), r;
}
function ra(e) {
	if (M) for (var t = M.getFirstChild(e); t !== null;) {
		var n = M.getNextSibling(t);
		M.remove(t), t = n;
	}
	else e.textContent = "";
}
function ia() {
	return tr !== null && (Pi.f & l) !== 0;
}
function aa(e, t, n) {
	return M ? M.createElement(e) : t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function oa() {
	return M ? M.createFragment() : document.createDocumentFragment();
}
function sa(e = "") {
	return M ? M.createComment(e) : document.createComment(e);
}
function ca(e, t, n = "") {
	if (M) M.setAttribute(e, t, n);
	else if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function la(e) {
	if (M || e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && da(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function ua(e) {
	return M ? !!e && da(e) === 8 : e instanceof Comment;
}
function da(e) {
	if (e != null) {
		if (M) {
			let t = M.getNodeType(e);
			return te[t];
		}
		return e.nodeType;
	}
}
function fa(e) {
	return M ? "" : e.nodeName;
}
function pa(e) {
	return M ? M.getLastChild(e) : e.lastChild;
}
function ma(e) {
	return M ? M.getParent(e) : e.parentNode;
}
function ha(e, t) {
	return M ? (M.insert(e, t, null), t) : e.appendChild(t);
}
function ga(e, t) {
	if (M) {
		var n = M.getParent(e);
		M.insert(n, t, e);
	} else e.before(t);
}
function _a(e, t) {
	if (M) {
		var n = M.getParent(e), r = M.getNextSibling(e);
		M.insert(n, t, r);
	} else e.after(t);
}
function va(e) {
	M ? M.remove(e) : e.remove();
}
function ya(e, t) {
	return M ? (M.remove(t), t) : e.removeChild(t);
}
function ba(e, t) {
	M && Xe("textContent"), e.textContent = t;
}
function xa(e, t) {
	M ? M.setText(e, t) : e.nodeValue = t;
}
function Sa(e) {
	return M ? M.getText(e) : e.nodeValue;
}
function Ca(e, t) {
	M ? M.setAttribute(e, "value", t ?? "") : e.value = t ?? "";
}
function wa(e, t) {
	M ? t ? M.setAttribute(e, "checked", "") : M.removeAttribute(e, "checked") : e.checked = t;
}
function Ta(e, t) {
	if (M) {
		M.setAttribute(e, "defaultValue", t);
		return;
	}
	let n = e.value;
	e.defaultValue = t, e.value = n;
}
function Ea(e, t) {
	if (M) {
		t ? M.setAttribute(e, "defaultChecked", "") : M.removeAttribute(e, "defaultChecked");
		return;
	}
	let n = e.checked;
	e.defaultChecked = t, e.checked = n;
}
function Da(e, t) {
	return M ? M.getAttribute(e, t) : e.getAttribute(t);
}
function Oa(e, t) {
	M ? M.removeAttribute(e, t) : e.removeAttribute(t);
}
function ka(e, t) {
	return M ? M.hasAttribute(e, t) : e.hasAttribute(t);
}
function Aa(e, t) {
	M && Xe("innerHTML"), e.innerHTML = t;
}
function ja(e, t) {
	return M && Xe("cloneNode"), e.cloneNode(t);
}
function Ma(e, t) {
	return M && Xe("importNode"), document.importNode(e, t);
}
function Na(e, t, n, r) {
	M ? M.addEventListener(e, t, n, r) : e.addEventListener(t, n, r);
}
function Pa(e, t, n, r) {
	M ? M.removeEventListener(e, t, n, r) : e.removeEventListener(t, n, r);
}
function Fa(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function Ia(e, t) {
	e.style.removeProperty(t);
}
function La(e, t) {
	M ? M.setAttribute(e, "style", t) : e.style.cssText = t;
}
function Ra(e, t, n) {
	e.classList.toggle(t, n);
}
var za, Ba, Va, Ha, Ua, Wa = t((() => {
	Ce(), ce(), Ji(), Ue(), Ui(), lt(), ne(), nr(), ae(), It(), ct();
})), z = t((() => {
	Wa(), Yi();
})), Ga = t((() => {})), B = t((() => {
	Ga(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
})), Ka = t((() => {
	Ce(), ct();
}));
// node_modules/svelte/src/utils.js
function qa(e) {
	return e.endsWith("capture") && e !== "gotpointercapture" && e !== "lostpointercapture";
}
function Ja(e) {
	return Za.includes(e);
}
function Ya(e) {
	return e = e.toLowerCase(), $a[e] ?? e;
}
function Xa(e) {
	return eo.includes(e);
}
var Za, Qa, $a, eo, to, no = t((() => {
	Za = [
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
	], Qa = /* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split("."), $a = {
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
	}, [...Qa], eo = ["touchstart", "touchmove"], to = [
		"$state",
		"$state.raw",
		"$derived",
		"$derived.by"
	], [...to];
}));
// node_modules/svelte/src/internal/client/dom/elements/events.js
function ro(e, t, n, r = {}) {
	var i = M != null;
	function a(...e) {
		if (i) return Rr(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || lo.call(t, a), r.capture || a[fo] !== t) return Rr(() => n?.call(this, a));
	}
	return !i && (e.startsWith("pointer") || e.startsWith("touch") || e === "wheel") ? (a.__removed = !1, wt(() => {
		a.__removed || Na(t, e, a, r);
	})) : Na(t, e, a, r), a;
}
function io(e, t, n, r = {}) {
	var i = ro(t, e, n, r);
	return () => {
		i.__removed = !0, Pa(e, t, i, r);
	};
}
function ao(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = ro(e, t, n, a);
	M == null && (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && sr(() => {
		o.__removed = !0, Pa(t, e, o, a);
	});
}
function oo(e, t, n) {
	(t[uo] ??= {})[e] = n;
}
function so(e) {
	for (var t = 0; t < e.length; t++) po.add(e[t]);
	for (var n of mo) n(e);
}
function co(e) {
	var t = /* @__PURE__ */ new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (!t.has(i)) {
				t.add(i);
				var a = Xa(i);
				for (let t of [e, document]) {
					var o = ho.get(t);
					o === void 0 && (o = /* @__PURE__ */ new Map(), ho.set(t, o));
					var s = o.get(i);
					s === void 0 ? (t.addEventListener(i, lo, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(Ne(po)), mo.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = ho.get(t), a = i.get(r);
			--a == 0 ? (t.removeEventListener(r, lo), i.delete(r), i.size === 0 && ho.delete(t)) : i.set(r, a);
		}
		mo.delete(n);
	};
}
function lo(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[fo] === t)) {
		n || delete e[fo];
		var r = t.ownerDocument, i = e.type, a = e.composedPath?.() || [], o = a[0] || e.target;
		go = e, _o || (_o = !0, setTimeout(() => {
			_o = !1, go = null;
		}));
		var s = 0, c = go === e && e[uo];
		if (c) {
			var l = a.indexOf(c);
			if (l !== -1 && (t === document || t === window)) {
				e[uo] = t;
				return;
			}
			var u = a.indexOf(t);
			if (u === -1) return;
			l <= u && (s = l);
		}
		if (o = a[s] || e.target, o !== t) {
			Fe(e, "currentTarget", {
				configurable: !0,
				get() {
					return o || r;
				}
			});
			var d = Mi, f = Pi;
			Vr(null), Hr(null);
			try {
				for (var p, m = []; o !== null && o !== t;) {
					try {
						var h = o[uo]?.[i];
						h == null || o.disabled && e.target !== o || h.call(o, e);
					} catch (e) {
						p ? m.push(e) : p = e;
					}
					if (e.cancelBubble) {
						n || (e[fo] = t);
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
				e[uo] = t, delete e.currentTarget, Vr(d), Hr(f);
			}
		}
	}
}
var uo, fo, po, mo, ho, go, _o, vo = t((() => {
	jr(), Ue(), no(), Ce(), Dt(), Ui(), zr(), Wa(), It(), uo = Symbol("events"), fo = Symbol("propagation stopped at"), po = /* @__PURE__ */ new Set(), mo = /* @__PURE__ */ new Set(), ho = /* @__PURE__ */ new Map(), go = null, _o = !1;
}));
// node_modules/svelte/src/internal/client/dom/reconciler.js
function yo(e) {
	return xo?.createHTML(e) ?? e;
}
function bo(e) {
	var t = aa("template");
	return Aa(t, yo(e.replaceAll("<!>", "<!---->"))), t.content;
}
var xo, So = t((() => {
	Wa(), xo = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
}));
// node_modules/svelte/src/internal/client/dom/template.js
function Co(e, t) {
	var n = Pi;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function wo(e, t) {
	var n = !!(t & 1), r = !!(t & 2), i, a = !e.startsWith("<!>");
	return () => {
		if (xe) return Co(Se, null), Se;
		i === void 0 && (i = bo(a ? e : "<!>" + e), n || (i = /* @__PURE__ */ $i(i)));
		var t = r || Va ? Ma(i, !0) : ja(i, !0);
		return n ? Co(/* @__PURE__ */ $i(t), pa(t)) : Co(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function To(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (xe) return Co(Se, null), Se;
		if (!o) {
			var e = /* @__PURE__ */ $i(bo(a));
			if (i) for (o = oa(); /* @__PURE__ */ $i(e);) ha(o, /* @__PURE__ */ $i(e));
			else o = /* @__PURE__ */ $i(e);
		}
		var t = ja(o, !0);
		return i ? Co(/* @__PURE__ */ $i(t), pa(t)) : Co(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function Eo(e, t) {
	return /* @__PURE__ */ To(e, t, "svg");
}
function Do(e = "") {
	if (!xe) {
		var t = Xi(e + "");
		return Co(t, t), t;
	}
	var n = Se;
	return da(n) === 3 ? la(n) : (ga(n, n = Zi()), he(n)), Co(n, n), n;
}
function V() {
	if (xe) return Co(Se, null), Se;
	var e = oa(), t = sa(""), n = Qi();
	return ha(e, t), ha(e, n), Co(t, n), e;
}
function H(e, t) {
	if (xe) {
		var n = Pi;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = Se), ge();
	} else e !== null && ga(e, t);
}
function Oo() {
	let e;
	if (xe && Se && da(Se) === 8 && (e = Sa(Se))?.startsWith("$")) {
		let t = e.substring(1);
		return ge(), t;
	}
	return (globalThis.__svelte ??= {}).uid ??= 1, `c${globalThis.__svelte.uid++}`;
}
var ko = t((() => {
	ne(), ae(), It(), Ui(), Ce(), Wa(), So();
}));
// node_modules/svelte/src/reactivity/create-subscriber.js
function Ao(e) {
	let t = 0, n = un(0), r;
	return () => {
		or() && (I(n), hr(() => (t === 0 && (r = Ei(() => e(() => _n(n)))), t += 1, () => {
			wt(() => {
				--t, t === 0 && (r?.(), r = void 0, _n(n));
			});
		})));
	};
}
var jo = t((() => {
	Ui(), jr(), xn(), ln(), ce(), Dt();
}));
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
function Mo(e, t, n, r) {
	new Po(e, t, n, r);
}
var No, Po, Fo = t((() => {
	ne(), ae(), St(), Ke(), jr(), Ui(), Ce(), Dt(), ct(), pe(), ce(), nr(), xn(), ln(), jo(), Wa(), Jt(), It(), lt(), No = d | f, Po = class {
		parent;
		is_pending = !1;
		transform_error;
		#e;
		#t = xe ? Se : null;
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
		#m = Ao(() => (this.#p = un(this.#l), () => {
			this.#p = null;
		}));
		constructor(e, t, n, r) {
			this.#e = e, this.#n = t, this.#r = (e) => {
				var t = Pi;
				t.b = this, t.f |= 128, n(e);
			}, this.parent = Pi.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = _r(() => {
				if (xe) {
					let e = be(this.#t);
					ge();
					let t = e === "[!";
					if (e.startsWith("[?")) {
						let t = JSON.parse(e.slice(2));
						this.#g(t);
					} else t ? this.#y() : this.#h();
				} else this.#b();
			}, No), xe && (this.#e = Se);
		}
		#h() {
			try {
				this.#a = yr(() => this.#r(this.#e));
			} catch (e) {
				this.error(e);
			}
		}
		#g(e) {
			let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#_(e);
			wt(r), t && (this.#s = yr(() => {
				t(this.#e, () => e, () => n);
			}));
		}
		#_(e) {
			var t = !1, n = !1;
			let r = () => {
				this.#v() || (t ? fe() : (t = !0, n && st(), this.#s !== null && Er(this.#s, () => {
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
						Ge(e, this.#i && this.#i.parent);
					}
				}
			};
		}
		#v() {
			return (this.#i.f & (c | u)) !== 0;
		}
		#y() {
			let e = this.#n.pending;
			e && (this.is_pending = !0, this.#o = yr(() => e(this.#e)), wt(() => {
				if (!this.#v()) try {
					var e = this.#c = oa(), t = Qi();
					ha(e, t), this.#a = this.#x(() => {
						try {
							return yr(() => this.#r(t));
						} catch (e) {
							try {
								this.error(e);
							} catch (e) {
								Ge(e, this.#i.parent);
							}
							return null;
						}
					}), this.#a !== null && this.#f.size === 0 && (this.is_pending = !1, ga(this.#e, e), this.#c = null, Er(this.#o, () => {
						this.#o = null;
					}));
				} finally {}
			}));
		}
		#b() {
			try {
				if (this.is_pending = this.has_pending_snippet(), this.#l = 0, this.#a = yr(() => {
					this.#r(this.#e);
				}), this.#f.size === 0) this.is_pending = !1;
				else {
					let t = this.#n.pending;
					if (t) {
						var e = this.#c = oa();
						Ar(this.#a, e), this.#o = yr(() => t(this.#e));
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
			var t = Pi, n = Mi, r = xt;
			Hr(this.#i), Vr(this.#i), mt(this.#i.ctx);
			try {
				return Zn.ensure(), e();
			} finally {
				Hr(t), Vr(n), mt(r);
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
			for (let t of this.#d) Gt(t, a), e.push(t);
			if (this.#d.length = 0, this.#o && Er(this.#o, () => {
				this.#o = null;
			}), this.#c) try {
				ga(this.#e, this.#c), this.#c = null;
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
			r === 1 ? (n.delete(e), n.size === 0 && this.#f.delete(t), wt(() => {
				this.is_pending && !this.#v() && Zn.ensure().schedule(this.#i, o);
			})) : n.set(e, r - 1);
		}
		update_effect_pending(e) {
			this.#l += e, !this.#p || this.#u || (this.#u = !0, wt(() => {
				this.#u = !1, this.#p && mn(this.#p, this.#l);
			}));
		}
		get_effect_pending() {
			return this.#m(), I(this.#p);
		}
		error(e) {
			if (e === re || !this.#n.onerror && !this.#n.failed) throw e;
			Fn?.is_fork ? (this.#a && Fn.skip_effect(this.#a), this.#o && Fn.skip_effect(this.#o), this.#s && Fn.skip_effect(this.#s), Fn.oncommit(() => {
				this.#v() || this.#S(e);
			})) : this.#S(e);
		}
		#S(e) {
			this.#a &&= (Cr(this.#a), null), this.#o &&= (Cr(this.#o), null), this.#s &&= (Cr(this.#s), null), xe && (he(this.#t), ve(), he(ye()));
			let t = this.#n.failed, n = (e) => {
				if (this.#v()) return;
				let { reset: n, invoke_onerror: r } = this.#_(e);
				r(), t && !this.#v() && (this.#s = this.#x(() => {
					try {
						return yr(() => {
							var r = Pi;
							r.b = this, r.f |= 128, t(this.#e, () => e, () => n);
						});
					} catch (e) {
						return Ge(e, this.#i.parent), null;
					}
				}));
			};
			wt(() => {
				if (!this.#v()) {
					var t;
					try {
						t = this.transform_error(e);
					} catch (e) {
						Ge(e, this.#i && this.#i.parent);
						return;
					}
					typeof t == "object" && t && typeof t.then == "function" ? t.then(n, (e) => Ge(e, this.#i && this.#i.parent)) : n(t);
				}
			});
		}
	};
}));
// node_modules/svelte/src/internal/client/render.js
function Io(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[D] ??= Sa(e)) && (e[D] = n, xa(e, `${n}`));
}
function Lo(e, t) {
	return zo(e, t);
}
function Ro(e, t) {
	t.intro = t.intro ?? !1;
	let n = t.target, r = xe, i = Se;
	try {
		for (var a = /* @__PURE__ */ $i(n); a && (da(a) !== 8 || Sa(a) !== "[");) a = /* @__PURE__ */ ea(a);
		if (!a) throw re;
		me(!0), he(a);
		let r = zo(e, {
			...t,
			anchor: a
		});
		return me(!1), r;
	} catch (r) {
		if (r instanceof Error && r.message.split("\n").some((e) => e.startsWith("https://svelte.dev/e/"))) throw r;
		return r !== re && console.warn("Failed to hydrate: ", r), t.recover === !1 && nt(), ra(n), me(!1), Lo(e, t);
	} finally {
		me(r), he(i);
	}
}
function zo(e, t) {
	return Bo(e, t);
}
function Bo(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = fr(() => {
		var u = n ?? ha(t, Qi());
		Mo(u, { pending: () => {} }, (t) => {
			A({});
			var n = xt;
			if (a && (n.c = a), i && (r.$$events = i), xe && Co(t, null), Ho = o, l = e(t, r) || yt(), Ho = !0, xe && (Pi.nodes.end = Se, Se === null || da(Se) !== 8 || Sa(Se) !== "]")) throw ue(), re;
			j();
		}, s);
		var d = c ? null : co(t);
		return () => {
			if (d?.(), u !== n) {
				var e = ma(u);
				e && ya(e, u);
			}
		};
	});
	return Uo.set(l, u), l;
}
function Vo(e, t) {
	let n = Uo.get(e);
	return n ? (Uo.delete(e), n(t)) : Promise.resolve();
}
var Ho, Uo, Wo = t((() => {
	ce(), Wa(), ae(), Ui(), St(), jr(), Ce(), vo(), pe(), ct(), ko(), ne(), Fo(), It(), lt(), nr(), Ho = !0, Uo = /* @__PURE__ */ new WeakMap();
})), Go = t((() => {
	no(), Ye();
})), Ko, qo = t((() => {
	nr(), jr(), ne(), Ce(), Wa(), ce(), It(), lt(), Ko = class {
		anchor;
		#e = /* @__PURE__ */ new Map();
		#t = /* @__PURE__ */ new Map();
		#n = /* @__PURE__ */ new Map();
		#r = /* @__PURE__ */ new Set();
		#i = !0;
		#a = null;
		constructor(e, t = !0) {
			this.anchor = e, this.#i = t, this.#a = M;
		}
		#o = (e) => {
			if (this.#e.has(e)) try {
				var t = this.#e.get(e), n = this.#t.get(t);
				if (n) Or(n), this.#r.delete(t);
				else {
					var r = this.#n.get(t);
					r && (Or(r.effect), this.#t.set(t, r.effect), this.#n.delete(t), va(pa(r.fragment)), ga(this.anchor, r.fragment), n = r.effect, n.f &= ~m);
				}
				this.#s(e);
				for (let [e, r] of this.#t) {
					if (e === t || this.#r.has(e)) continue;
					let i = () => {
						if (Array.from(this.#e.values()).includes(e)) {
							var t = oa();
							Ar(r, t), ha(t, Qi()), this.#n.set(e, {
								effect: r,
								fragment: t
							});
						} else Cr(r);
						this.#r.delete(e), this.#t.delete(e);
					};
					this.#i || !n ? (this.#r.add(e), Er(r, i, !1)) : i();
				}
			} finally {}
		};
		#s = (e) => {
			for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
			let t = Array.from(this.#e.values());
			for (let [e, n] of this.#n) t.includes(e) || (Cr(n.effect), this.#n.delete(e));
		};
		ensure(e, t) {
			var n = Fn, r = ia();
			if (t && !this.#t.has(e) && !this.#n.has(e)) {
				if (r) {
					var i = oa(), a = Qi();
					ha(i, a);
					var o = yr(() => t(a));
					o.f |= m, n.unskip_new_effect(o), this.#n.set(e, {
						effect: o,
						fragment: i
					});
				} else this.#t.set(e, yr(() => t(this.anchor)));
			}
			if (this.#e.set(n, e), r) {
				for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
				for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
				n.oncommit(this.#o), n.ondiscard(this.#s);
			} else xe && (this.anchor = Se), this.#o(n);
		}
	};
})), Jo = t((() => {
	ne(), Ce(), St(), Wa(), Ue();
})), Yo = t((() => {
	ne(), Wa(), Dt(), nr(), It();
})), Xo = t((() => {
	jr(), ko(), Wa(), vo(), ct(), It(), Yo();
}));
// node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function U(e, t, ...n) {
	var r = new Ko(e);
	_r(() => {
		let e = t() ?? null;
		r.ensure(e, e && ((t) => e(t, ...n)));
	}, d);
}
var Zo = t((() => {
	ne(), jr(), St(), Ce(), So(), ko(), ct(), ce(), Wa(), Go(), qo(), Jo(), It(), Xo(), Ue();
}));
// node_modules/svelte/src/index-client.js
function Qo(e) {
	xt === null && qe("onMount"), cr(() => {
		let t = Ei(e);
		if (typeof t == "function") return t;
	});
}
var $o = t((() => {
	Ui(), Ue(), X(), ct(), lt(), St(), nr(), Ka(), Wo(), Zo();
})), es = t((() => {
	X(), $o(), jr();
})), ts = t((() => {
	ne(), no(), Ui();
})), ns = t((() => {
	Wa();
})), rs = t((() => {
	ne(), Ce(), jr(), xn(), Wo(), Ui();
})), is = t((() => {
	Ue(), ne(), St(), no();
})), as = t((() => {
	ct(), St();
})), os = t((() => {
	Pt(), jr(), Ui(), Ft();
})), ss = t((() => {
	Wt(), Ui(), Ce(), ko();
})), cs = t((() => {
	It(), ct();
}));
// node_modules/svelte/src/internal/client/dom/blocks/await.js
function ls(e, t, n, r, i) {
	xe && ge();
	var a = bt(), o = ie, s = a ? un(o) : /* @__PURE__ */ dn(o, !1, !1), c = a ? un(o) : /* @__PURE__ */ dn(o, !1, !1);
	s.f |= g, c.f |= g;
	var l = new Ko(e), u = {}, d = /* @__PURE__ */ new Map(), p = (e) => {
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
		var t = Vt(e);
		return d.has(e) && t.linked ? t : null;
	};
	_r(() => {
		var a = Pi, o = Fn, f = t(), g = {}, v = o.is_fork && ia();
		if ((v || d.has(o)) && (d.set(o, g), o.oncommit(p), o.ondiscard(m)), !v) {
			for (let e of d.keys()) !e.is_fork && e !== o && d.set(e, null);
			u = g;
		}
		let y = xe && Te(f) === (Sa(e) === "[!");
		if (y && (he(ye()), me(!1)), Te(f)) {
			var b = Rt(), x = !1;
			let e = (e) => {
				if (!(a.f & 16384 || !h(g, o))) {
					x = !0;
					var t = _(o);
					if (t !== null) {
						var n = Fn;
						b(t);
						try {
							e((e, n) => t.capture(e, n, e.equals(n)));
						} catch (e) {
							Ge(e, a);
						} finally {
							zt(!1), t.flush(), n?.linked && n.activate();
						}
					} else {
						b(null), Fn === o && o.deactivate(), Zn.ensure();
						try {
							e(mn);
						} catch (e) {
							Ge(e, a);
						} finally {
							zt(!1), Un || Tn();
						}
					}
				}
			};
			f.then((t) => {
				e((e) => {
					e(s, t), l.ensure(ds, r && ((e) => r(e, s)));
				});
			}, (t) => {
				e((e) => {
					if (e(c, t), l.ensure(fs, i && ((e) => i(e, c))), !i) throw t;
				});
			}), xe ? l.ensure(us, n) : wt(() => {
				x || e(() => {
					l.ensure(us, n);
				});
			});
		} else _(o) === o ? o.capture(s, f, s.equals(f)) : mn(s, f), l.ensure(ds, r && ((e) => r(e, s)));
		y && me(!0);
	}, f);
}
var us, ds, fs, ps = t((() => {
	Ue(), jr(), xn(), Ce(), Dt(), Wa(), ae(), ne(), St(), nr(), qo(), Wt(), ce(), Ui(), Ke(), us = 0, ds = 1, fs = 2;
}));
// node_modules/svelte/src/internal/client/dom/blocks/if.js
function W(e, t, n = !1) {
	var r;
	xe && (r = Se, ge());
	var i = new Ko(e), a = n ? d : 0;
	function o(e, t) {
		if (xe) {
			var n = be(r);
			if (e !== parseInt(n.substring(1))) {
				var a = ye();
				he(a), i.anchor = a, me(!1), i.ensure(e, t), me(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	_r(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, o(n, t);
		}), e || o(-1, null);
	}, a);
}
var ms = t((() => {
	ne(), Ce(), jr(), qo();
}));
// node_modules/svelte/src/internal/client/dom/blocks/key.js
function hs(e, t, n) {
	xe && ge();
	var r = new Ko(e), i = !bt();
	_r(() => {
		var e = t();
		e !== e && (e = gs), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
var gs, _s = t((() => {
	St(), jr(), Ce(), qo(), gs = Symbol("NaN");
}));
// node_modules/clsx/dist/clsx.mjs
function vs(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = vs(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function G() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = vs(e)) && (r && (r += " "), r += t);
	return r;
}
var ys = t((() => {}));
// node_modules/svelte/src/internal/shared/attributes.js
function bs(e) {
	return typeof e == "object" ? G(e) : e ?? "";
}
function xs(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) {
		for (var i of Object.keys(n)) if (n[i]) r = r ? r + " " + i : i;
		else if (r.length) for (var a = i.length, o = 0; (o = r.indexOf(i, o)) >= 0;) {
			var s = o + a;
			(o === 0 || Ts.includes(r[o - 1])) && (s === r.length || Ts.includes(r[s])) ? r = (o === 0 ? "" : r.substring(0, o)) + r.substring(s + 1) : o = s;
		}
	}
	return r === "" ? null : r;
}
function Ss(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function Cs(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
function ws(e, t) {
	if (t) {
		var n = "", r, i;
		if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
			e = String(e).replaceAll(/\/\*.*?\*\//g, "").trim();
			var a = !1, o = 0, s = !1, c = [];
			r && c.push(...Object.keys(r).map(Cs)), i && c.push(...Object.keys(i).map(Cs));
			var l = 0, u = -1;
			let t = e.length;
			for (var d = 0; d < t; d++) {
				var f = e[d];
				if (s ? f === "/" && e[d - 1] === "*" && (s = !1) : a ? a === f && (a = !1) : f === "/" && e[d + 1] === "*" ? s = !0 : f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" && o--, !s && a === !1 && o === 0) {
					if (f === ":" && u === -1) u = d;
					else if (f === ";" || d === t - 1) {
						if (u !== -1) {
							var p = Cs(e.substring(l, u).trim());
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
		return r && (n += Ss(r)), i && (n += Ss(i, !0)), n = n.trim(), n === "" ? null : n;
	}
	return e == null ? null : String(e);
}
var Ts, Es = t((() => {
	ys(), Ue(), Ts = [..." 	\n\r\f\xA0\v﻿"];
})), Ds = t((() => {
	jr(), Ce(), Wa(), Es(), It();
}));
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function Os(e, t) {
	return t;
}
function ks(e, t, n) {
	for (var r = [], i = t.length, a, o = 0; o < i; o++) {
		let n = t[o];
		Er(n, () => {
			if (a) {
				if (a.pending.delete(n), a.done.add(n), a.pending.size === 0) {
					var t = e.outrogroups;
					js(e, Ne(a.done)), t.delete(a), t.size === 0 && (e.outrogroups = null);
				}
			} else r.push(n);
		}, !1);
	}
	if (r.length === i) {
		var s = n !== null && e.pending.size === 0;
		if (s) {
			var c = n, l = ma(c);
			ra(l), ha(l, c), e.items.clear();
		}
		js(e, t, !s);
	} else {
		a = {
			pending: new Set(t),
			done: new Set(r)
		};
		for (let e of r) a.pending.delete(e);
		(e.outrogroups ??= /* @__PURE__ */ new Set()).add(a);
	}
}
function As(e) {
	var t = /* @__PURE__ */ new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function js(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? As(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= m, Ar(a, oa()), a !== e.effect.last && (zs(e, a.prev, a.next), zs(e, e.effect.last, a), zs(e, a, null))) : Cr(t[i], n);
	}
}
function Ms(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
function Ns() {
	var e = Bs.get(M ?? Vs);
	if (e) return e;
	var t = Qi();
	return M && ha(oa(), t), Bs.set(M ?? Vs, t), t;
}
function Ps(e, t, n, r, i, a = null) {
	var o = e, s = /* @__PURE__ */ new Map();
	if (t & 4) {
		var c = e;
		o = xe ? he(/* @__PURE__ */ $i(c)) : ha(c, Qi());
	}
	xe && ge();
	var l = null, u = /* @__PURE__ */ $t(() => {
		var e = n();
		return Ae(e) ? e : e == null ? [] : Ne(e);
	}), d = /* @__PURE__ */ new Map(), f = !0;
	function p(e) {
		if (!(_.effect.f & 16384)) {
			try {
				_.pending.delete(e);
				var n = I(u);
				_.fallback = l, Is(_, n, o, t, r), l !== null && (n.length === 0 ? l.f & 33554432 ? (l.f ^= m, Rs(l, null, o)) : Or(l) : Er(l, () => {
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
				e ??= As(_), !e.has(t) && !Ms(_, t) && Cr(t);
			}
			t = n;
		}
	}
	var _ = {
		effect: _r(() => {
			var e = I(u), c = e.length;
			let g = !1;
			xe && be(o) === "[!" != (c === 0) && (o = ye(), he(o), me(!1), g = !0);
			for (var _ = /* @__PURE__ */ new Set(), v = Fn, y = ia(), b = 0; b < c; b += 1) {
				xe && da(Se) === 8 && Sa(Se) === "]" && (o = Se, g = !0, me(!1));
				var x = e[b], S = r(x, b), C = f ? null : s.get(S);
				C ? (C.v && mn(C.v, x), C.i && mn(C.i, b), y && v.unskip_effect(C.e)) : (C = Ls(s, f ? o : Ns(), x, S, b, i, t, n), f || (C.e.f |= m, y && v.unskip_new_effect(C.e)), s.set(S, C)), _.add(S);
			}
			if (c === 0 && a && !l && (f ? l = yr(() => a(o)) : (l = yr(() => a(Ns())), l.f |= m, y && v.unskip_new_effect(l))), y && l !== null && (c === 0 ? v.unskip_effect(l) : v.skip_effect(l)), c > _.size && Ze("", "", ""), xe && c > 0 && he(ye()), !f) {
				if (d.set(v, _), y) {
					for (let [e, t] of s) _.has(e) || v.skip_effect(t.e);
					v.oncommit(p), v.ondiscard(h);
				} else p(v);
			}
			g && me(!0), I(u);
		}),
		flags: t,
		items: s,
		pending: d,
		outrogroups: null,
		fallback: l
	};
	f = !1, xe && (o = Se);
}
function Fs(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function Is(e, t, n, r, i) {
	var a = !!(r & 8), o = t.length, s = e.items, c = Fs(e.effect.first), l, u = null, d, f = [], p = [], h, g, _, v;
	if (a) for (v = 0; v < o; v += 1) h = t[v], g = i(h, v), _ = s.get(g).e, _.f & 33554432 || (_.nodes?.a?.measure(), (d ??= /* @__PURE__ */ new Set()).add(_));
	for (v = 0; v < o; v += 1) {
		if (h = t[v], g = i(h, v), _ = s.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (Or(_), a && (_.nodes?.a?.unfix(), (d ??= /* @__PURE__ */ new Set()).delete(_))), _.f & 33554432) {
			if (_.f ^= m, _ === c) Rs(_, null, n);
			else {
				var y = u ? u.next : c;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), zs(e, u, _), zs(e, _, y), Rs(_, y, n), u = _, f = [], p = [], c = Fs(u.next);
				continue;
			}
		}
		if (_ !== c) {
			if (l !== void 0 && l.has(_)) {
				if (f.length < p.length) {
					var b = p[0], x;
					u = b.prev;
					var S = f[0], C = f[f.length - 1];
					for (x = 0; x < f.length; x += 1) Rs(f[x], b, n);
					for (x = 0; x < p.length; x += 1) l.delete(p[x]);
					zs(e, S.prev, C.next), zs(e, u, S), zs(e, C, b), c = b, u = C, --v, f = [], p = [];
				} else l.delete(_), Rs(_, c, n), zs(e, _.prev, _.next), zs(e, _, u === null ? e.effect.first : u.next), zs(e, u, _), u = _;
				continue;
			}
			for (f = [], p = []; c !== null && c !== _;) (l ??= /* @__PURE__ */ new Set()).add(c), p.push(c), c = Fs(c.next);
			if (c === null) continue;
		}
		_.f & 33554432 || f.push(_), u = _, c = Fs(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (js(e, Ne(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (c !== null || l !== void 0) {
		var w = [];
		if (l !== void 0) for (_ of l) _.f & 8192 || w.push(_);
		for (; c !== null;) !(c.f & 8192) && c !== e.fallback && w.push(c), c = Fs(c.next);
		var T = w.length;
		if (T > 0) {
			var E = r & 4 && o === 0 ? n : null;
			if (a) {
				for (v = 0; v < T; v += 1) w[v].nodes?.a?.measure();
				for (v = 0; v < T; v += 1) w[v].nodes?.a?.fix();
			}
			ks(e, w, E);
		}
	}
	a && wt(() => {
		if (d !== void 0) for (_ of d) _.nodes?.a?.apply();
	});
}
function Ls(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? un(n) : /* @__PURE__ */ dn(n, !1, !1) : null, l = o & 2 ? un(i) : null;
	return {
		v: c,
		i: l,
		e: yr(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function Rs(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 33554432) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ ea(r);
		if (ga(a, r), r === i) return;
		r = o;
	}
}
function zs(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
var Bs, Vs, Hs = t((() => {
	ae(), Ce(), Wa(), jr(), xn(), Ue(), ne(), Dt(), Ui(), ce(), cn(), nr(), ct(), ln(), It(), lt(), Bs = /* @__PURE__ */ new WeakMap(), Vs = {};
})), Us = t((() => {
	jr(), Ce(), ko(), no(), St(), Wa(), Ui(), ne(), Jo();
})), Ws = t((() => {
	Jo(), Ce(), Wa(), ko();
}));
// node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
function K(e, t, n) {
	var r;
	xe && (r = Se, ge());
	var i = new Ko(e);
	_r(() => {
		var e = t() ?? null;
		if (xe && be(r) === "[" != (e !== null)) {
			var a = ye();
			he(a), i.anchor = a, me(!1), i.ensure(e, e && ((t) => n(t, e))), me(!0);
		} else i.ensure(e, e && ((t) => n(t, e)));
	}, d);
}
var Gs = t((() => {
	ne(), jr(), Ce(), qo(), ae();
})), Ks, qs, Js = t((() => {
	Ue(), ce(), Ks = () => performance.now(), qs = {
		tick: (e) => requestAnimationFrame(e),
		now: () => Ks(),
		tasks: /* @__PURE__ */ new Set()
	};
}));
// node_modules/svelte/src/internal/client/loop.js
function Ys() {
	let e = qs.now();
	qs.tasks.forEach((t) => {
		t.c(e) || (qs.tasks.delete(t), t.f());
	}), qs.tasks.size !== 0 && qs.tick(Ys);
}
function Xs(e) {
	let t;
	return qs.tasks.size === 0 && qs.tick(Ys), {
		promise: new Promise((n) => {
			qs.tasks.add(t = {
				c: e,
				f: n
			});
		}),
		abort() {
			qs.tasks.delete(t);
		}
	};
}
var Zs = t((() => {
	Js();
}));
// node_modules/svelte/src/internal/client/dom/elements/transitions.js
function Qs(e, t) {
	Rr(() => {
		e.dispatchEvent(new CustomEvent(t));
	});
}
function $s(e) {
	if (e === "float") return "cssFloat";
	if (e === "offset") return "cssOffset";
	if (e.startsWith("--")) return e;
	let t = e.split("-");
	return t.length === 1 ? t[0] : t[0] + t.slice(1).map((e) => e[0].toUpperCase() + e.slice(1)).join("");
}
function ec(e) {
	let t = {}, n = e.split(";");
	for (let e of n) {
		let [n, r] = e.split(":");
		if (!n || r === void 0) break;
		let i = $s(n.trim());
		t[i] = r.trim();
	}
	return t;
}
function tc(e, t, n, r) {
	var i = !!(e & 1), a = !!(e & 2), o = i && a, s = !!(e & 4), c = o ? "both" : i ? "in" : "out", l, u = t.inert, d = t.style.overflow, f, p;
	function m() {
		return Rr(() => l ??= n()(t, r?.() ?? {}, { direction: c }));
	}
	var h = {
		is_global: s,
		in() {
			t.inert = u, i ? (a || f?.abort(), f = nc(t, m(), p, 1, () => {
				Qs(t, "introstart");
			}, () => {
				Qs(t, "introend"), f?.abort(), f = l = void 0, t.style.overflow = d;
			})) : (p?.abort(), p?.reset?.());
		},
		out(e) {
			a ? (t.inert = !0, p = nc(t, m(), f, 0, () => {
				Qs(t, "outrostart");
			}, () => {
				Qs(t, "outroend"), e?.();
			})) : (e?.(), l = void 0);
		},
		stop: () => {
			f?.abort(), p?.abort();
		}
	}, g = Pi;
	if ((g.nodes.t ??= []).push(h), i && Ho) {
		var _ = s;
		if (!_) {
			for (var v = g.parent; v && v.f & 65536;) for (; (v = v.parent) && !(v.f & 16););
			_ = !v || !!(v.f & 32768);
		}
		_ && pr(() => {
			Ei(() => h.in());
		});
	}
}
function nc(e, t, n, r, i, a) {
	var o = r === 1, s = !1;
	if (we(t)) {
		var c;
		return wt(() => {
			s || (c = nc(e, t({ direction: o ? "in" : "out" }), n, r, i, a));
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
	let { delay: l = 0, duration: u = 0, css: d, tick: f, easing: p = rc } = t ?? {};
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
				var c = ec(d(r, 1 - r));
				m = e.animate([c], {
					duration: 0,
					fill: "forwards"
				});
			}
			g();
		} else {
			var l = [], _ = !1;
			if (d) for (var v = Math.ceil(s / (1e3 / 60)), y = 0; y <= v; y += 1) {
				var b = t + a * p(y / v), x = ec(d(b, 1 - b));
				l.push(x), _ ||= x.overflow === "hidden";
			}
			_ && (e.style.overflow = "hidden"), h = () => {
				var e = m.currentTime;
				return t + a * p(e / s);
			}, f && Xs(() => {
				if (m.playState !== "running") return !1;
				var e = h();
				return f(e, 1 - e), !0;
			}), m = e.animate(l, {
				duration: s,
				fill: "forwards"
			}), m.onfinish = g;
		}
	}
	return !u && !l ? _() : wt(() => {
		if (!s) {
			var t = [];
			if (o && n === void 0 && (f && f(0, 1), d)) {
				var r = ec(d(0, 1));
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
			s = !0, m && (m.cancel(), m.effect = null, m.onfinish = He);
		},
		deactivate: () => {
			a = He;
		},
		reset: () => {
			r === 0 && f?.(1, 0);
		},
		t: () => h()
	};
}
var rc, ic = t((() => {
	Ue(), jr(), Ui(), Zs(), Wo(), ae(), ne(), Dt(), zr(), rc = (e) => e;
})), ac = t((() => {
	Ce(), Wa(), jr(), Wo(), Ui(), St(), ne(), ko(), no(), qo(), ic(), Jo();
})), oc = t((() => {
	Ce(), Wa(), jr(), ne();
}));
// node_modules/svelte/src/internal/client/dom/css.js
function sc(e, t) {
	pr(() => {
		e = Pi?.parent?.nodes?.start ?? e;
		var n = e.getRootNode(), r = n.host ? n : n.head ?? n.ownerDocument.head;
		if (!r.querySelector("#" + t.hash)) {
			let e = aa("style");
			e.id = t.hash, ba(e, t.code), ha(r, e);
		}
	});
}
var cc = t((() => {
	ce(), ns(), jr(), Wa(), Ui();
}));
// node_modules/svelte/src/internal/client/dom/elements/actions.js
function lc(e, t, n) {
	pr(() => {
		var r = Ei(() => t(e, n?.()) || {});
		if (n && r?.update) {
			var i = !1, a = {};
			hr(() => {
				var e = n();
				Di(e), i && kt(a, e) && (a = e, r.update(e));
			}), i = !0;
		}
		if (r?.destroy) return () => r.destroy();
	});
}
var uc = t((() => {
	jr(), Ui();
}));
// node_modules/svelte/src/internal/client/dom/elements/attachments.js
function dc(e, t) {
	var n = void 0, r;
	vr(() => {
		n !== (n = t()) && (r &&= (Cr(r), null), n && (r = yr(() => {
			pr(() => n(e));
		})));
	});
}
var fc = t((() => {
	jr();
}));
// node_modules/svelte/src/internal/client/dom/elements/class.js
function pc(e, t, n, r, i, a) {
	var o = e[T];
	if (xe || o !== n || o === void 0) {
		var s = xs(n, r, a);
		xe && s === Da(e, "class") || (s == null ? Oa(e, "class") : t ? e.className = s : ca(e, "class", s)), e[T] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && Ra(e, c, l);
	}
	return a;
}
var mc = t((() => {
	Es(), lt(), It(), ne(), Ce(), Wa();
}));
// node_modules/svelte/src/internal/client/dom/elements/style.js
function hc(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? Ia(e, i) : Fa(e, i, a, r));
	}
}
function gc(e, t, n, r) {
	var i = e[E];
	if (xe || i !== t) {
		var a = ws(t, r);
		xe && a === Da(e, "style") || (a == null ? Oa(e, "style") : La(e, a)), e[E] = t;
	} else r && (Array.isArray(r) ? (hc(e, n?.[0], r[0]), hc(e, n?.[1], r[1], "important")) : hc(e, n, r));
	return r;
}
var _c = t((() => {
	Es(), lt(), It(), ne(), Ce(), Wa();
}));
// node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function vc(e, t) {
	t ? ka(e, "selected") || ca(e, "selected", "") : Oa(e, "selected");
}
function yc(e, t) {
	var n = !("__defaultValue" in e);
	(n || e.__defaultValue !== t) && (e.__defaultValue = t, bc(e, !n || "__value" in e));
}
function bc(e, t) {
	var n = e.__defaultValue, r = e.multiple, i = r ? n ?? [] : null;
	if (!r || Ae(i)) {
		var a = e.selectedIndex, o = t && r ? new Set(e.selectedOptions) : null;
		for (var s of e.options) {
			var c = Cc(s);
			vc(s, r ? i.includes(c) : Ki(c, n));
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
function xc(e, t, n = !1) {
	if (e.multiple) {
		if (t == null) return;
		if (!Ae(t)) return de();
		for (var r of e.options) r.selected = t.includes(Cc(r));
	} else {
		for (r of e.options) if (Ki(Cc(r), t)) {
			r.selected = !0;
			return;
		}
		n && t === void 0 || (e.selectedIndex = -1);
	}
}
function Sc(e) {
	var t = new MutationObserver((t) => {
		t.every(wc) || ("__defaultValue" in e && bc(e, !1), "__value" in e && xc(e, e.__value));
	});
	t.observe(e, {
		childList: !0,
		subtree: !0,
		attributes: !0,
		attributeFilter: ["value"]
	}), sr(() => {
		t.disconnect();
	});
}
function Cc(e) {
	return "__value" in e ? e.__value : e.value;
}
function wc(e) {
	if (e.target.closest("selectedcontent") !== null) return !0;
	if (e.type === "childList") {
		var t = [...e.addedNodes, ...e.removedNodes];
		return t.length > 0 && t.every((e) => e.nodeName === "SELECTEDCONTENT");
	}
	return !1;
}
var Tc = t((() => {
	jr(), zr(), qi(), Ue(), pe(), nr(), Wa();
}));
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
function Ec(e) {
	if (xe) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, ka(e, "value")) {
					var n = e.value;
					Dc(e, "value", null), e.value = n;
				}
				if (ka(e, "checked")) {
					var r = e.checked;
					Dc(e, "checked", null), e.checked = r;
				}
			}
		};
		e[O] = n, wt(n), Fr();
	}
}
function Dc(e, t, n, r) {
	var i = Ac(e);
	if (!(xe && (i[t] = Da(e, t), t === "src" || t === "srcset" || t === "href" && fa(e) === Ic))) {
		var a = i[t];
		a !== (i[t] = n) && (t === "loading" && (e[C] = n), n == null ? Oa(e, t) : typeof n != "string" && jc(e).has(t) ? e[t] = n : (!xe || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && ca(e, t, n));
	}
}
function Oc(e, t, n, r, i = !1, a = !1) {
	xe && i && fa(e) === Lc && ("defaultValue" in n || "defaultChecked" in n || Ec(e));
	var o = Ac(e), s = o[Pc], c = !o[Fc];
	let l = xe && s;
	l && me(!1);
	var u = t || {}, d = fa(e) === Rc, f = fa(e) === zc;
	try {
		for (var p in t) !(p in n) && p[0] + p[1] !== "$$" && (n[p] = null);
		n.class ? n.class = bs(n.class) : (r || n[Mc]) && (n.class = null), n[Nc] && (n.style ??= null);
		var m = jc(e);
		if (M == null && fa(e) === Lc && "type" in n && ("value" in n || "__value" in n)) {
			var h = n.type;
			(h !== u.type || h === void 0 && e.hasAttribute("type")) && (u.type = h, Dc(e, "type", h, a));
		}
		for (let i in n) {
			let l = n[i];
			if (d && i === "value" && l == null) e.value = e.__value = "", u[i] = l;
			else if (i === "class") pc(e, M == null && e.namespaceURI === "http://www.w3.org/1999/xhtml", l, r, t?.[Mc], n[Mc]), u[i] = l, u[Mc] = n[Mc];
			else if (i === "style") gc(e, l, t?.[Nc], n[Nc]), u[i] = l, u[Nc] = n[Nc];
			else {
				var g = u[i];
				if (l !== g || l === void 0 && ka(e, i)) {
					u[i] = l;
					var _ = i[0] + i[1];
					if (_ !== "$$" && !(_ !== "on" && i.length > 2 && _.toLowerCase() === "on")) {
						if (_ === "on") {
							let t = {}, n = "$$" + i, r = i.slice(2);
							var v = M == null && Ja(r);
							if (qa(r) && (r = r.slice(0, -7), t.capture = !0), !v && g) {
								if (l != null) continue;
								Pa(e, r, u[n], t), u[n] = null;
							}
							if (v) oo(r, e, l), so([r]);
							else if (l != null) {
								function a(...e) {
									u[i].apply(this, e);
								}
								u[n] = ro(r, e, a, t);
							}
						} else if (i === "style") Dc(e, i, l);
						else if (i === "autofocus") M == null ? Pr(e, !!l) : l ? ca(e, i, l) : Oa(e, i);
						else if (!s && (i === "__value" || i === "value" && l != null)) e.__value = l, (g == null || e.value !== l || l === 0 && e.nodeName === Bc) && Ca(e, l);
						else if (i === "selected" && d) vc(e, l);
						else {
							var y = i;
							c || (y = Ya(y));
							var b = y === "defaultValue" || y === "defaultChecked";
							if (f && y === "defaultValue") continue;
							if (l == null && !s && !b) {
								if (o[i] = null, (y === "value" || y === "checked") && M == null) {
									let n = e, r = t === void 0;
									if (y === "value") {
										let e = n.defaultValue;
										Oa(n, y), Ta(n, e), Ca(n, n.__value = r ? e : null);
									} else {
										let e = n.defaultChecked;
										Oa(n, y), Ea(n, e), wa(n, r ? e : !1);
									}
								} else Oa(e, i), y === "value" && (e.__value = null);
							} else b && M != null ? (y === "defaultValue" ? Ta(e, l) : Ea(e, l), y in o && (o[y] = ie)) : b || (s || typeof l != "string") && m.has(y) ? (e[y] = l, y in o && (o[y] = ie)) : typeof l != "function" && Dc(e, y, l, a);
						}
					}
				}
			}
		}
	} finally {
		l && me(!0);
	}
	return u;
}
function kc(e, t, n = [], r = [], i = [], a, o = !1, s = !1) {
	Lt(i, n, r, (n) => {
		var r = void 0, i = {}, c = fa(e) === zc, l = !1;
		if (vr(() => {
			var u = t(...n.map(I)), d = Oc(e, r, u, a, o, s);
			if (l && c) {
				var f = e;
				"defaultValue" in u && yc(f, u.defaultValue), "value" in u && xc(f, u.value);
			}
			for (let e of Object.getOwnPropertySymbols(i)) u[e] || Cr(i[e]);
			for (let t of Object.getOwnPropertySymbols(u)) {
				var p = u[t];
				t.description !== "@attach" || r && p === r[t] || (i[t] && Cr(i[t]), i[t] = yr(() => dc(e, () => p))), d[t] = p;
			}
			r = d;
		}), c) {
			var u = e;
			pr(() => {
				var e = r;
				"defaultValue" in e && yc(u, e.defaultValue), xc(u, e.value, !0), Sc(u);
			});
		}
		l = !0;
	});
}
function Ac(e) {
	return e[w] ??= {
		[Pc]: fa(e).includes("-"),
		[Fc]: M == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
function jc(e) {
	if (M) return Hc;
	var t = Da(e, "is"), n = t || fa(e), r = Vc.get(n);
	if (r) return r;
	r = /* @__PURE__ */ new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || Vc.set(n, r);
	for (var i, a = e, o = Element.prototype; o !== a;) {
		for (var s in i = Le(a), i) i[s].set && s !== "innerHTML" && s !== "textContent" && s !== "innerText" && r.add(s);
		a = Be(a);
	}
	return r;
}
var Mc, Nc, Pc, Fc, Ic, Lc, Rc, zc, Bc, Vc, Hc, Uc = t((() => {
	ce(), Ce(), Ue(), vo(), Lr(), pe(), ne(), Dt(), no(), Ui(), fc(), Es(), mc(), _c(), ae(), jr(), Tc(), Wt(), Wa(), It(), Mc = Symbol("class"), Nc = Symbol("style"), Pc = Symbol("is custom element"), Fc = Symbol("is html"), Ic = ee ? "link" : "LINK", Lc = ee ? "input" : "INPUT", Rc = ee ? "option" : "OPTION", zc = ee ? "select" : "SELECT", Bc = ee ? "progress" : "PROGRESS", Vc = /* @__PURE__ */ new Map(), Hc = /* @__PURE__ */ new Set();
})), Wc = t((() => {
	Ce(), Wa(), So(), fc();
})), Gc = t((() => {
	zr();
})), Kc = t((() => {
	jr(), zr(), ct(), qi(), Dt(), Ce(), Ui(), nr();
})), qc = t((() => {
	jr(), zr();
})), Jc = t((() => {
	zr();
})), Yc = t((() => {
	jr(), Ue();
}));
// node_modules/svelte/src/internal/client/dom/elements/bindings/size.js
function Xc(e, t, n) {
	var r = Qc.observe(e, () => n(e[t]));
	pr(() => (Ei(() => n(e[t])), r));
}
var Zc, Qc, $c = t((() => {
	jr(), Ui(), Zc = class e {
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
	}, Qc = /* @__PURE__ */ new Zc({ box: "border-box" });
}));
// node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function el(e, t) {
	return e === t || e?.[b] === t;
}
function tl(e = yt(), t, n, r) {
	var i = xt.r, a = Pi;
	return pr(() => {
		var o, s;
		return hr(() => {
			o = s, s = r?.() || [], Ei(() => {
				el(n(...s), e) || (t(e, ...s), o && el(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && el(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
var nl = t((() => {
	ne(), St(), jr(), Ui();
})), rl = t((() => {
	jr(), zr();
})), il = t((() => {
	jr(), zr();
})), al = t((() => {
	Ue(), jr(), vo();
})), ol = t((() => {
	Ue(), St(), cn(), jr(), Ui();
})), sl = t((() => {
	xn(), Ui(), Ue();
})), cl = t((() => {
	Ui(), Ue();
})), ll = t((() => {
	Ue(), cl();
}));
// node_modules/svelte/src/internal/client/reactivity/store.js
function ul(e) {
	var t = dl;
	try {
		return dl = !1, [e(), dl];
	} finally {
		dl = t;
	}
}
var dl, fl = t((() => {
	cl(), ll(), Ue(), Ui(), jr(), xn(), dl = !1;
}));
// node_modules/svelte/src/internal/client/reactivity/props.js
/*#__NO_SIDE_EFFECTS__*/
function q(e, t, n) {
	return new Proxy({
		props: e,
		exclude: t
	}, pl);
}
function J(...e) {
	return new Proxy({ props: e }, ml);
}
function Y(e, t, n, r) {
	var i = !0, a = !!(n & 8), o = !!(n & 16), s = r, c = !0, l = void 0, u = () => o && i ? (l ??= /* @__PURE__ */ Xt(r), I(l)) : (c && (c = !1, s = o ? Ei(r) : r), s);
	let d;
	if (a) {
		var f = b in e || S in e;
		d = Ie(e, t)?.set ?? (f && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	a ? [p, m] = ul(() => e[t]) : p = e[t], p === void 0 && r !== void 0 && (p = u(), d && (i && rt(t), d(p)));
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
	var _ = !1, v = (n & 1 ? Xt : $t)(() => (_ = !1, h()));
	a && I(v);
	var y = Pi;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? I(v) : i && a ? Wi(e) : e;
			return F(v, n), _ = !0, s !== void 0 && (s = n), e;
		}
		return ki && _ || y.f & 16384 ? v.v : I(v);
	});
}
var pl, ml, hl = t((() => {
	ce(), ae(), Ue(), xn(), cn(), Ui(), ct(), ne(), qi(), fl(), lt(), pl = {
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
	}, ml = {
		get(e, t) {
			let n = e.props.length;
			for (; n--;) {
				let r = e.props[n];
				if (we(r) && (r = r()), typeof r == "object" && r && t in r) return r[t];
			}
		},
		set(e, t, n) {
			let r = e.props.length;
			for (; r--;) {
				let i = e.props[r];
				we(i) && (i = i());
				let a = Ie(i, t);
				if (a && a.set) return a.set(n), !0;
			}
			return !1;
		},
		getOwnPropertyDescriptor(e, t) {
			let n = e.props.length;
			for (; n--;) {
				let r = e.props[n];
				if (we(r) && (r = r()), typeof r == "object" && r && t in r) {
					let e = Ie(r, t);
					return e && !e.configurable && (e.configurable = !0), e;
				}
			}
		},
		has(e, t) {
			if (t === b || t === S) return !1;
			for (let n of e.props) if (we(n) && (n = n()), n != null && t in n) return !0;
			return !1;
		},
		ownKeys(e) {
			let t = [];
			for (let n of e.props) if (we(n) && (n = n()), n) {
				for (let e in n) t.includes(e) || t.push(e);
				for (let e of Object.getOwnPropertySymbols(n)) t.includes(e) || t.push(e);
			}
			return t;
		}
	};
})), gl = t((() => {
	St(), jr(), fl(), Wt();
}));
// node_modules/svelte/src/legacy/legacy-client.js
function _l(e) {
	return new vl(e);
}
var vl, yl = t((() => {
	ne(), jr(), xn(), Wo(), Ui(), nr(), Ue(), ct(), St(), lt(), Jt(), al(), vl = class {
		#e;
		#t;
		constructor(e) {
			var t = /* @__PURE__ */ new Map(), n = (e, n) => {
				var r = /* @__PURE__ */ dn(n, !1, !1);
				return t.set(e, r), r;
			};
			let r = new Proxy({
				...e.props || {},
				$$events: {}
			}, {
				get(e, r) {
					return I(t.get(r) ?? n(r, Reflect.get(e, r)));
				},
				has(e, r) {
					return r === S || (I(t.get(r) ?? n(r, Reflect.get(e, r))), Reflect.has(e, r));
				},
				set(e, r, i) {
					return F(t.get(r) ?? n(r, i), i), Reflect.set(e, r, i);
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
			this.#t = e.hydrate ? Ro(e.component, i) : Lo(e.component, i), e?.props?.$$host && e.sync !== !1 || Tn(), this.#e = r.$$events;
			for (let e of Object.keys(this.#t)) e !== "$set" && e !== "$destroy" && e !== "$on" && Fe(this, e, {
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
				Vo(this.#t);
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
function bl(e, t, n, r) {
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
function xl(e) {
	let t = {};
	return e.childNodes.forEach((e) => {
		t[e.slot || "default"] = !0;
	}), t;
}
function Sl(e, t, n, r, i, a) {
	let o = class extends Cl {
		constructor() {
			super(e, n, i), this.$$p_d = t;
		}
		static get observedAttributes() {
			return Pe(t).map((e) => (t[e].attribute || e).toLowerCase());
		}
	};
	return Pe(t).forEach((e) => {
		Fe(o.prototype, e, {
			get() {
				return this.$$c && e in this.$$c ? this.$$c[e] : this.$$d[e];
			},
			set(n) {
				n = bl(e, n, t), this.$$d[e] = n;
				var r = this.$$c;
				r && (Ie(r, e)?.get ? r[e] = n : r.$set({ [e]: n }));
			}
		});
	}), r.forEach((e) => {
		Fe(o.prototype, e, { get() {
			return this.$$c?.[e];
		} });
	}), a && (o = a(o)), e.element = o, o;
}
var Cl, wl = t((() => {
	yl(), jr(), ko(), Ue(), Wa(), typeof HTMLElement == "function" && (Cl = class extends HTMLElement {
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
						let n = aa("slot");
						e !== "default" && (n.name = e), H(t, n);
					};
				}
				let t = {}, n = xl(this);
				for (let r of this.$$s) r in n && (r === "default" && !this.$$d.children ? (this.$$d.children = e(r), t.default = !0) : t[r] = e(r));
				for (let e of this.attributes) {
					let t = this.$$g_p(e.name);
					t in this.$$d || (this.$$d[t] = bl(t, e.value, this.$$p_d, "toProp"));
				}
				for (let e in this.$$p_d) !(e in this.$$d) && this[e] !== void 0 && (this.$$d[e] = this[e], delete this[e]);
				this.$$c = _l({
					component: this.$$ctor,
					target: this.$$shadowRoot || this,
					props: {
						...this.$$d,
						$$slots: t,
						$$host: this
					}
				}), this.$$me = dr(() => {
					hr(() => {
						this.$$r = !0;
						for (let e of Pe(this.$$c)) {
							if (!this.$$p_d[e]?.reflect) continue;
							this.$$d[e] = this.$$c[e];
							let t = bl(e, this.$$d[e], this.$$p_d, "toAttribute");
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
			this.$$r || (e = this.$$g_p(e), this.$$d[e] = bl(e, n, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
		}
		disconnectedCallback() {
			this.$$cn = !1, Promise.resolve().then(() => {
				!this.$$cn && this.$$c && (this.$$c.$destroy(), this.$$me(), this.$$c = void 0);
			});
		}
		$$g_p(e) {
			return Pe(this.$$p_d).find((t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e) || e;
		}
	});
})), Tl = t((() => {
	ne(), Pt(), Ui();
})), X = t((() => {
	es(), ae(), St(), ts(), ns(), Jo(), rs(), is(), as(), ln(), os(), ss(), cs(), ps(), ms(), _s(), Ds(), Hs(), Us(), Ws(), Zo(), Gs(), ac(), oc(), cc(), uc(), fc(), Uc(), mc(), vo(), Lr(), Wc(), _c(), ic(), Gc(), Kc(), qc(), Jc(), Yc(), Tc(), $c(), nl(), rl(), il(), Ce(), al(), ol(), sl(), ko(), Wt(), nr(), cn(), jr(), xn(), hl(), fl(), Fo(), Nr(), Wo(), Ui(), gl(), Js(), qi(), wl(), Wa(), Es(), Pt(), Ue(), Go(), Ji(), Tl(), It(), Xo();
}));
// node_modules/d3-array/dist/d3-array.mjs
function El(e, t) {
	return e == null || t == null ? NaN : e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function Dl(e, t) {
	return e == null || t == null ? NaN : t < e ? -1 : t > e ? 1 : t >= e ? 0 : NaN;
}
function Ol(e) {
	let t, n, r;
	e.length === 2 ? (t = e === El || e === Dl ? e : kl, n = e, r = e) : (t = El, n = (t, n) => El(e(t), n), r = (t, n) => e(t) - n);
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
function kl() {
	return 0;
}
function Al(e) {
	return e === null ? NaN : +e;
}
function* jl(e, t) {
	if (t === void 0) for (let t of e) t != null && (t = +t) >= t && (yield t);
	else {
		let n = -1;
		for (let r of e) (r = t(r, ++n, e)) != null && (r = +r) >= r && (yield r);
	}
}
function Ml(e, t) {
	let n, r;
	if (t === void 0) for (let t of e) t != null && (n === void 0 ? t >= t && (n = r = t) : (n > t && (n = t), r < t && (r = t)));
	else {
		let i = -1;
		for (let a of e) (a = t(a, ++i, e)) != null && (n === void 0 ? a >= a && (n = r = a) : (n > a && (n = a), r < a && (r = a)));
	}
	return [n, r];
}
function Nl({ _intern: e, _key: t }, n) {
	let r = t(n);
	return e.has(r) ? e.get(r) : n;
}
function Pl({ _intern: e, _key: t }, n) {
	let r = t(n);
	return e.has(r) ? e.get(r) : (e.set(r, n), n);
}
function Fl({ _intern: e, _key: t }, n) {
	let r = t(n);
	return e.has(r) && (n = e.get(r), e.delete(r)), n;
}
function Il(e) {
	return typeof e == "object" && e ? e.valueOf() : e;
}
function Ll(e) {
	return e;
}
function Rl(e, ...t) {
	return zl(e, Ll, Ll, t);
}
function zl(e, t, n, r) {
	return (function e(i, a) {
		if (a >= r.length) return n(i);
		let o = new au(), s = r[a++], c = -1;
		for (let e of i) {
			let t = s(e, ++c, i), n = o.get(t);
			n ? n.push(e) : o.set(t, [e]);
		}
		for (let [t, n] of o) o.set(t, e(n, a));
		return t(o);
	})(e, 0);
}
function Bl(e = El) {
	if (e === El) return Vl;
	if (typeof e != "function") throw TypeError("compare is not a function");
	return (t, n) => {
		let r = e(t, n);
		return r || r === 0 ? r : (e(n, n) === 0) - (e(t, t) === 0);
	};
}
function Vl(e, t) {
	return (e == null || !(e >= e)) - (t == null || !(t >= t)) || (e < t ? -1 : +(e > t));
}
function Hl(e, t, n) {
	let r = (t - e) / Math.max(0, n), i = Math.floor(Math.log10(r)), a = r / 10 ** i, o = a >= su ? 10 : a >= cu ? 5 : a >= lu ? 2 : 1, s, c, l;
	return i < 0 ? (l = 10 ** -i / o, s = Math.round(e * l), c = Math.round(t * l), s / l < e && ++s, c / l > t && --c, l = -l) : (l = 10 ** i * o, s = Math.round(e / l), c = Math.round(t / l), s * l < e && ++s, c * l > t && --c), c < s && .5 <= n && n < 2 ? Hl(e, t, n * 2) : [
		s,
		c,
		l
	];
}
function Ul(e, t, n) {
	if (t = +t, e = +e, n = +n, !(n > 0)) return [];
	if (e === t) return [e];
	let r = t < e, [i, a, o] = r ? Hl(t, e, n) : Hl(e, t, n);
	if (!(a >= i)) return [];
	let s = a - i + 1, c = Array(s);
	if (r) {
		if (o < 0) for (let e = 0; e < s; ++e) c[e] = (a - e) / -o;
		else for (let e = 0; e < s; ++e) c[e] = (a - e) * o;
	} else if (o < 0) for (let e = 0; e < s; ++e) c[e] = (i + e) / -o;
	else for (let e = 0; e < s; ++e) c[e] = (i + e) * o;
	return c;
}
function Wl(e, t, n) {
	return t = +t, e = +e, n = +n, Hl(e, t, n)[2];
}
function Gl(e, t, n) {
	t = +t, e = +e, n = +n;
	let r = t < e, i = r ? Wl(t, e, n) : Wl(e, t, n);
	return (r ? -1 : 1) * (i < 0 ? 1 / -i : i);
}
function Kl(e, t) {
	let n;
	if (t === void 0) for (let t of e) t != null && (n < t || n === void 0 && t >= t) && (n = t);
	else {
		let r = -1;
		for (let i of e) (i = t(i, ++r, e)) != null && (n < i || n === void 0 && i >= i) && (n = i);
	}
	return n;
}
function ql(e, t) {
	let n;
	if (t === void 0) for (let t of e) t != null && (n > t || n === void 0 && t >= t) && (n = t);
	else {
		let r = -1;
		for (let i of e) (i = t(i, ++r, e)) != null && (n > i || n === void 0 && i >= i) && (n = i);
	}
	return n;
}
function Jl(e, t, n = 0, r = 1e400, i) {
	if (t = Math.floor(t), n = Math.floor(Math.max(0, n)), r = Math.floor(Math.min(e.length - 1, r)), !(n <= t && t <= r)) return e;
	for (i = i === void 0 ? Vl : Bl(i); r > n;) {
		if (r - n > 600) {
			let a = r - n + 1, o = t - n + 1, s = Math.log(a), c = .5 * Math.exp(2 * s / 3), l = .5 * Math.sqrt(s * c * (a - c) / a) * (o - a / 2 < 0 ? -1 : 1), u = Math.max(n, Math.floor(t - o * c / a + l)), d = Math.min(r, Math.floor(t + (a - o) * c / a + l));
			Jl(e, t, u, d, i);
		}
		let a = e[t], o = n, s = r;
		for (Yl(e, n, t), i(e[r], a) > 0 && Yl(e, n, r); o < s;) {
			for (Yl(e, o, s), ++o, --s; i(e[o], a) < 0;) ++o;
			for (; i(e[s], a) > 0;) --s;
		}
		i(e[n], a) === 0 ? Yl(e, n, s) : (++s, Yl(e, s, r)), s <= t && (n = s + 1), t <= s && (r = s - 1);
	}
	return e;
}
function Yl(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function Xl(e, t = El) {
	let n, r = !1;
	if (t.length === 1) {
		let i;
		for (let a of e) {
			let e = t(a);
			(r ? El(e, i) > 0 : El(e, e) === 0) && (n = a, i = e, r = !0);
		}
	} else for (let i of e) (r ? t(i, n) > 0 : t(i, i) === 0) && (n = i, r = !0);
	return n;
}
function Zl(e, t, n) {
	if (e = Float64Array.from(jl(e, n)), (r = e.length) && !isNaN(t = +t)) {
		if (t <= 0 || r < 2) return ql(e);
		if (t >= 1) return Kl(e);
		var r, i = (r - 1) * t, a = Math.floor(i), o = Kl(Jl(e, a).subarray(0, a + 1));
		return o + (ql(e.subarray(a + 1)) - o) * (i - a);
	}
}
function* Ql(e) {
	for (let t of e) yield* t;
}
function $l(e) {
	return Array.from(Ql(e));
}
function eu(e, t, n) {
	e = +e, t = +t, n = (i = arguments.length) < 2 ? (t = e, e = 0, 1) : i < 3 ? 1 : +n;
	for (var r = -1, i = Math.max(0, Math.ceil((t - e) / n)) | 0, a = Array(i); ++r < i;) a[r] = e + r * n;
	return a;
}
function tu(e, t) {
	let n = 0;
	if (t === void 0) for (let t of e) (t = +t) && (n += t);
	else {
		let r = -1;
		for (let i of e) (i = +t(i, ++r, e)) && (n += i);
	}
	return n;
}
var nu, ru, iu, au, ou, su, cu, lu, uu = t((() => {
	nu = Ol(El), ru = nu.right, nu.left, Ol(Al).center, iu = class {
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
	}, au = class extends Map {
		constructor(e, t = Il) {
			if (super(), Object.defineProperties(this, {
				_intern: { value: /* @__PURE__ */ new Map() },
				_key: { value: t }
			}), e != null) for (let [t, n] of e) this.set(t, n);
		}
		get(e) {
			return super.get(Nl(this, e));
		}
		has(e) {
			return super.has(Nl(this, e));
		}
		set(e, t) {
			return super.set(Pl(this, e), t);
		}
		delete(e) {
			return super.delete(Fl(this, e));
		}
	}, ou = class extends Set {
		constructor(e, t = Il) {
			if (super(), Object.defineProperties(this, {
				_intern: { value: /* @__PURE__ */ new Map() },
				_key: { value: t }
			}), e != null) for (let t of e) this.add(t);
		}
		has(e) {
			return super.has(Nl(this, e));
		}
		add(e) {
			return super.add(Pl(this, e));
		}
		delete(e) {
			return super.delete(Fl(this, e));
		}
	}, Array.prototype.slice, su = Math.sqrt(50), cu = Math.sqrt(10), lu = Math.sqrt(2);
}));
// node_modules/@layerstack/utils/dist/get.js
function du(e) {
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
function fu(e, t, n) {
	if (!e) return n;
	let r;
	if (Array.isArray(t)) r = t.slice(0);
	else if (typeof t == "string") r = du(t);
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
function pu(e) {
	return typeof e == "object" && !!e;
}
function mu(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Object.getPrototypeOf(e);
	return t === null || t === Object.prototype;
}
function hu(e, t, n) {
	if (!pu(e) || !pu(t)) return e;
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
			mu(t) && mu(e[r][i]) ? e[r][i] = hu(e[r][i], t, n) : e[r][i] = t;
		})) : mu(i) ? (mu(a) || (e[r] = {}), hu(e[r], i, n)) : e[r] = i;
	}
	return e;
}
function gu(e, ...t) {
	let n = t[t.length - 1], r = typeof n == "function", i = r ? n : void 0, a = r ? t.slice(0, -1) : t;
	for (let t of a) t && hu(e, t, i);
	return e;
}
function _u(e, ...t) {
	for (let n of t) n && hu(e, n);
	return e;
}
function vu(e, ...t) {
	return gu(e, ...t, (e, t) => {
		if (e !== void 0) return mu(e) && mu(t) ? void 0 : e;
	});
}
// node_modules/@layerstack/utils/dist/typeHelpers.js
function yu(e) {
	return Object.keys(e);
}
function bu(e) {
	return e instanceof Map ? Array.from(e.entries()) : Object.entries(e);
}
function xu(e) {
	return Object.fromEntries(e);
}
var Su, Cu = t((() => {
	Su = "[A-ZÀ-ÜÙ-Ý]", new RegExp(Su, "g"), RegExp(`^${Su}+$`);
}));
// node_modules/@layerstack/utils/dist/object.js
function wu(e) {
	return e && typeof e == "object" && e.constructor === Object;
}
function Tu(e) {
	return typeof e == "function" ? e : typeof e == "string" ? (t) => fu(t, e) : (e) => e;
}
function Eu(e) {
	return Ou.has(e) || Ou.set(e, ++ku), Ou.get(e);
}
function Du(e) {
	return yu.length === 0 ? e : xu(bu(e).filter(([e, t]) => t != null));
}
var Ou, ku, Au = t((() => {
	Cu(), Ou = /* @__PURE__ */ new WeakMap(), ku = 0;
}));
// node_modules/@layerstack/utils/dist/array.js
function ju(e) {
	return Array.from(new Set(e));
}
function Mu(e) {
	return Xl(e, (e, t) => Math.abs(e) - Math.abs(t));
}
var Nu = t((() => {
	uu(), Au();
}));
// node_modules/d3-time/dist/d3-time.mjs
function Pu(e, t, n, r) {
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
	}, i.filter = (n) => Pu((t) => {
		if (t >= t) for (; e(t), !n(t);) t.setTime(t - 1);
	}, (e, r) => {
		if (e >= e) {
			if (r < 0) for (; ++r <= 0;) for (; t(e, -1), !n(e););
			else for (; --r >= 0;) for (; t(e, 1), !n(e););
		}
	}), n && (i.count = (t, r) => (Ru.setTime(+t), zu.setTime(+r), e(Ru), e(zu), Math.floor(n(Ru, zu))), i.every = (e) => (e = Math.floor(e), !isFinite(e) || !(e > 0) ? null : e > 1 ? i.filter(r ? (t) => r(t) % e === 0 : (t) => i.count(0, t) % e === 0) : i)), i;
}
function Fu(e) {
	return Pu((t) => {
		t.setDate(t.getDate() - (t.getDay() + 7 - e) % 7), t.setHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setDate(e.getDate() + t * 7);
	}, (e, t) => (t - e - (t.getTimezoneOffset() - e.getTimezoneOffset()) * Hu) / Gu);
}
function Iu(e) {
	return Pu((t) => {
		t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 7 - e) % 7), t.setUTCHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setUTCDate(e.getUTCDate() + t * 7);
	}, (e, t) => (t - e) / Gu);
}
function Lu(e, t, n, r, i, a) {
	let o = [
		[
			Ju,
			1,
			Vu
		],
		[
			Ju,
			5,
			5 * Vu
		],
		[
			Ju,
			15,
			15 * Vu
		],
		[
			Ju,
			30,
			30 * Vu
		],
		[
			a,
			1,
			Hu
		],
		[
			a,
			5,
			5 * Hu
		],
		[
			a,
			15,
			15 * Hu
		],
		[
			a,
			30,
			30 * Hu
		],
		[
			i,
			1,
			Uu
		],
		[
			i,
			3,
			3 * Uu
		],
		[
			i,
			6,
			6 * Uu
		],
		[
			i,
			12,
			12 * Uu
		],
		[
			r,
			1,
			Wu
		],
		[
			r,
			2,
			2 * Wu
		],
		[
			n,
			1,
			Gu
		],
		[
			t,
			1,
			Ku
		],
		[
			t,
			3,
			3 * Ku
		],
		[
			e,
			1,
			qu
		]
	];
	function s(e, t, n) {
		let r = t < e;
		r && ([e, t] = [t, e]);
		let i = n && typeof n.range == "function" ? n : c(e, t, n), a = i ? i.range(e, +t + 1) : [];
		return r ? a.reverse() : a;
	}
	function c(t, n, r) {
		let i = Math.abs(n - t) / r, a = Ol(([, , e]) => e).right(o, i);
		if (a === o.length) return e.every(Gl(t / qu, n / qu, r));
		if (a === 0) return Bu.every(Math.max(Gl(t, n, r), 1));
		let [s, c] = o[i / o[a - 1][2] < o[a][2] / i ? a - 1 : a];
		return s.every(c);
	}
	return [s, c];
}
var Ru, zu, Bu, Vu, Hu, Uu, Wu, Gu, Ku, qu, Ju, Yu, Xu, Zu, Qu, $u, ed, td, nd, rd, id, ad, od, sd, cd, ld, ud, dd, fd, pd, md, hd, gd, _d, vd, yd, bd, xd, Sd, Cd, wd = t((() => {
	uu(), Ru = /* @__PURE__ */ new Date(), zu = /* @__PURE__ */ new Date(), Bu = Pu(() => {}, (e, t) => {
		e.setTime(+e + t);
	}, (e, t) => t - e), Bu.every = (e) => (e = Math.floor(e), !isFinite(e) || !(e > 0) ? null : e > 1 ? Pu((t) => {
		t.setTime(Math.floor(t / e) * e);
	}, (t, n) => {
		t.setTime(+t + n * e);
	}, (t, n) => (n - t) / e) : Bu), Bu.range, Vu = 1e3, Hu = Vu * 60, Uu = Hu * 60, Wu = Uu * 24, Gu = Wu * 7, Ku = Wu * 30, qu = Wu * 365, Ju = Pu((e) => {
		e.setTime(e - e.getMilliseconds());
	}, (e, t) => {
		e.setTime(+e + t * Vu);
	}, (e, t) => (t - e) / Vu, (e) => e.getUTCSeconds()), Ju.range, Yu = Pu((e) => {
		e.setTime(e - e.getMilliseconds() - e.getSeconds() * Vu);
	}, (e, t) => {
		e.setTime(+e + t * Hu);
	}, (e, t) => (t - e) / Hu, (e) => e.getMinutes()), Yu.range, Xu = Pu((e) => {
		e.setUTCSeconds(0, 0);
	}, (e, t) => {
		e.setTime(+e + t * Hu);
	}, (e, t) => (t - e) / Hu, (e) => e.getUTCMinutes()), Xu.range, Zu = Pu((e) => {
		e.setTime(e - e.getMilliseconds() - e.getSeconds() * Vu - e.getMinutes() * Hu);
	}, (e, t) => {
		e.setTime(+e + t * Uu);
	}, (e, t) => (t - e) / Uu, (e) => e.getHours()), Zu.range, Qu = Pu((e) => {
		e.setUTCMinutes(0, 0, 0);
	}, (e, t) => {
		e.setTime(+e + t * Uu);
	}, (e, t) => (t - e) / Uu, (e) => e.getUTCHours()), Qu.range, $u = Pu((e) => e.setHours(0, 0, 0, 0), (e, t) => e.setDate(e.getDate() + t), (e, t) => (t - e - (t.getTimezoneOffset() - e.getTimezoneOffset()) * Hu) / Wu, (e) => e.getDate() - 1), $u.range, ed = Pu((e) => {
		e.setUTCHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setUTCDate(e.getUTCDate() + t);
	}, (e, t) => (t - e) / Wu, (e) => e.getUTCDate() - 1), ed.range, td = Pu((e) => {
		e.setUTCHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setUTCDate(e.getUTCDate() + t);
	}, (e, t) => (t - e) / Wu, (e) => Math.floor(e / Wu)), td.range, nd = Fu(0), rd = Fu(1), id = Fu(2), ad = Fu(3), od = Fu(4), sd = Fu(5), cd = Fu(6), nd.range, rd.range, id.range, ad.range, od.range, sd.range, cd.range, ld = Iu(0), ud = Iu(1), dd = Iu(2), fd = Iu(3), pd = Iu(4), md = Iu(5), hd = Iu(6), ld.range, ud.range, dd.range, fd.range, pd.range, md.range, hd.range, gd = Pu((e) => {
		e.setDate(1), e.setHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setMonth(e.getMonth() + t);
	}, (e, t) => t.getMonth() - e.getMonth() + (t.getFullYear() - e.getFullYear()) * 12, (e) => e.getMonth()), gd.range, _d = Pu((e) => {
		e.setUTCDate(1), e.setUTCHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setUTCMonth(e.getUTCMonth() + t);
	}, (e, t) => t.getUTCMonth() - e.getUTCMonth() + (t.getUTCFullYear() - e.getUTCFullYear()) * 12, (e) => e.getUTCMonth()), _d.range, vd = Pu((e) => {
		e.setMonth(0, 1), e.setHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setFullYear(e.getFullYear() + t);
	}, (e, t) => t.getFullYear() - e.getFullYear(), (e) => e.getFullYear()), vd.every = (e) => !isFinite(e = Math.floor(e)) || !(e > 0) ? null : Pu((t) => {
		t.setFullYear(Math.floor(t.getFullYear() / e) * e), t.setMonth(0, 1), t.setHours(0, 0, 0, 0);
	}, (t, n) => {
		t.setFullYear(t.getFullYear() + n * e);
	}), vd.range, yd = Pu((e) => {
		e.setUTCMonth(0, 1), e.setUTCHours(0, 0, 0, 0);
	}, (e, t) => {
		e.setUTCFullYear(e.getUTCFullYear() + t);
	}, (e, t) => t.getUTCFullYear() - e.getUTCFullYear(), (e) => e.getUTCFullYear()), yd.every = (e) => !isFinite(e = Math.floor(e)) || !(e > 0) ? null : Pu((t) => {
		t.setUTCFullYear(Math.floor(t.getUTCFullYear() / e) * e), t.setUTCMonth(0, 1), t.setUTCHours(0, 0, 0, 0);
	}, (t, n) => {
		t.setUTCFullYear(t.getUTCFullYear() + n * e);
	}), yd.range, [bd, xd] = Lu(yd, _d, ld, td, Qu, Xu), [Sd, Cd] = Lu(vd, gd, nd, $u, Zu, Yu);
}));
// node_modules/d3-time-format/dist/d3-time-format.mjs
function Td(e) {
	if (0 <= e.y && e.y < 100) {
		var t = new Date(-1, e.m, e.d, e.H, e.M, e.S, e.L);
		return t.setFullYear(e.y), t;
	}
	return new Date(e.y, e.m, e.d, e.H, e.M, e.S, e.L);
}
function Ed(e) {
	if (0 <= e.y && e.y < 100) {
		var t = new Date(Date.UTC(-1, e.m, e.d, e.H, e.M, e.S, e.L));
		return t.setUTCFullYear(e.y), t;
	}
	return new Date(Date.UTC(e.y, e.m, e.d, e.H, e.M, e.S, e.L));
}
function Dd(e, t, n) {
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
function Od(e) {
	var t = e.dateTime, n = e.date, r = e.time, i = e.periods, a = e.days, o = e.shortDays, s = e.months, c = e.shortMonths, l = jd(i), u = Md(i), d = jd(a), f = Md(a), p = jd(o), m = Md(o), h = jd(s), g = Md(s), _ = jd(c), v = Md(c), y = {
		a: re,
		A: ie,
		b: ae,
		B: oe,
		c: null,
		d: $d,
		e: $d,
		f: af,
		g: gf,
		G: vf,
		H: ef,
		I: tf,
		j: nf,
		L: rf,
		m: of,
		M: sf,
		p: se,
		q: ce,
		Q: Vf,
		s: Hf,
		S: cf,
		u: lf,
		U: uf,
		V: ff,
		w: pf,
		W: mf,
		x: null,
		X: null,
		y: hf,
		Y: _f,
		Z: yf,
		"%": Bf
	}, b = {
		a: le,
		A: ue,
		b: de,
		B: fe,
		c: null,
		d: bf,
		e: bf,
		f: Tf,
		g: If,
		G: Rf,
		H: xf,
		I: Sf,
		j: Cf,
		L: wf,
		m: Ef,
		M: Df,
		p: pe,
		q: me,
		Q: Vf,
		s: Hf,
		S: Of,
		u: kf,
		U: Af,
		V: Mf,
		w: Nf,
		W: Pf,
		x: null,
		X: null,
		y: Ff,
		Y: Lf,
		Z: zf,
		"%": Bf
	}, x = {
		a: E,
		A: D,
		b: O,
		B: k,
		c: ee,
		d: Ud,
		e: Ud,
		f: Yd,
		g: zd,
		G: Rd,
		H: Gd,
		I: Gd,
		j: Wd,
		L: Jd,
		m: Hd,
		M: Kd,
		p: T,
		q: Vd,
		Q: Zd,
		s: Qd,
		S: qd,
		u: Pd,
		U: Fd,
		V: Id,
		w: Nd,
		W: Ld,
		x: te,
		X: ne,
		y: zd,
		Y: Rd,
		Z: Bd,
		"%": Xd
	};
	y.x = S(n, y), y.X = S(r, y), y.c = S(t, y), b.x = S(n, b), b.X = S(r, b), b.c = S(t, b);
	function S(e, t) {
		return function(n) {
			var r = [], i = -1, a = 0, o = e.length, s, c, l;
			for (n instanceof Date || (n = /* @__PURE__ */ new Date(+n)); ++i < o;) e.charCodeAt(i) === 37 && (r.push(e.slice(a, i)), (c = Wf[s = e.charAt(++i)]) == null ? c = s === "e" ? " " : "0" : s = e.charAt(++i), (l = t[s]) && (s = l(n, c)), r.push(s), a = i + 1);
			return r.push(e.slice(a, i)), r.join("");
		};
	}
	function C(e, t) {
		return function(n) {
			var r = Dd(1900, void 0, 1), i = w(r, e, n += "", 0), a, o;
			if (i != n.length) return null;
			if ("Q" in r) return new Date(r.Q);
			if ("s" in r) return new Date(r.s * 1e3 + ("L" in r ? r.L : 0));
			if (t && !("Z" in r) && (r.Z = 0), "p" in r && (r.H = r.H % 12 + r.p * 12), r.m === void 0 && (r.m = "q" in r ? r.q : 0), "V" in r) {
				if (r.V < 1 || r.V > 53) return null;
				"w" in r || (r.w = 1), "Z" in r ? (a = Ed(Dd(r.y, 0, 1)), o = a.getUTCDay(), a = o > 4 || o === 0 ? ud.ceil(a) : ud(a), a = ed.offset(a, (r.V - 1) * 7), r.y = a.getUTCFullYear(), r.m = a.getUTCMonth(), r.d = a.getUTCDate() + (r.w + 6) % 7) : (a = Td(Dd(r.y, 0, 1)), o = a.getDay(), a = o > 4 || o === 0 ? rd.ceil(a) : rd(a), a = $u.offset(a, (r.V - 1) * 7), r.y = a.getFullYear(), r.m = a.getMonth(), r.d = a.getDate() + (r.w + 6) % 7);
			} else ("W" in r || "U" in r) && ("w" in r || (r.w = "u" in r ? r.u % 7 : +("W" in r)), o = "Z" in r ? Ed(Dd(r.y, 0, 1)).getUTCDay() : Td(Dd(r.y, 0, 1)).getDay(), r.m = 0, r.d = "W" in r ? (r.w + 6) % 7 + r.W * 7 - (o + 5) % 7 : r.w + r.U * 7 - (o + 6) % 7);
			return "Z" in r ? (r.H += r.Z / 100 | 0, r.M += r.Z % 100, Ed(r)) : Td(r);
		};
	}
	function w(e, t, n, r) {
		for (var i = 0, a = t.length, o = n.length, s, c; i < a;) {
			if (r >= o) return -1;
			if (s = t.charCodeAt(i++), s === 37) {
				if (s = t.charAt(i++), c = x[s in Wf ? t.charAt(i++) : s], !c || (r = c(e, n, r)) < 0) return -1;
			} else if (s != n.charCodeAt(r++)) return -1;
		}
		return r;
	}
	function T(e, t, n) {
		var r = l.exec(t.slice(n));
		return r ? (e.p = u.get(r[0].toLowerCase()), n + r[0].length) : -1;
	}
	function E(e, t, n) {
		var r = p.exec(t.slice(n));
		return r ? (e.w = m.get(r[0].toLowerCase()), n + r[0].length) : -1;
	}
	function D(e, t, n) {
		var r = d.exec(t.slice(n));
		return r ? (e.w = f.get(r[0].toLowerCase()), n + r[0].length) : -1;
	}
	function O(e, t, n) {
		var r = _.exec(t.slice(n));
		return r ? (e.m = v.get(r[0].toLowerCase()), n + r[0].length) : -1;
	}
	function k(e, t, n) {
		var r = h.exec(t.slice(n));
		return r ? (e.m = g.get(r[0].toLowerCase()), n + r[0].length) : -1;
	}
	function ee(e, n, r) {
		return w(e, t, n, r);
	}
	function te(e, t, r) {
		return w(e, n, t, r);
	}
	function ne(e, t, n) {
		return w(e, r, t, n);
	}
	function re(e) {
		return o[e.getDay()];
	}
	function ie(e) {
		return a[e.getDay()];
	}
	function ae(e) {
		return c[e.getMonth()];
	}
	function oe(e) {
		return s[e.getMonth()];
	}
	function se(e) {
		return i[+(e.getHours() >= 12)];
	}
	function ce(e) {
		return 1 + ~~(e.getMonth() / 3);
	}
	function le(e) {
		return o[e.getUTCDay()];
	}
	function ue(e) {
		return a[e.getUTCDay()];
	}
	function de(e) {
		return c[e.getUTCMonth()];
	}
	function fe(e) {
		return s[e.getUTCMonth()];
	}
	function pe(e) {
		return i[+(e.getUTCHours() >= 12)];
	}
	function me(e) {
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
function kd(e, t, n) {
	var r = e < 0 ? "-" : "", i = (r ? -e : e) + "", a = i.length;
	return r + (a < n ? Array(n - a + 1).join(t) + i : i);
}
function Ad(e) {
	return e.replace(qf, "\\$&");
}
function jd(e) {
	return RegExp("^(?:" + e.map(Ad).join("|") + ")", "i");
}
function Md(e) {
	return new Map(e.map((e, t) => [e.toLowerCase(), t]));
}
function Nd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 1));
	return r ? (e.w = +r[0], n + r[0].length) : -1;
}
function Pd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 1));
	return r ? (e.u = +r[0], n + r[0].length) : -1;
}
function Fd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 2));
	return r ? (e.U = +r[0], n + r[0].length) : -1;
}
function Id(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 2));
	return r ? (e.V = +r[0], n + r[0].length) : -1;
}
function Ld(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 2));
	return r ? (e.W = +r[0], n + r[0].length) : -1;
}
function Rd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 4));
	return r ? (e.y = +r[0], n + r[0].length) : -1;
}
function zd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 2));
	return r ? (e.y = +r[0] + (+r[0] > 68 ? 1900 : 2e3), n + r[0].length) : -1;
}
function Bd(e, t, n) {
	var r = /^(Z)|([+-]\d\d)(?::?(\d\d))?/.exec(t.slice(n, n + 6));
	return r ? (e.Z = r[1] ? 0 : -(r[2] + (r[3] || "00")), n + r[0].length) : -1;
}
function Vd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 1));
	return r ? (e.q = r[0] * 3 - 3, n + r[0].length) : -1;
}
function Hd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 2));
	return r ? (e.m = r[0] - 1, n + r[0].length) : -1;
}
function Ud(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 2));
	return r ? (e.d = +r[0], n + r[0].length) : -1;
}
function Wd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 3));
	return r ? (e.m = 0, e.d = +r[0], n + r[0].length) : -1;
}
function Gd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 2));
	return r ? (e.H = +r[0], n + r[0].length) : -1;
}
function Kd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 2));
	return r ? (e.M = +r[0], n + r[0].length) : -1;
}
function qd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 2));
	return r ? (e.S = +r[0], n + r[0].length) : -1;
}
function Jd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 3));
	return r ? (e.L = +r[0], n + r[0].length) : -1;
}
function Yd(e, t, n) {
	var r = Gf.exec(t.slice(n, n + 6));
	return r ? (e.L = Math.floor(r[0] / 1e3), n + r[0].length) : -1;
}
function Xd(e, t, n) {
	var r = Kf.exec(t.slice(n, n + 1));
	return r ? n + r[0].length : -1;
}
function Zd(e, t, n) {
	var r = Gf.exec(t.slice(n));
	return r ? (e.Q = +r[0], n + r[0].length) : -1;
}
function Qd(e, t, n) {
	var r = Gf.exec(t.slice(n));
	return r ? (e.s = +r[0], n + r[0].length) : -1;
}
function $d(e, t) {
	return kd(e.getDate(), t, 2);
}
function ef(e, t) {
	return kd(e.getHours(), t, 2);
}
function tf(e, t) {
	return kd(e.getHours() % 12 || 12, t, 2);
}
function nf(e, t) {
	return kd(1 + $u.count(vd(e), e), t, 3);
}
function rf(e, t) {
	return kd(e.getMilliseconds(), t, 3);
}
function af(e, t) {
	return rf(e, t) + "000";
}
function of(e, t) {
	return kd(e.getMonth() + 1, t, 2);
}
function sf(e, t) {
	return kd(e.getMinutes(), t, 2);
}
function cf(e, t) {
	return kd(e.getSeconds(), t, 2);
}
function lf(e) {
	var t = e.getDay();
	return t === 0 ? 7 : t;
}
function uf(e, t) {
	return kd(nd.count(vd(e) - 1, e), t, 2);
}
function df(e) {
	var t = e.getDay();
	return t >= 4 || t === 0 ? od(e) : od.ceil(e);
}
function ff(e, t) {
	return e = df(e), kd(od.count(vd(e), e) + (vd(e).getDay() === 4), t, 2);
}
function pf(e) {
	return e.getDay();
}
function mf(e, t) {
	return kd(rd.count(vd(e) - 1, e), t, 2);
}
function hf(e, t) {
	return kd(e.getFullYear() % 100, t, 2);
}
function gf(e, t) {
	return e = df(e), kd(e.getFullYear() % 100, t, 2);
}
function _f(e, t) {
	return kd(e.getFullYear() % 1e4, t, 4);
}
function vf(e, t) {
	var n = e.getDay();
	return e = n >= 4 || n === 0 ? od(e) : od.ceil(e), kd(e.getFullYear() % 1e4, t, 4);
}
function yf(e) {
	var t = e.getTimezoneOffset();
	return (t > 0 ? "-" : (t *= -1, "+")) + kd(t / 60 | 0, "0", 2) + kd(t % 60, "0", 2);
}
function bf(e, t) {
	return kd(e.getUTCDate(), t, 2);
}
function xf(e, t) {
	return kd(e.getUTCHours(), t, 2);
}
function Sf(e, t) {
	return kd(e.getUTCHours() % 12 || 12, t, 2);
}
function Cf(e, t) {
	return kd(1 + ed.count(yd(e), e), t, 3);
}
function wf(e, t) {
	return kd(e.getUTCMilliseconds(), t, 3);
}
function Tf(e, t) {
	return wf(e, t) + "000";
}
function Ef(e, t) {
	return kd(e.getUTCMonth() + 1, t, 2);
}
function Df(e, t) {
	return kd(e.getUTCMinutes(), t, 2);
}
function Of(e, t) {
	return kd(e.getUTCSeconds(), t, 2);
}
function kf(e) {
	var t = e.getUTCDay();
	return t === 0 ? 7 : t;
}
function Af(e, t) {
	return kd(ld.count(yd(e) - 1, e), t, 2);
}
function jf(e) {
	var t = e.getUTCDay();
	return t >= 4 || t === 0 ? pd(e) : pd.ceil(e);
}
function Mf(e, t) {
	return e = jf(e), kd(pd.count(yd(e), e) + (yd(e).getUTCDay() === 4), t, 2);
}
function Nf(e) {
	return e.getUTCDay();
}
function Pf(e, t) {
	return kd(ud.count(yd(e) - 1, e), t, 2);
}
function Ff(e, t) {
	return kd(e.getUTCFullYear() % 100, t, 2);
}
function If(e, t) {
	return e = jf(e), kd(e.getUTCFullYear() % 100, t, 2);
}
function Lf(e, t) {
	return kd(e.getUTCFullYear() % 1e4, t, 4);
}
function Rf(e, t) {
	var n = e.getUTCDay();
	return e = n >= 4 || n === 0 ? pd(e) : pd.ceil(e), kd(e.getUTCFullYear() % 1e4, t, 4);
}
function zf() {
	return "+0000";
}
function Bf() {
	return "%";
}
function Vf(e) {
	return +e;
}
function Hf(e) {
	return Math.floor(e / 1e3);
}
function Uf(e) {
	return Jf = Od(e), Yf = Jf.format, Xf = Jf.parse, Zf = Jf.utcFormat, Qf = Jf.utcParse, Jf;
}
var Wf, Gf, Kf, qf, Jf, Yf, Xf, Zf, Qf, $f, ep = t((() => {
	wd(), Wf = {
		"-": "",
		_: " ",
		0: "0"
	}, Gf = /^\s*\d+/, Kf = /^%/, qf = /[\\^$*+?|[\]().{}]/g, Uf({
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
	}), $f = "%Y-%m-%dT%H:%M:%S.%LZ", Date.prototype.toISOString || Zf($f), +/* @__PURE__ */ new Date("2000-01-01T00:00:00.000Z") || Qf($f);
}));
// node_modules/@layerstack/utils/dist/typeGuards.js
function tp(e) {
	return e != null;
}
function np(e) {
	return !!e && (e instanceof SVGElement || "ownerSVGElement" in e);
}
function rp(e) {
	return !!e && "createSVGPoint" in e;
}
function ip(e) {
	return !!e && "getScreenCTM" in e;
}
function ap(e) {
	return !!e && "changedTouches" in e;
}
var Z, op, sp, Q, cp = t((() => {
	(function(e) {
		e[e.Custom = 1] = "Custom", e[e.Day = 10] = "Day", e[e.DayTime = 11] = "DayTime", e[e.TimeOnly = 15] = "TimeOnly", e[e.Hour = 16] = "Hour", e[e.Minute = 17] = "Minute", e[e.Second = 18] = "Second", e[e.Millisecond = 19] = "Millisecond", e[e.Week = 20] = "Week", e[e.WeekSun = 21] = "WeekSun", e[e.WeekMon = 22] = "WeekMon", e[e.WeekTue = 23] = "WeekTue", e[e.WeekWed = 24] = "WeekWed", e[e.WeekThu = 25] = "WeekThu", e[e.WeekFri = 26] = "WeekFri", e[e.WeekSat = 27] = "WeekSat", e[e.Month = 30] = "Month", e[e.MonthYear = 31] = "MonthYear", e[e.Quarter = 40] = "Quarter", e[e.CalendarYear = 50] = "CalendarYear", e[e.FiscalYearOctober = 60] = "FiscalYearOctober", e[e.BiWeek1 = 70] = "BiWeek1", e[e.BiWeek1Sun = 71] = "BiWeek1Sun", e[e.BiWeek1Mon = 72] = "BiWeek1Mon", e[e.BiWeek1Tue = 73] = "BiWeek1Tue", e[e.BiWeek1Wed = 74] = "BiWeek1Wed", e[e.BiWeek1Thu = 75] = "BiWeek1Thu", e[e.BiWeek1Fri = 76] = "BiWeek1Fri", e[e.BiWeek1Sat = 77] = "BiWeek1Sat", e[e.BiWeek2 = 80] = "BiWeek2", e[e.BiWeek2Sun = 81] = "BiWeek2Sun", e[e.BiWeek2Mon = 82] = "BiWeek2Mon", e[e.BiWeek2Tue = 83] = "BiWeek2Tue", e[e.BiWeek2Wed = 84] = "BiWeek2Wed", e[e.BiWeek2Thu = 85] = "BiWeek2Thu", e[e.BiWeek2Fri = 86] = "BiWeek2Fri", e[e.BiWeek2Sat = 87] = "BiWeek2Sat";
	})(Z ||= {}), op = {
		[Z.Custom]: "custom",
		[Z.Day]: "day",
		[Z.DayTime]: "daytime",
		[Z.TimeOnly]: "time",
		[Z.Hour]: "hour",
		[Z.Minute]: "minute",
		[Z.Second]: "second",
		[Z.Millisecond]: "millisecond",
		[Z.WeekSun]: "week-sun",
		[Z.WeekMon]: "week-mon",
		[Z.WeekTue]: "week-tue",
		[Z.WeekWed]: "week-wed",
		[Z.WeekThu]: "week-thu",
		[Z.WeekFri]: "week-fri",
		[Z.WeekSat]: "week-sat",
		[Z.Week]: "week",
		[Z.Month]: "month",
		[Z.MonthYear]: "month-year",
		[Z.Quarter]: "quarter",
		[Z.CalendarYear]: "year",
		[Z.FiscalYearOctober]: "fiscal-year-october",
		[Z.BiWeek1Sun]: "biweek1-sun",
		[Z.BiWeek1Mon]: "biweek1-mon",
		[Z.BiWeek1Tue]: "biweek1-tue",
		[Z.BiWeek1Wed]: "biweek1-wed",
		[Z.BiWeek1Thu]: "biweek1-thu",
		[Z.BiWeek1Fri]: "biweek1-fri",
		[Z.BiWeek1Sat]: "biweek1-sat",
		[Z.BiWeek1]: "biweek1",
		[Z.BiWeek2Sun]: "biweek2-sun",
		[Z.BiWeek2Mon]: "biweek2-mon",
		[Z.BiWeek2Tue]: "biweek2-tue",
		[Z.BiWeek2Wed]: "biweek2-wed",
		[Z.BiWeek2Thu]: "biweek2-thu",
		[Z.BiWeek2Fri]: "biweek2-fri",
		[Z.BiWeek2Sat]: "biweek2-sat",
		[Z.BiWeek2]: "biweek2"
	}, (function(e) {
		e[e.Sunday = 0] = "Sunday", e[e.Monday = 1] = "Monday", e[e.Tuesday = 2] = "Tuesday", e[e.Wednesday = 3] = "Wednesday", e[e.Thursday = 4] = "Thursday", e[e.Friday = 5] = "Friday", e[e.Saturday = 6] = "Saturday";
	})(sp ||= {}), (function(e) {
		e.Year_numeric = "yyy", e.Year_2Digit = "yy", e.Month_long = "MMMM", e.Month_short = "MMM", e.Month_2Digit = "MM", e.Month_numeric = "M", e.Hour_numeric = "h", e.Hour_2Digit = "hh", e.Hour_wAMPM = "a", e.Hour_woAMPM = "aaaaaa", e.Minute_numeric = "m", e.Minute_2Digit = "mm", e.Second_numeric = "s", e.Second_2Digit = "ss", e.MiliSecond_3 = "SSS", e.DayOfMonth_numeric = "d", e.DayOfMonth_2Digit = "dd", e.DayOfMonth_withOrdinal = "do", e.DayOfWeek_narrow = "eeeee", e.DayOfWeek_long = "eeee", e.DayOfWeek_short = "eee";
	})(Q ||= {});
})), lp = t((() => {
	jr(), ll(), jo(), Ui();
}));
// node_modules/@layerstack/utils/dist/dateInternal.js
function up(e) {
	if (!e) return sp.Sunday;
	let t = new Intl.Locale(e);
	return ((t.weekInfo ?? t.getWeekInfo?.())?.firstDay ?? 0) % 7;
}
function dp(e) {
	let t = "", n = 0, r = [];
	for (; n < e.length;) {
		let i = !1;
		for (let a = Math.min(5, e.length - n); a >= 1; a--) {
			let o = e.substring(n, n + a);
			if (o in fp) {
				let e = fp[o];
				e === null ? (r.push(o), t += o) : t += e, n += a, i = !0;
				break;
			}
		}
		i || (t += e[n], n++);
	}
	return r.length > 0 && console.warn("Unsupported patterns:", [...new Set(r)]), t;
}
var fp, pp = t((() => {
	cp(), fp = {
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
function mp(e, t = hp) {
	return e.formats?.dates?.ordinalSuffixes && (e.formats.dates.ordinalSuffixes = {
		one: "",
		two: "",
		few: "",
		other: "",
		zero: "",
		many: "",
		...e.formats.dates.ordinalSuffixes
	}), e.formats?.dates?.weekStartsOn === void 0 && (e = vu(e, { formats: { dates: { weekStartsOn: up(e.locale) } } })), vu(e, t);
}
var hp, gp, _p = t((() => {
	lp(), cp(), pp(), hp = {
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
				weekStartsOn: sp.Sunday,
				ordinalSuffixes: {
					one: "st",
					two: "nd",
					few: "rd",
					other: "th"
				},
				presets: {
					day: {
						short: [Q.DayOfMonth_numeric, Q.Month_numeric],
						default: [
							Q.DayOfMonth_numeric,
							Q.Month_numeric,
							Q.Year_numeric
						],
						long: [
							Q.DayOfMonth_numeric,
							Q.Month_short,
							Q.Year_numeric
						]
					},
					dayTime: {
						short: [
							Q.DayOfMonth_numeric,
							Q.Month_numeric,
							Q.Year_numeric,
							Q.Hour_numeric,
							Q.Minute_numeric
						],
						default: [
							Q.DayOfMonth_numeric,
							Q.Month_numeric,
							Q.Year_numeric,
							Q.Hour_2Digit,
							Q.Minute_2Digit
						],
						long: [
							Q.DayOfMonth_numeric,
							Q.Month_numeric,
							Q.Year_numeric,
							Q.Hour_2Digit,
							Q.Minute_2Digit,
							Q.Second_2Digit
						]
					},
					timeOnly: {
						short: [Q.Hour_numeric, Q.Minute_numeric],
						default: [
							Q.Hour_2Digit,
							Q.Minute_2Digit,
							Q.Second_2Digit
						],
						long: [
							Q.Hour_2Digit,
							Q.Minute_2Digit,
							Q.Second_2Digit,
							Q.MiliSecond_3
						]
					},
					hour: {
						short: [Q.Hour_numeric],
						default: [Q.Hour_numeric],
						long: [Q.Hour_2Digit]
					},
					minute: {
						short: [Q.Hour_numeric, Q.Minute_numeric],
						default: [Q.Hour_numeric, Q.Minute_numeric],
						long: [Q.Hour_2Digit, Q.Minute_2Digit]
					},
					second: {
						short: [
							Q.Hour_numeric,
							Q.Minute_numeric,
							Q.Second_numeric
						],
						default: [
							Q.Hour_numeric,
							Q.Minute_numeric,
							Q.Second_numeric
						],
						long: [
							Q.Hour_2Digit,
							Q.Minute_2Digit,
							Q.Second_2Digit
						]
					},
					millisecond: {
						short: [
							Q.Hour_numeric,
							Q.Minute_numeric,
							Q.Second_numeric,
							Q.MiliSecond_3
						],
						default: [
							Q.Hour_numeric,
							Q.Minute_numeric,
							Q.Second_numeric,
							Q.MiliSecond_3
						],
						long: [
							Q.Hour_2Digit,
							Q.Minute_2Digit,
							Q.Second_2Digit,
							Q.MiliSecond_3
						]
					},
					week: {
						short: [Q.DayOfMonth_numeric, Q.Month_numeric],
						default: [
							Q.DayOfMonth_numeric,
							Q.Month_numeric,
							Q.Year_numeric
						],
						long: [
							Q.DayOfMonth_numeric,
							Q.Month_numeric,
							Q.Year_numeric
						]
					},
					month: {
						short: Q.Month_short,
						default: Q.Month_long,
						long: [Q.Month_long, Q.Year_numeric]
					},
					monthsYear: {
						short: [Q.Month_short, Q.Year_2Digit],
						default: [Q.Month_long, Q.Year_numeric],
						long: [Q.Month_long, Q.Year_numeric]
					},
					year: {
						short: Q.Year_2Digit,
						default: Q.Year_numeric,
						long: Q.Year_numeric
					}
				}
			}
		}
	}, gp = mp({ locale: "en" });
}));
// node_modules/@layerstack/utils/dist/date.js
function vp(e) {
	let t = bu(op).find((t) => t[1] === e);
	return parseInt(String(t?.[0] ?? "0"));
}
function yp(e = /* @__PURE__ */ new Date(), t) {
	if (e === null) return NaN;
	let n = t && t.startMonth || 10, r = t?.utc ? e.getUTCMonth() : e.getMonth(), i = t?.utc ? e.getUTCFullYear() : e.getFullYear();
	return r >= n - 1 ? i + 1 : i;
}
function bp(e, t, n, r) {
	let i = r?.utc ? "utcDay" : "day", a = Ip(i, (r?.utc ? zp : Rp)[t - 1], n);
	return Ip(i, a, Math.floor(Lp(i, a, e) / 14) * 14);
}
function xp(e, t, n, r) {
	return Ip(r?.utc ? "utcDay" : "day", bp(e, t, n, r), 13);
}
function Sp(e, t = !1) {
	switch (e) {
		case sp.Sunday: return t ? ld : nd;
		case sp.Monday: return t ? ud : rd;
		case sp.Tuesday: return t ? dd : id;
		case sp.Wednesday: return t ? fd : ad;
		case sp.Thursday: return t ? pd : od;
		case sp.Friday: return t ? md : sd;
		case sp.Saturday: return t ? hd : cd;
	}
}
function Cp(e, t, n) {
	return Pp(Sp(t, n?.utc), e);
}
function wp(e, t, n) {
	return Fp(Sp(t, n?.utc), e);
}
function Tp(e, t, n, r) {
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
		year: c.includes(Q.Year_numeric) ? "numeric" : c.includes(Q.Year_2Digit) ? "2-digit" : void 0,
		month: c.includes(Q.Month_long) ? "long" : c.includes(Q.Month_short) ? "short" : c.includes(Q.Month_2Digit) ? "2-digit" : c.includes(Q.Month_numeric) ? "numeric" : void 0,
		day: c.includes(Q.DayOfMonth_2Digit) ? "2-digit" : c.includes(Q.DayOfMonth_numeric) ? "numeric" : void 0,
		hour: c.includes(Q.Hour_2Digit) ? "2-digit" : c.includes(Q.Hour_numeric) ? "numeric" : void 0,
		hour12: c.includes(Q.Hour_woAMPM) ? !1 : c.includes(Q.Hour_wAMPM) ? !0 : void 0,
		minute: c.includes(Q.Minute_2Digit) ? "2-digit" : c.includes(Q.Minute_numeric) ? "numeric" : void 0,
		second: c.includes(Q.Second_2Digit) ? "2-digit" : c.includes(Q.Second_numeric) ? "numeric" : void 0,
		fractionalSecondDigits: c.includes(Q.MiliSecond_3) ? 3 : void 0,
		weekday: c.includes(Q.DayOfWeek_narrow) ? "narrow" : c.includes(Q.DayOfWeek_long) ? "long" : c.includes(Q.DayOfWeek_short) ? "short" : void 0
	}), c.includes(Q.DayOfMonth_withOrdinal));
}
function Ep(e, t, n, r, i = void 0, a) {
	let o = i === void 0 ? Cp(t, n, a) : bp(t, i, n, a), s = i === void 0 ? wp(t, n, a) : xp(t, i, n, a);
	return Tp(e, o, r, a) + " - " + Tp(e, s, r, a);
}
function Dp(e, t) {
	return t === Z.Week ? t = [
		Z.WeekSun,
		Z.WeekMon,
		Z.WeekTue,
		Z.WeekWed,
		Z.WeekThu,
		Z.WeekFri,
		Z.WeekSat
	][e] : t === Z.BiWeek1 ? t = [
		Z.BiWeek1Sun,
		Z.BiWeek1Mon,
		Z.BiWeek1Tue,
		Z.BiWeek1Wed,
		Z.BiWeek1Thu,
		Z.BiWeek1Fri,
		Z.BiWeek1Sat
	][e] : t === Z.BiWeek2 && (t = [
		Z.BiWeek2Sun,
		Z.BiWeek2Mon,
		Z.BiWeek2Tue,
		Z.BiWeek2Wed,
		Z.BiWeek2Thu,
		Z.BiWeek2Fri,
		Z.BiWeek2Sat
	][e]), t;
}
function Op(e, t, n, r = {}) {
	if (typeof t == "string" && (t = Mp(t)), t == null || isNaN(t)) return "";
	let i = r.weekStartsOn ?? e.formats.dates.weekStartsOn, { day: a, dayTime: o, timeOnly: s, hour: c, minute: l, second: u, millisecond: d, week: f, month: p, monthsYear: m, year: h } = e.formats.dates.presets;
	n = typeof n == "string" ? vp(n) : n ?? Z.Day, n = Dp(i, n) ?? n;
	function g(e) {
		return r.variant === "custom" ? r.custom ?? e.default : r.custom && !r.variant ? r.custom : e[r.variant ?? "default"];
	}
	let _ = t, v = { utc: r.utc }, y = (t, n) => Tp(e, t, n, v), b = (t, n, r) => Ep(e, _, t, n, r, v);
	switch (n) {
		case Z.Custom: return y(t, r.custom);
		case Z.Day: return y(t, g(a));
		case Z.DayTime: return y(t, g(o));
		case Z.TimeOnly: return y(t, g(s));
		case Z.Hour: return y(t, g(c));
		case Z.Minute: return y(t, g(l));
		case Z.Second: return y(t, g(u));
		case Z.Millisecond: return y(t, g(d));
		case Z.Week:
		case Z.WeekSun: return b(0, g(f));
		case Z.WeekMon: return b(1, g(f));
		case Z.WeekTue: return b(2, g(f));
		case Z.WeekWed: return b(3, g(f));
		case Z.WeekThu: return b(4, g(f));
		case Z.WeekFri: return b(5, g(f));
		case Z.WeekSat: return b(6, g(f));
		case Z.Month: return y(t, g(p));
		case Z.MonthYear: return y(t, g(m));
		case Z.Quarter: return [y(Pp(r.utc ? "utcQuarter" : "quarter", t), g(p)), y(Fp(r.utc ? "utcQuarter" : "quarter", t), g(m))].join(" - ");
		case Z.CalendarYear: return y(t, g(h));
		case Z.FiscalYearOctober:
			let e = yp(t, v);
			return y(r.utc ? new Date(Date.UTC(e, 0, 1)) : new Date(e, 0, 1), g(h));
		case Z.BiWeek1:
		case Z.BiWeek1Sun: return b(0, g(f), 1);
		case Z.BiWeek1Mon: return b(1, g(f), 1);
		case Z.BiWeek1Tue: return b(2, g(f), 1);
		case Z.BiWeek1Wed: return b(3, g(f), 1);
		case Z.BiWeek1Thu: return b(4, g(f), 1);
		case Z.BiWeek1Fri: return b(5, g(f), 1);
		case Z.BiWeek1Sat: return b(6, g(f), 1);
		case Z.BiWeek2:
		case Z.BiWeek2Sun: return b(0, g(f), 2);
		case Z.BiWeek2Mon: return b(1, g(f), 2);
		case Z.BiWeek2Tue: return b(2, g(f), 2);
		case Z.BiWeek2Wed: return b(3, g(f), 2);
		case Z.BiWeek2Thu: return b(4, g(f), 2);
		case Z.BiWeek2Fri: return b(5, g(f), 2);
		case Z.BiWeek2Sat: return b(6, g(f), 2);
		default: return t.toISOString();
	}
}
function kp(e) {
	e = e instanceof Date ? e : typeof e == "string" ? new Date(e) : /* @__PURE__ */ new Date();
	let t = new Date(e.getUTCFullYear(), e.getUTCMonth(), e.getUTCDate(), e.getUTCHours(), e.getUTCMinutes(), e.getUTCSeconds(), e.getUTCMilliseconds());
	return t.setFullYear(e.getUTCFullYear()), t;
}
function Ap(e) {
	return Bp.test(e);
}
function jp(e) {
	return Ap(e) && e.includes("T");
}
function Mp(e, t) {
	if (t) {
		let n = t;
		return t.includes("%") || (n = dp(t)), Xf(n)(e) ?? /* @__PURE__ */ new Date("Invalid Date");
	}
	if (!Ap(e)) return /* @__PURE__ */ new Date("Invalid Date");
	if (jp(e)) return new Date(e);
	let [n, r] = e.split("T"), [i, a, o] = n.split("-").map(Number);
	if (r) {
		let [e, t, n] = r.split(":").map(Number);
		return new Date(i, a - 1, o, e, t, n);
	}
	return new Date(i, a - 1, o);
}
function Np(e) {
	switch (e) {
		case "millisecond": return Bu;
		case "second": return Ju;
		case "minute": return Yu;
		case "hour": return Zu;
		case "day": return $u;
		case "week": return nd;
		case "month": return gd;
		case "quarter": return Vp;
		case "year": return vd;
		case "utcMillisecond": return Bu;
		case "utcSecond": return Ju;
		case "utcMinute": return Xu;
		case "utcHour": return Qu;
		case "utcDay": return ed;
		case "utcWeek": return ld;
		case "utcMonth": return _d;
		case "utcQuarter": return Hp;
		case "utcYear": return yd;
	}
}
function Pp(e, t) {
	return e = typeof e == "string" ? Np(e) : e, t === void 0 ? (t) => new Date(e.floor(t)) : new Date(e.floor(t));
}
function Fp(e, t) {
	return e = typeof e == "string" ? Np(e) : e, t === void 0 ? (t) => /* @__PURE__ */ new Date(e.offset(e.floor(t), 1).getTime() - 1) : /* @__PURE__ */ new Date(e.offset(e.floor(t), 1).getTime() - 1);
}
function Ip(e, t, n) {
	return e = typeof e == "string" ? Np(e) : e, e.offset(t, n);
}
function Lp(e, t, n) {
	return e = typeof e == "string" ? Np(e) : e, t === void 0 || n === void 0 ? (t, n) => e.count(t, n) : e.count(t, n);
}
var Rp, zp, Bp, Vp, Hp, Up = t((() => {
	wd(), ep(), Nu(), cp(), _p(), pp(), cp(), Rp = [/* @__PURE__ */ new Date("1799-12-22T00:00"), /* @__PURE__ */ new Date("1799-12-15T00:00")], zp = [new Date(Date.UTC(1799, 11, 22)), new Date(Date.UTC(1799, 11, 15))], Bp = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+|)?(Z|(-|\+)\d{2}:\d{2}?)?)?)?$/, Vp = Pu((e) => {
		e.setMonth(e.getMonth() - e.getMonth() % 3, 1), e.setHours(0, 0, 0, 0);
	}, (e, t) => e.setMonth(e.getMonth() + t * 3, 1), (e, t) => (t.getTime() - e.getTime()) / 7776e6, (e) => e.getMonth()), Hp = Pu((e) => {
		e.setUTCMonth(e.getUTCMonth() - e.getUTCMonth() % 3, 1), e.setUTCHours(0, 0, 0, 0);
	}, (e, t) => e.setUTCMonth(e.getUTCMonth() + t * 3, 1), (e, t) => (t.getTime() - e.getTime()) / 7776e6, (e) => e.getUTCMonth());
}));
// node_modules/@layerstack/utils/dist/dom.js
function Wp(e, t) {
	if (t ||= e.currentTarget ?? e.target, !t || !e) return {
		x: 0,
		y: 0
	};
	let n = Gp(e), r = np(t) ? t.ownerSVGElement : t, i = ip(r) ? r.getScreenCTM() : null;
	if (rp(r) && i) {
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
function Gp(e) {
	return e ? ap(e) ? e.changedTouches.length > 0 ? {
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
var Kp = t((() => {}));
// node_modules/@layerstack/utils/dist/number.js
function qp(e, t) {
	let { numbers: n } = e.formats, r = t && t != "none" ? n[t] : {};
	return {
		...n.defaults,
		...r
	};
}
function Jp(e, t, n, r = {}) {
	if (t == null) return "";
	if (n === "none") return `${t}`;
	n ??= Number.isInteger(t) ? "integer" : "decimal";
	let i = qp(e, n), a = Intl.NumberFormat(e.locale, {
		...i,
		...n !== "default" && { style: n },
		minimumFractionDigits: r.fractionDigits ?? i.fractionDigits,
		maximumFractionDigits: r.fractionDigits ?? i.fractionDigits,
		...Du(r),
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
function Yp(e, t, n) {
	return e < t ? t : e > n ? n : e;
}
function Xp(e, t) {
	return Number(e.toFixed(t));
}
var Zp = t((() => {
	_p(), Au();
})), Qp, $p, em = t((() => {
	Up(), Zp(), (function(e) {
		e[e.Year = 0] = "Year", e[e.Day = 1] = "Day", e[e.Hour = 2] = "Hour", e[e.Minute = 3] = "Minute", e[e.Second = 4] = "Second", e[e.Millisecond = 5] = "Millisecond";
	})(Qp ||= {}), $p = class {
		#e = 0;
		#t = 0;
		#n = 0;
		#r = 0;
		#i = 0;
		#a = 0;
		constructor(e = {}) {
			let t = typeof e.start == "string" ? Mp(e.start) : e.start, n = typeof e.end == "string" ? Mp(e.end) : e.end, r = t ? Math.abs(Number(n || /* @__PURE__ */ new Date()) - Number(t)) : void 0;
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
					case Qp.Millisecond: break;
					case Qp.Second:
						t += Xp(this.milliseconds / 1e3, 2);
						break;
					case Qp.Minute:
						t += Xp(this.seconds / 60, 2);
						break;
					case Qp.Hour:
						t += Xp(this.minutes / 60, 2);
						break;
					case Qp.Day:
						t += Xp(this.hours / 24, 2);
						break;
					case Qp.Year: t += Xp(this.days / 365, 2);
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
function tm(e, t, n) {
	return typeof t == "object" ? nm(t.locale ? mp({ locale: t.locale }) : gp, e, t.type, t.options) : nm(gp, e, t, n);
}
function nm(e, t, n, r) {
	let i = n && typeof n == "object" && "type" in n ? n.type : n, a = n && typeof n == "object" && "type" in n && "options" in n ? n.options : r;
	return typeof i == "function" ? i(t) : t instanceof Date || Ap(t) || i && (i in Z || Object.values(op).includes(i)) ? Op(e, t, i, a) : typeof t == "number" ? Jp(e, t, i, a) : typeof t == "string" ? t : t == null ? "" : `${t}`;
}
var rm = t((() => {
	Up(), Zp(), _p(), cp();
})), im = t((() => {
	Up();
})), am, om = t((() => {
	am = typeof window < "u";
})), sm, cm, lm = t((() => {
	om(), sm = [
		"TRACE",
		"DEBUG",
		"INFO",
		"WARN",
		"ERROR"
	], cm = class {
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
			let n = (am ? localStorage.getItem("logger")?.split(",").map((e) => e.split(":")) ?? [] : []).find((e) => e[0] === this.name);
			if (n != null && sm.indexOf(e) >= sm.indexOf(n[1] ?? "DEBUG")) switch (e) {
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
function um(e, t = "asc") {
	let n = t === "asc" ? 1 : -1;
	return (t, r) => {
		let i = Tu(e), a = i(t), o = i(r);
		return a == null || o == null ? a == null && o != null ? -n : a != null && o == null ? n : 0 : a < o ? -n : a > o ? n : 0;
	};
}
var dm = t((() => {
	Au();
})), fm = t((() => {
	Up(), cp();
})), pm = t((() => {
	im(), Au();
})), mm = t((() => {
	Cu();
})), hm = t((() => {
	Nu(), Up(), cp(), cp(), Kp(), em(), rm(), im(), lm(), Zp(), Au(), dm(), Cu(), fm(), om(), _p(), uu(), pm(), mm();
}));
// node_modules/d3-color/dist/d3-color.mjs
function gm(e, t, n) {
	e.prototype = t.prototype = n, n.constructor = e;
}
function _m(e, t) {
	var n = Object.create(e.prototype);
	for (var r in t) n[r] = t[r];
	return n;
}
function vm() {}
function ym() {
	return this.rgb().formatHex();
}
function bm() {
	return this.rgb().formatHex8();
}
function xm() {
	return Im(this).formatHsl();
}
function Sm() {
	return this.rgb().formatRgb();
}
function Cm(e) {
	var t, n;
	return e = (e + "").trim().toLowerCase(), (t = sh.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? wm(t) : n === 3 ? new Om(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? Tm(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? Tm(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = ch.exec(e)) ? new Om(t[1], t[2], t[3], 1) : (t = lh.exec(e)) ? new Om(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = uh.exec(e)) ? Tm(t[1], t[2], t[3], t[4]) : (t = dh.exec(e)) ? Tm(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = fh.exec(e)) ? Fm(t[1], t[2] / 100, t[3] / 100, 1) : (t = ph.exec(e)) ? Fm(t[1], t[2] / 100, t[3] / 100, t[4]) : mh.hasOwnProperty(e) ? wm(mh[e]) : e === "transparent" ? new Om(NaN, NaN, NaN, 0) : null;
}
function wm(e) {
	return new Om(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function Tm(e, t, n, r) {
	return r <= 0 && (e = t = n = NaN), new Om(e, t, n, r);
}
function Em(e) {
	return e instanceof vm || (e = Cm(e)), e ? (e = e.rgb(), new Om(e.r, e.g, e.b, e.opacity)) : new Om();
}
function Dm(e, t, n, r) {
	return arguments.length === 1 ? Em(e) : new Om(e, t, n, r ?? 1);
}
function Om(e, t, n, r) {
	this.r = +e, this.g = +t, this.b = +n, this.opacity = +r;
}
function km() {
	return `#${Pm(this.r)}${Pm(this.g)}${Pm(this.b)}`;
}
function Am() {
	return `#${Pm(this.r)}${Pm(this.g)}${Pm(this.b)}${Pm((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function jm() {
	let e = Mm(this.opacity);
	return `${e === 1 ? "rgb(" : "rgba("}${Nm(this.r)}, ${Nm(this.g)}, ${Nm(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function Mm(e) {
	return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function Nm(e) {
	return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function Pm(e) {
	return e = Nm(e), (e < 16 ? "0" : "") + e.toString(16);
}
function Fm(e, t, n, r) {
	return r <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new Rm(e, t, n, r);
}
function Im(e) {
	if (e instanceof Rm) return new Rm(e.h, e.s, e.l, e.opacity);
	if (e instanceof vm || (e = Cm(e)), !e) return new Rm();
	if (e instanceof Rm) return e;
	e = e.rgb();
	var t = e.r / 255, n = e.g / 255, r = e.b / 255, i = Math.min(t, n, r), a = Math.max(t, n, r), o = NaN, s = a - i, c = (a + i) / 2;
	return s ? (o = t === a ? (n - r) / s + (n < r) * 6 : n === a ? (r - t) / s + 2 : (t - n) / s + 4, s /= c < .5 ? a + i : 2 - a - i, o *= 60) : s = c > 0 && c < 1 ? 0 : o, new Rm(o, s, c, e.opacity);
}
function Lm(e, t, n, r) {
	return arguments.length === 1 ? Im(e) : new Rm(e, t, n, r ?? 1);
}
function Rm(e, t, n, r) {
	this.h = +e, this.s = +t, this.l = +n, this.opacity = +r;
}
function zm(e) {
	return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function Bm(e) {
	return Math.max(0, Math.min(1, e || 0));
}
function Vm(e, t, n) {
	return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
function Hm(e) {
	if (e instanceof Wm) return new Wm(e.l, e.a, e.b, e.opacity);
	if (e instanceof Zm) return Qm(e);
	e instanceof Om || (e = Em(e));
	var t = Jm(e.r), n = Jm(e.g), r = Jm(e.b), i = Gm((.2225045 * t + .7168786 * n + .0606169 * r) / yh), a, o;
	return t === n && n === r ? a = o = i : (a = Gm((.4360747 * t + .3850649 * n + .1430804 * r) / vh), o = Gm((.0139322 * t + .0971045 * n + .7141733 * r) / bh)), new Wm(116 * i - 16, 500 * (a - i), 200 * (i - o), e.opacity);
}
function Um(e, t, n, r) {
	return arguments.length === 1 ? Hm(e) : new Wm(e, t, n, r ?? 1);
}
function Wm(e, t, n, r) {
	this.l = +e, this.a = +t, this.b = +n, this.opacity = +r;
}
function Gm(e) {
	return e > wh ? e ** (1 / 3) : e / Ch + xh;
}
function Km(e) {
	return e > Sh ? e * e * e : Ch * (e - xh);
}
function qm(e) {
	return 255 * (e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - .055);
}
function Jm(e) {
	return (e /= 255) <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
function Ym(e) {
	if (e instanceof Zm) return new Zm(e.h, e.c, e.l, e.opacity);
	if (e instanceof Wm || (e = Hm(e)), e.a === 0 && e.b === 0) return new Zm(NaN, 0 < e.l && e.l < 100 ? 0 : NaN, e.l, e.opacity);
	var t = Math.atan2(e.b, e.a) * gh;
	return new Zm(t < 0 ? t + 360 : t, Math.sqrt(e.a * e.a + e.b * e.b), e.l, e.opacity);
}
function Xm(e, t, n, r) {
	return arguments.length === 1 ? Ym(e) : new Zm(e, t, n, r ?? 1);
}
function Zm(e, t, n, r) {
	this.h = +e, this.c = +t, this.l = +n, this.opacity = +r;
}
function Qm(e) {
	if (isNaN(e.h)) return new Wm(e.l, 0, 0, e.opacity);
	var t = e.h * hh;
	return new Wm(e.l, Math.cos(t) * e.c, Math.sin(t) * e.c, e.opacity);
}
function $m(e) {
	if (e instanceof th) return new th(e.h, e.s, e.l, e.opacity);
	e instanceof Om || (e = Em(e));
	var t = e.r / 255, n = e.g / 255, r = e.b / 255, i = (Mh * r + Ah * t - jh * n) / (Mh + Ah - jh), a = r - i, o = (kh * (n - i) - Dh * a) / Oh, s = Math.sqrt(o * o + a * a) / (kh * i * (1 - i)), c = s ? Math.atan2(o, a) * gh - 120 : NaN;
	return new th(c < 0 ? c + 360 : c, s, i, e.opacity);
}
function eh(e, t, n, r) {
	return arguments.length === 1 ? $m(e) : new th(e, t, n, r ?? 1);
}
function th(e, t, n, r) {
	this.h = +e, this.s = +t, this.l = +n, this.opacity = +r;
}
var nh, rh, ih, ah, oh, sh, ch, lh, uh, dh, fh, ph, mh, hh, gh, _h, vh, yh, bh, xh, Sh, Ch, wh, Th, Eh, Dh, Oh, kh, Ah, jh, Mh, Nh = t((() => {
	nh = .7, rh = 1 / nh, ih = "\\s*([+-]?\\d+)\\s*", ah = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", oh = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", sh = /^#([0-9a-f]{3,8})$/, ch = RegExp(`^rgb\\(${ih},${ih},${ih}\\)$`), lh = RegExp(`^rgb\\(${oh},${oh},${oh}\\)$`), uh = RegExp(`^rgba\\(${ih},${ih},${ih},${ah}\\)$`), dh = RegExp(`^rgba\\(${oh},${oh},${oh},${ah}\\)$`), fh = RegExp(`^hsl\\(${ah},${oh},${oh}\\)$`), ph = RegExp(`^hsla\\(${ah},${oh},${oh},${ah}\\)$`), mh = {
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
	}, gm(vm, Cm, {
		copy(e) {
			return Object.assign(new this.constructor(), this, e);
		},
		displayable() {
			return this.rgb().displayable();
		},
		hex: ym,
		formatHex: ym,
		formatHex8: bm,
		formatHsl: xm,
		formatRgb: Sm,
		toString: Sm
	}), gm(Om, Dm, _m(vm, {
		brighter(e) {
			return e = e == null ? rh : rh ** +e, new Om(this.r * e, this.g * e, this.b * e, this.opacity);
		},
		darker(e) {
			return e = e == null ? nh : nh ** +e, new Om(this.r * e, this.g * e, this.b * e, this.opacity);
		},
		rgb() {
			return this;
		},
		clamp() {
			return new Om(Nm(this.r), Nm(this.g), Nm(this.b), Mm(this.opacity));
		},
		displayable() {
			return -.5 <= this.r && this.r < 255.5 && -.5 <= this.g && this.g < 255.5 && -.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
		},
		hex: km,
		formatHex: km,
		formatHex8: Am,
		formatRgb: jm,
		toString: jm
	})), gm(Rm, Lm, _m(vm, {
		brighter(e) {
			return e = e == null ? rh : rh ** +e, new Rm(this.h, this.s, this.l * e, this.opacity);
		},
		darker(e) {
			return e = e == null ? nh : nh ** +e, new Rm(this.h, this.s, this.l * e, this.opacity);
		},
		rgb() {
			var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, r = n + (n < .5 ? n : 1 - n) * t, i = 2 * n - r;
			return new Om(Vm(e >= 240 ? e - 240 : e + 120, i, r), Vm(e, i, r), Vm(e < 120 ? e + 240 : e - 120, i, r), this.opacity);
		},
		clamp() {
			return new Rm(zm(this.h), Bm(this.s), Bm(this.l), Mm(this.opacity));
		},
		displayable() {
			return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
		},
		formatHsl() {
			let e = Mm(this.opacity);
			return `${e === 1 ? "hsl(" : "hsla("}${zm(this.h)}, ${Bm(this.s) * 100}%, ${Bm(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
		}
	})), hh = Math.PI / 180, gh = 180 / Math.PI, _h = 18, vh = .96422, yh = 1, bh = .82521, xh = 4 / 29, Sh = 6 / 29, Ch = 3 * Sh * Sh, wh = Sh * Sh * Sh, gm(Wm, Um, _m(vm, {
		brighter(e) {
			return new Wm(this.l + _h * (e ?? 1), this.a, this.b, this.opacity);
		},
		darker(e) {
			return new Wm(this.l - _h * (e ?? 1), this.a, this.b, this.opacity);
		},
		rgb() {
			var e = (this.l + 16) / 116, t = isNaN(this.a) ? e : e + this.a / 500, n = isNaN(this.b) ? e : e - this.b / 200;
			return t = vh * Km(t), e = yh * Km(e), n = bh * Km(n), new Om(qm(3.1338561 * t - 1.6168667 * e - .4906146 * n), qm(-.9787684 * t + 1.9161415 * e + .033454 * n), qm(.0719453 * t - .2289914 * e + 1.4052427 * n), this.opacity);
		}
	})), gm(Zm, Xm, _m(vm, {
		brighter(e) {
			return new Zm(this.h, this.c, this.l + _h * (e ?? 1), this.opacity);
		},
		darker(e) {
			return new Zm(this.h, this.c, this.l - _h * (e ?? 1), this.opacity);
		},
		rgb() {
			return Qm(this).rgb();
		}
	})), Th = -.14861, Eh = 1.78277, Dh = -.29227, Oh = -.90649, kh = 1.97294, Ah = kh * Oh, jh = kh * Eh, Mh = Eh * Dh - Oh * Th, gm(th, eh, _m(vm, {
		brighter(e) {
			return e = e == null ? rh : rh ** +e, new th(this.h, this.s, this.l * e, this.opacity);
		},
		darker(e) {
			return e = e == null ? nh : nh ** +e, new th(this.h, this.s, this.l * e, this.opacity);
		},
		rgb() {
			var e = isNaN(this.h) ? 0 : (this.h + 120) * hh, t = +this.l, n = isNaN(this.s) ? 0 : this.s * t * (1 - t), r = Math.cos(e), i = Math.sin(e);
			return new Om(255 * (t + n * (Th * r + Eh * i)), 255 * (t + n * (Dh * r + Oh * i)), 255 * (t + kh * r * n), this.opacity);
		}
	}));
}));
function Ph(e, t) {
	return function(n) {
		return e + n * t;
	};
}
function Fh(e, t, n) {
	return e **= +n, t = t ** +n - e, n = 1 / n, function(r) {
		return (e + r * t) ** +n;
	};
}
function Ih(e, t) {
	var n = t - e;
	return n ? Ph(e, n > 180 || n < -180 ? n - 360 * Math.round(n / 360) : n) : tg(isNaN(e) ? t : e);
}
function Lh(e) {
	return (e = +e) == 1 ? Rh : function(t, n) {
		return n - t ? Fh(t, n, e) : tg(isNaN(t) ? n : t);
	};
}
function Rh(e, t) {
	var n = t - e;
	return n ? Ph(e, n) : tg(isNaN(e) ? t : e);
}
function zh(e, t) {
	t ||= [];
	var n = e ? Math.min(t.length, e.length) : 0, r = t.slice(), i;
	return function(a) {
		for (i = 0; i < n; ++i) r[i] = e[i] * (1 - a) + t[i] * a;
		return r;
	};
}
function Bh(e) {
	return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function Vh(e, t) {
	for (var n = t ? t.length : 0, r = e ? Math.min(n, e.length) : 0, i = Array(r), a = Array(n), o = 0; o < r; ++o) i[o] = Jh(e[o], t[o]);
	for (; o < n; ++o) a[o] = t[o];
	return function(e) {
		for (o = 0; o < r; ++o) a[o] = i[o](e);
		return a;
	};
}
function Hh(e, t) {
	var n = /* @__PURE__ */ new Date();
	return e = +e, t = +t, function(r) {
		return n.setTime(e * (1 - r) + t * r), n;
	};
}
function Uh(e, t) {
	return e = +e, t = +t, function(n) {
		return e * (1 - n) + t * n;
	};
}
function Wh(e, t) {
	var n = {}, r = {}, i;
	for (i in typeof e == "object" && e || (e = {}), typeof t == "object" && t || (t = {}), t) i in e ? n[i] = Jh(e[i], t[i]) : r[i] = t[i];
	return function(e) {
		for (i in n) r[i] = n[i](e);
		return r;
	};
}
function Gh(e) {
	return function() {
		return e;
	};
}
function Kh(e) {
	return function(t) {
		return e(t) + "";
	};
}
function qh(e, t) {
	var n = rg.lastIndex = ig.lastIndex = 0, r, i, a, o = -1, s = [], c = [];
	for (e += "", t += ""; (r = rg.exec(e)) && (i = ig.exec(t));) (a = i.index) > n && (a = t.slice(n, a), s[o] ? s[o] += a : s[++o] = a), (r = r[0]) === (i = i[0]) ? s[o] ? s[o] += i : s[++o] = i : (s[++o] = null, c.push({
		i: o,
		x: Uh(r, i)
	})), n = ig.lastIndex;
	return n < t.length && (a = t.slice(n), s[o] ? s[o] += a : s[++o] = a), s.length < 2 ? c[0] ? Kh(c[0].x) : Gh(t) : (t = c.length, function(e) {
		for (var n = 0, r; n < t; ++n) s[(r = c[n]).i] = r.x(e);
		return s.join("");
	});
}
function Jh(e, t) {
	var n = typeof t, r;
	return t == null || n === "boolean" ? tg(t) : (n === "number" ? Uh : n === "string" ? (r = Cm(t)) ? (t = r, ng) : qh : t instanceof Cm ? ng : t instanceof Date ? Hh : Bh(t) ? zh : Array.isArray(t) ? Vh : typeof t.valueOf != "function" && typeof t.toString != "function" || isNaN(t) ? Wh : Uh)(e, t);
}
function Yh(e, t) {
	return e = +e, t = +t, function(n) {
		return Math.round(e * (1 - n) + t * n);
	};
}
function Xh(e) {
	return ((e = Math.exp(e)) + 1 / e) / 2;
}
function Zh(e) {
	return ((e = Math.exp(e)) - 1 / e) / 2;
}
function Qh(e) {
	return ((e = Math.exp(2 * e)) - 1) / (e + 1);
}
function $h(e) {
	return (function t(n) {
		n = +n;
		function r(t, r) {
			var i = e((t = eh(t)).h, (r = eh(r)).h), a = Rh(t.s, r.s), o = Rh(t.l, r.l), s = Rh(t.opacity, r.opacity);
			return function(e) {
				return t.h = i(e), t.s = a(e), t.l = o(e ** +n), t.opacity = s(e), t + "";
			};
		}
		return r.gamma = t, r;
	})(1);
}
function eg(e, t) {
	for (var n = Array(t), r = 0; r < t; ++r) n[r] = e(r / (t - 1));
	return n;
}
var tg, ng, rg, ig, ag, og = t((() => {
	Nh(), tg = (e) => () => e, ng = (function e(t) {
		var n = Lh(t);
		function r(e, t) {
			var r = n((e = Dm(e)).r, (t = Dm(t)).r), i = n(e.g, t.g), a = n(e.b, t.b), o = Rh(e.opacity, t.opacity);
			return function(t) {
				return e.r = r(t), e.g = i(t), e.b = a(t), e.opacity = o(t), e + "";
			};
		}
		return r.gamma = e, r;
	})(1), rg = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g, ig = new RegExp(rg.source, "g"), ag = 1e-12, (function e(t, n, r) {
		function i(e, i) {
			var a = e[0], o = e[1], s = e[2], c = i[0], l = i[1], u = i[2], d = c - a, f = l - o, p = d * d + f * f, m, h;
			if (p < ag) h = Math.log(u / s) / t, m = function(e) {
				return [
					a + e * d,
					o + e * f,
					s * Math.exp(t * e * h)
				];
			};
			else {
				var g = Math.sqrt(p), _ = (u * u - s * s + r * p) / (2 * s * n * g), v = (u * u - s * s - r * p) / (2 * u * n * g), y = Math.log(Math.sqrt(_ * _ + 1) - _);
				h = (Math.log(Math.sqrt(v * v + 1) - v) - y) / t, m = function(e) {
					var r = e * h, i = Xh(y), c = s / (n * g) * (i * Qh(t * r + y) - Zh(y));
					return [
						a + c * d,
						o + c * f,
						s * i / Xh(t * r + y)
					];
				};
			}
			return m.duration = Math.abs(h) * 1e3 * t / Math.SQRT2, m;
		}
		return i.rho = function(t) {
			var n = Math.max(.001, +t), r = n * n;
			return e(n, r, r * r);
		}, i;
	})(Math.SQRT2, 2, 4), $h(Ih), $h(Rh);
}));
// node_modules/d3-format/dist/d3-format.mjs
function sg(e) {
	return Math.abs(e = Math.round(e)) >= 1e21 ? e.toLocaleString("en").replace(/,/g, "") : e.toString(10);
}
function cg(e, t) {
	if (!isFinite(e) || e === 0) return null;
	var n = (e = t ? e.toExponential(t - 1) : e.toExponential()).indexOf("e"), r = e.slice(0, n);
	return [r.length > 1 ? r[0] + r.slice(2) : r, +e.slice(n + 1)];
}
function lg(e) {
	return e = cg(Math.abs(e)), e ? e[1] : NaN;
}
function ug(e, t) {
	return function(n, r) {
		for (var i = n.length, a = [], o = 0, s = e[0], c = 0; i > 0 && s > 0 && (c + s + 1 > r && (s = Math.max(1, r - c)), a.push(n.substring(i -= s, i + s)), !((c += s + 1) > r));) s = e[o = (o + 1) % e.length];
		return a.reverse().join(t);
	};
}
function dg(e) {
	return function(t) {
		return t.replace(/[0-9]/g, function(t) {
			return e[+t];
		});
	};
}
function fg(e) {
	if (!(t = Cg.exec(e))) throw Error("invalid format: " + e);
	var t;
	return new pg({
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
function pg(e) {
	this.fill = e.fill === void 0 ? " " : e.fill + "", this.align = e.align === void 0 ? ">" : e.align + "", this.sign = e.sign === void 0 ? "-" : e.sign + "", this.symbol = e.symbol === void 0 ? "" : e.symbol + "", this.zero = !!e.zero, this.width = e.width === void 0 ? void 0 : +e.width, this.comma = !!e.comma, this.precision = e.precision === void 0 ? void 0 : +e.precision, this.trim = !!e.trim, this.type = e.type === void 0 ? "" : e.type + "";
}
function mg(e) {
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
function hg(e, t) {
	var n = cg(e, t);
	if (!n) return wg = void 0, e.toPrecision(t);
	var r = n[0], i = n[1], a = i - (wg = Math.max(-8, Math.min(8, Math.floor(i / 3))) * 3) + 1, o = r.length;
	return a === o ? r : a > o ? r + Array(a - o + 1).join("0") : a > 0 ? r.slice(0, a) + "." + r.slice(a) : "0." + Array(1 - a).join("0") + cg(e, Math.max(0, t + a - 1))[0];
}
function gg(e, t) {
	var n = cg(e, t);
	if (!n) return e + "";
	var r = n[0], i = n[1];
	return i < 0 ? "0." + Array(-i).join("0") + r : r.length > i + 1 ? r.slice(0, i + 1) + "." + r.slice(i + 1) : r + Array(i - r.length + 2).join("0");
}
function _g(e) {
	return e;
}
function vg(e) {
	var t = e.grouping === void 0 || e.thousands === void 0 ? _g : ug(Eg.call(e.grouping, Number), e.thousands + ""), n = e.currency === void 0 ? "" : e.currency[0] + "", r = e.currency === void 0 ? "" : e.currency[1] + "", i = e.decimal === void 0 ? "." : e.decimal + "", a = e.numerals === void 0 ? _g : dg(Eg.call(e.numerals, String)), o = e.percent === void 0 ? "%" : e.percent + "", s = e.minus === void 0 ? "−" : e.minus + "", c = e.nan === void 0 ? "NaN" : e.nan + "";
	function l(e, l) {
		e = fg(e);
		var u = e.fill, d = e.align, f = e.sign, p = e.symbol, m = e.zero, h = e.width, g = e.comma, _ = e.precision, v = e.trim, y = e.type;
		y === "n" ? (g = !0, y = "g") : Tg[y] || (_ === void 0 && (_ = 12), v = !0, y = "g"), (m || u === "0" && d === "=") && (m = !0, u = "0", d = "=");
		var b = (l && l.prefix !== void 0 ? l.prefix : "") + (p === "$" ? n : p === "#" && /[boxX]/.test(y) ? "0" + y.toLowerCase() : ""), x = (p === "$" ? r : /[%p]/.test(y) ? o : "") + (l && l.suffix !== void 0 ? l.suffix : ""), S = Tg[y], C = /[defgprs%]/.test(y);
		_ = _ === void 0 ? 6 : /[gprs]/.test(y) ? Math.max(1, Math.min(21, _)) : Math.max(0, Math.min(20, _));
		function w(e) {
			var n = b, r = x, o, l, p;
			if (y === "c") r = S(e) + r, e = "";
			else {
				e = +e;
				var w = e < 0 || 1 / e < 0;
				if (e = isNaN(e) ? c : S(Math.abs(e), _), v && (e = mg(e)), w && +e == 0 && f !== "+" && (w = !1), n = (w ? f === "(" ? f : s : f === "-" || f === "(" ? "" : f) + n, r = (y === "s" && !isNaN(e) && wg !== void 0 ? Dg[8 + wg / 3] : "") + r + (w && f === "(" ? ")" : ""), C) {
					for (o = -1, l = e.length; ++o < l;) if (p = e.charCodeAt(o), 48 > p || p > 57) {
						r = (p === 46 ? i + e.slice(o + 1) : e.slice(o)) + r, e = e.slice(0, o);
						break;
					}
				}
			}
			g && !m && (e = t(e, 1e400));
			var T = n.length + e.length + r.length, E = T < h ? Array(h - T + 1).join(u) : "";
			switch (g && m && (e = t(E + e, E.length ? h - r.length : 1e400), E = ""), d) {
				case "<":
					e = n + e + r + E;
					break;
				case "=":
					e = n + E + e + r;
					break;
				case "^":
					e = E.slice(0, T = E.length >> 1) + n + e + r + E.slice(T);
					break;
				default: e = E + n + e + r;
			}
			return a(e);
		}
		return w.toString = function() {
			return e + "";
		}, w;
	}
	function u(e, t) {
		var n = Math.max(-8, Math.min(8, Math.floor(lg(t) / 3))) * 3, r = 10 ** -n, i = l((e = fg(e), e.type = "f", e), { suffix: Dg[8 + n / 3] });
		return function(e) {
			return i(r * e);
		};
	}
	return {
		format: l,
		formatPrefix: u
	};
}
function yg(e) {
	return Og = vg(e), kg = Og.format, Ag = Og.formatPrefix, Og;
}
function bg(e) {
	return Math.max(0, -lg(Math.abs(e)));
}
function xg(e, t) {
	return Math.max(0, Math.max(-8, Math.min(8, Math.floor(lg(t) / 3))) * 3 - lg(Math.abs(e)));
}
function Sg(e, t) {
	return e = Math.abs(e), t = Math.abs(t) - e, Math.max(0, lg(t) - lg(e)) + 1;
}
var Cg, wg, Tg, Eg, Dg, Og, kg, Ag, jg = t((() => {
	Cg = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i, fg.prototype = pg.prototype, pg.prototype.toString = function() {
		return this.fill + this.align + this.sign + this.symbol + (this.zero ? "0" : "") + (this.width === void 0 ? "" : Math.max(1, this.width | 0)) + (this.comma ? "," : "") + (this.precision === void 0 ? "" : "." + Math.max(0, this.precision | 0)) + (this.trim ? "~" : "") + this.type;
	}, Tg = {
		"%": (e, t) => (e * 100).toFixed(t),
		b: (e) => Math.round(e).toString(2),
		c: (e) => e + "",
		d: sg,
		e: (e, t) => e.toExponential(t),
		f: (e, t) => e.toFixed(t),
		g: (e, t) => e.toPrecision(t),
		o: (e) => Math.round(e).toString(8),
		p: (e, t) => gg(e * 100, t),
		r: gg,
		s: hg,
		X: (e) => Math.round(e).toString(16).toUpperCase(),
		x: (e) => Math.round(e).toString(16)
	}, Eg = Array.prototype.map, Dg = [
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
	], yg({
		thousands: ",",
		grouping: [3],
		currency: ["$", ""]
	});
}));
// node_modules/d3-scale/dist/d3-scale.mjs
function Mg(e, t) {
	switch (arguments.length) {
		case 0: break;
		case 1:
			this.range(e);
			break;
		default: this.range(t).domain(e);
	}
	return this;
}
function Ng() {
	var e = new au(), t = [], n = [], r = a_;
	function i(i) {
		let a = e.get(i);
		if (a === void 0) {
			if (r !== a_) return r;
			e.set(i, a = t.push(i) - 1);
		}
		return n[a % n.length];
	}
	return i.domain = function(n) {
		if (!arguments.length) return t.slice();
		t = [], e = new au();
		for (let r of n) e.has(r) || e.set(r, t.push(r) - 1);
		return i;
	}, i.range = function(e) {
		return arguments.length ? (n = Array.from(e), i) : n.slice();
	}, i.unknown = function(e) {
		return arguments.length ? (r = e, i) : r;
	}, i.copy = function() {
		return Ng(t, n).unknown(r);
	}, Mg.apply(i, arguments), i;
}
function Pg() {
	var e = Ng().unknown(void 0), t = e.domain, n = e.range, r = 0, i = 1, a, o, s = !1, c = 0, l = 0, u = .5;
	delete e.unknown;
	function d() {
		var e = t().length, d = i < r, f = d ? i : r, p = d ? r : i;
		a = (p - f) / Math.max(1, e - c + l * 2), s && (a = Math.floor(a)), f += (p - f - a * (e - c)) * u, o = a * (1 - c), s && (f = Math.round(f), o = Math.round(o));
		var m = eu(e).map(function(e) {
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
		return Pg(t(), [r, i]).round(s).paddingInner(c).paddingOuter(l).align(u);
	}, Mg.apply(d(), arguments);
}
function Fg(e) {
	return function() {
		return e;
	};
}
function Ig(e) {
	return +e;
}
function Lg(e) {
	return e;
}
function Rg(e, t) {
	return (t -= e = +e) ? function(n) {
		return (n - e) / t;
	} : Fg(isNaN(t) ? NaN : .5);
}
function zg(e, t) {
	var n;
	return e > t && (n = e, e = t, t = n), function(n) {
		return Math.max(e, Math.min(t, n));
	};
}
function Bg(e, t, n) {
	var r = e[0], i = e[1], a = t[0], o = t[1];
	return i < r ? (r = Rg(i, r), a = n(o, a)) : (r = Rg(r, i), a = n(a, o)), function(e) {
		return a(r(e));
	};
}
function Vg(e, t, n) {
	var r = Math.min(e.length, t.length) - 1, i = Array(r), a = Array(r), o = -1;
	for (e[r] < e[0] && (e = e.slice().reverse(), t = t.slice().reverse()); ++o < r;) i[o] = Rg(e[o], e[o + 1]), a[o] = n(t[o], t[o + 1]);
	return function(t) {
		var n = ru(e, t, 1, r) - 1;
		return a[n](i[n](t));
	};
}
function Hg(e, t) {
	return t.domain(e.domain()).range(e.range()).interpolate(e.interpolate()).clamp(e.clamp()).unknown(e.unknown());
}
function Ug() {
	var e = o_, t = o_, n = Jh, r, i, a, o = Lg, s, c, l;
	function u() {
		var n = Math.min(e.length, t.length);
		return o !== Lg && (o = zg(e[0], e[n - 1])), s = n > 2 ? Vg : Bg, c = l = null, d;
	}
	function d(i) {
		return i == null || isNaN(i = +i) ? a : (c ||= s(e.map(r), t, n))(r(o(i)));
	}
	return d.invert = function(n) {
		return o(i((l ||= s(t, e.map(r), Uh))(n)));
	}, d.domain = function(t) {
		return arguments.length ? (e = Array.from(t, Ig), u()) : e.slice();
	}, d.range = function(e) {
		return arguments.length ? (t = Array.from(e), u()) : t.slice();
	}, d.rangeRound = function(e) {
		return t = Array.from(e), n = Yh, u();
	}, d.clamp = function(e) {
		return arguments.length ? (o = e ? !0 : Lg, u()) : o !== Lg;
	}, d.interpolate = function(e) {
		return arguments.length ? (n = e, u()) : n;
	}, d.unknown = function(e) {
		return arguments.length ? (a = e, d) : a;
	}, function(e, t) {
		return r = e, i = t, u();
	};
}
function Wg() {
	return Ug()(Lg, Lg);
}
function Gg(e, t, n, r) {
	var i = Gl(e, t, n), a;
	switch (r = fg(r ?? ",f"), r.type) {
		case "s":
			var o = Math.max(Math.abs(e), Math.abs(t));
			return r.precision == null && !isNaN(a = xg(i, o)) && (r.precision = a), Ag(r, o);
		case "":
		case "e":
		case "g":
		case "p":
		case "r":
			r.precision == null && !isNaN(a = Sg(i, Math.max(Math.abs(e), Math.abs(t)))) && (r.precision = a - (r.type === "e"));
			break;
		case "f":
		case "%": r.precision == null && !isNaN(a = bg(i)) && (r.precision = a - (r.type === "%") * 2);
	}
	return kg(r);
}
function Kg(e) {
	var t = e.domain;
	return e.ticks = function(e) {
		var n = t();
		return Ul(n[0], n[n.length - 1], e ?? 10);
	}, e.tickFormat = function(e, n) {
		var r = t();
		return Gg(r[0], r[r.length - 1], e ?? 10, n);
	}, e.nice = function(n) {
		n ??= 10;
		var r = t(), i = 0, a = r.length - 1, o = r[i], s = r[a], c, l, u = 10;
		for (s < o && (l = o, o = s, s = l, l = i, i = a, a = l); u-- > 0;) {
			if (l = Wl(o, s, n), l === c) return r[i] = o, r[a] = s, t(r);
			if (l > 0) o = Math.floor(o / l) * l, s = Math.ceil(s / l) * l;
			else if (l < 0) o = Math.ceil(o * l) / l, s = Math.floor(s * l) / l;
			else break;
			c = l;
		}
		return e;
	}, e;
}
function qg() {
	var e = Wg();
	return e.copy = function() {
		return Hg(e, qg());
	}, Mg.apply(e, arguments), Kg(e);
}
function Jg(e, t) {
	e = e.slice();
	var n = 0, r = e.length - 1, i = e[n], a = e[r], o;
	return a < i && (o = n, n = r, r = o, o = i, i = a, a = o), e[n] = t.floor(i), e[r] = t.ceil(a), e;
}
function Yg(e) {
	return function(t) {
		return t < 0 ? -((-t) ** +e) : t ** +e;
	};
}
function Xg(e) {
	return e < 0 ? -Math.sqrt(-e) : Math.sqrt(e);
}
function Zg(e) {
	return e < 0 ? -e * e : e * e;
}
function Qg(e) {
	var t = e(Lg, Lg), n = 1;
	function r() {
		return n === 1 ? e(Lg, Lg) : n === .5 ? e(Xg, Zg) : e(Yg(n), Yg(1 / n));
	}
	return t.exponent = function(e) {
		return arguments.length ? (n = +e, r()) : n;
	}, Kg(t);
}
function $g() {
	var e = Qg(Ug());
	return e.copy = function() {
		return Hg(e, $g()).exponent(e.exponent());
	}, Mg.apply(e, arguments), e;
}
function e_() {
	return $g.apply(null, arguments).exponent(.5);
}
function t_(e) {
	return new Date(e);
}
function n_(e) {
	return e instanceof Date ? +e : Math.round(e);
}
function r_(e, t, n, r, i, a, o, s, c, l) {
	var u = Wg(), d = u.invert, f = u.domain, p = l(".%L"), m = l(":%S"), h = l("%I:%M"), g = l("%I %p"), _ = l("%a %d"), v = l("%b %d"), y = l("%B"), b = l("%Y");
	function x(e) {
		return (c(e) < e ? p : s(e) < e ? m : o(e) < e ? h : a(e) < e ? g : r(e) < e ? i(e) < e ? _ : v : n(e) < e ? y : b)(e);
	}
	return u.invert = function(e) {
		return new Date(Math.round(d(e)));
	}, u.domain = function(e) {
		return arguments.length ? f(Array.from(e, n_)) : f().map(t_);
	}, u.ticks = function(t) {
		var n = f();
		return e(n[0], n[n.length - 1], t ?? 10);
	}, u.tickFormat = function(e, t) {
		return t == null ? x : l(t);
	}, u.nice = function(e) {
		var n = f();
		return e && typeof e.range == "function" || (e = t(n[0], n[n.length - 1], e ?? 10)), e ? f(Jg(n, e)) : u;
	}, u.copy = function() {
		return Hg(u, r_(e, t, n, r, i, a, o, s, c, l));
	}, u;
}
function i_() {
	return Mg.apply(r_(Sd, Cd, vd, gd, nd, $u, Zu, Yu, Ju, Yf).domain([new Date(2e3, 0, 1), new Date(2e3, 0, 2)]), arguments);
}
var a_, o_, s_ = t((() => {
	uu(), og(), jg(), wd(), ep(), a_ = Symbol("implicit"), o_ = [0, 1];
})), c_ = t((() => {
	X(), xn(), ln(), Ui();
})), l_, u_, d_, f_, p_ = t((() => {
	ce(), xn(), ln(), Ui(), l_ = [
		"forEach",
		"isDisjointFrom",
		"isSubsetOf",
		"isSupersetOf"
	], u_ = [
		"difference",
		"intersection",
		"symmetricDifference",
		"union"
	], d_ = !1, f_ = class e extends Set {
		#e = /* @__PURE__ */ new Map();
		#t = /* @__PURE__ */ P(0);
		#n = /* @__PURE__ */ P(0);
		#r = Vi || -1;
		constructor(e) {
			if (super(), e) {
				for (var t of e) super.add(t);
				this.#n.v = super.size;
			}
			d_ || this.#a();
		}
		#i(e) {
			return Vi === this.#r ? /* @__PURE__ */ P(e) : un(e);
		}
		#a() {
			d_ = !0;
			var t = e.prototype, n = Set.prototype;
			for (let e of l_) t[e] = function(...t) {
				return I(this.#t), n[e].apply(this, t);
			};
			for (let r of u_) t[r] = function(...t) {
				I(this.#t);
				var i = n[r].apply(this, t);
				return new e(i);
			};
		}
		has(e) {
			var t = super.has(e), n = this.#e, r = n.get(e);
			if (r === void 0) {
				if (!t) return I(this.#t), !1;
				r = this.#i(!0), n.set(e, r);
			}
			return I(r), t;
		}
		add(e) {
			return fn(this.#t), super.has(e) || (super.add(e), pn(this.#n, super.size), vn(this.#t)), this;
		}
		delete(e) {
			var t = this.#e, n = t.get(e);
			fn(this.#t);
			var r = super.delete(e);
			return n !== void 0 && (t.delete(e), pn(n, !1)), r && (pn(this.#n, super.size), vn(this.#t)), r;
		}
		clear() {
			if (fn(this.#t), super.size !== 0) {
				super.clear();
				var e = this.#e;
				for (var t of e.values()) pn(t, !1);
				e.clear(), pn(this.#n, 0), vn(this.#t);
			}
		}
		keys() {
			return this.values();
		}
		values() {
			return I(this.#t), super.values();
		}
		entries() {
			return I(this.#t), super.entries();
		}
		[Symbol.iterator]() {
			return this.keys();
		}
		get size() {
			return I(this.#n);
		}
	};
})), m_ = t((() => {
	xn(), ln(), Ui();
})), h_ = t((() => {
	xn(), ln(), Ui(), g_();
})), g_ = t((() => {
	xn(), ln(), Ui(), h_();
})), __ = t((() => {
	vo();
})), v_, y_ = t((() => {
	jo(), v_ = class {
		#e;
		#t;
		constructor(e, t) {
			this.#e = e, this.#t = Ao(t);
		}
		get current() {
			return this.#t(), this.#e();
		}
	};
})), b_, x_, S_, C_ = t((() => {
	__(), y_(), b_ = /\(.+\)/, x_ = /* @__PURE__ */ new Set([
		"all",
		"print",
		"screen",
		"and",
		"or",
		"not",
		"only"
	]), S_ = class extends v_ {
		constructor(e, t) {
			let n = b_.test(e) || e.split(/[\s,]+/).some((e) => x_.has(e.trim())) ? e : `(${e})`, r = window.matchMedia(n);
			super(() => r.matches, (e) => io(r, "change", e));
		}
	};
})), w_ = t((() => {
	c_(), p_(), m_(), g_(), h_(), C_(), jo();
}));
// node_modules/svelte/src/motion/utils.js
function T_(e) {
	return Object.prototype.toString.call(e) === "[object Date]";
}
// node_modules/svelte/src/motion/spring.js
function E_(e, t, n, r) {
	if (typeof n == "number" || T_(n)) {
		let i = r - n, a = (n - t) / (e.dt || 1 / 60), o = (a + (e.opts.stiffness * i - e.opts.damping * a) * e.inv_mass) * e.dt;
		return Math.abs(o) < e.opts.precision && Math.abs(i) < e.opts.precision ? r : (e.settled = !1, T_(n) ? new Date(n.getTime() + o) : n + o);
	}
	if (Array.isArray(n)) return n.map((i, a) => E_(e, t[a], n[a], r[a]));
	if (typeof n == "object") {
		let i = {};
		for (let a in n) i[a] = E_(e, t[a], n[a], r[a]);
		return i;
	}
	throw Error(`Cannot spring ${typeof n} values`);
}
function D_(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
var O_, k_ = t((() => {
	ll(), Zs(), Js(), xn(), jr(), ln(), Ui(), Ue(), ce(), O_ = class e {
		#e = /* @__PURE__ */ P(.15);
		#t = /* @__PURE__ */ P(.8);
		#n = /* @__PURE__ */ P(.01);
		#r;
		#i;
		#a = void 0;
		#o = 0;
		#s = 1;
		#c = 0;
		#l = null;
		#u = null;
		constructor(e, t = {}) {
			this.#r = /* @__PURE__ */ P(e), this.#i = /* @__PURE__ */ P(e), typeof t.stiffness == "number" && (this.#e.v = D_(t.stiffness, 0, 1)), typeof t.damping == "number" && (this.#t.v = D_(t.damping, 0, 1)), typeof t.precision == "number" && (this.#n.v = t.precision);
		}
		static of(t, n) {
			let r = new e(t(), n);
			return hr(() => {
				r.set(t());
			}), r;
		}
		#d(e) {
			if (F(this.#i, e), this.#r.v ??= e, this.#a ??= this.#r.v, !this.#l) {
				this.#o = qs.now();
				var t = 1e3 / (this.#c * 60);
				this.#l ??= Xs((e) => {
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
					var i = E_(r, this.#a, this.#r.v, this.#i.v);
					return this.#a = this.#r.v, this.#o = e, F(this.#r, i), r.settled && (this.#l = null), !r.settled;
				});
			}
			return this.#l.promise;
		}
		set(e, t) {
			if (this.#u?.reject(/* @__PURE__ */ Error("Aborted")), t?.instant || this.#r.v === void 0) return this.#l?.abort(), this.#l = null, F(this.#r, F(this.#i, e)), this.#a = e, Promise.resolve();
			t?.preserveMomentum && (this.#s = 0, this.#c = t.preserveMomentum);
			var n = this.#u = De();
			return n.promise.catch(He), this.#d(e).then(() => {
				n === this.#u && n.resolve(void 0);
			}), n.promise;
		}
		get current() {
			return I(this.#r);
		}
		get damping() {
			return I(this.#t);
		}
		set damping(e) {
			F(this.#t, D_(e, 0, 1));
		}
		get precision() {
			return I(this.#n);
		}
		set precision(e) {
			F(this.#n, e);
		}
		get stiffness() {
			return I(this.#e);
		}
		set stiffness(e) {
			F(this.#e, D_(e, 0, 1));
		}
		get target() {
			return I(this.#i);
		}
		set target(e) {
			this.set(e);
		}
	};
}));
// node_modules/svelte/src/easing/index.js
function A_(e) {
	return e;
}
function j_(e) {
	return e < .5 ? 4 * e * e * e : .5 * (2 * e - 2) ** 3 + 1;
}
function M_(e) {
	return e * e * e;
}
// node_modules/svelte/src/motion/tweened.js
function N_(e, t) {
	if (e === t || e !== e) return () => e;
	let n = typeof e;
	if (n !== typeof t || Array.isArray(e) !== Array.isArray(t)) throw Error("Cannot interpolate values of different type");
	if (Array.isArray(e)) {
		let n = t.map((t, n) => N_(e[n], t));
		return (e) => n.map((t) => t(e));
	}
	if (n === "object") {
		if (!e || !t) throw Error("Object cannot be null");
		if (T_(e) && T_(t)) {
			let n = e.getTime(), r = t.getTime() - n;
			return (e) => new Date(n + e * r);
		}
		let n = Object.keys(t), r = {};
		return n.forEach((n) => {
			r[n] = N_(e[n], t[n]);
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
var P_, F_ = t((() => {
	ll(), Js(), Zs(), xn(), ln(), X(), ce(), P_ = class e {
		#e;
		#t;
		#n;
		#r = null;
		constructor(e, t = {}) {
			this.#e = /* @__PURE__ */ P(e), this.#t = /* @__PURE__ */ P(e), this.#n = t;
		}
		static of(t, n) {
			let r = new e(t(), n);
			return hr(() => {
				r.set(t());
			}), r;
		}
		set(e, t) {
			F(this.#t, e);
			let { delay: n = 0, duration: r = 400, easing: i = A_, interpolate: a = N_ } = {
				...this.#n,
				...t
			};
			if (r === 0) return this.#r?.abort(), F(this.#e, e), Promise.resolve();
			let o = qs.now() + n, s, c = !1, l = this.#r;
			return this.#r = Xs((t) => {
				if (t < o) return !0;
				if (!c) {
					c = !0;
					let t = this.#e.v;
					s = a(t, e), typeof r == "function" && (r = r(t, e)), l?.abort(), l = null;
				}
				let n = t - o;
				return n > r ? (F(this.#e, e), !1) : (F(this.#e, s(i(n / r))), !0);
			}), this.#r.promise;
		}
		get current() {
			return I(this.#e);
		}
		get target() {
			return I(this.#t);
		}
		set target(e) {
			this.set(e);
		}
	};
})), I_ = t((() => {
	w_(), k_(), F_();
}));
// node_modules/layerchart/dist/utils/motion.svelte.js
function L_(e, t, n) {
	if (!n.controlled) {
		if (typeof window > "u") try {
			let n = t();
			n != null && e.set(n, { instant: !0 });
		} catch {}
		else cr(() => {
			let r = t();
			r != null && Ei(() => {
				n.instant?.() ? e.set(r, e.type === "tween" ? { duration: 0 } : { instant: !0 }) : e.set(r, { instant: e.target == null });
			});
		});
	}
}
function R_(e, t, n, r = {}) {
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
	let i = W_(n), a = i.type === "spring" ? new G_(e, i.options) : i.type === "tween" ? new K_(e, i.options) : new q_(e);
	return L_(a, t, r), a;
}
function z_(e, t) {
	return R_(e, () => e, t, { controlled: !0 });
}
function B_() {
	let e = 0, t = /* @__PURE__ */ P(!1);
	function n(n) {
		if (e += 1, !n) {
			F(t, !1);
			return;
		}
		let r = e;
		F(t, !0), n.then(() => {
			r === e && F(t, !1);
		}).catch(() => {});
	}
	return {
		handle: n,
		get current() {
			return I(t);
		}
	};
}
function V_(e) {
	if (e === void 0) return null;
	let t = W_(e);
	if (t.type === "none") return null;
	let n = /* @__PURE__ */ new Map();
	function r(e) {
		return t.type === "spring" ? new G_(e, t.options) : new K_(e, t.options);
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
function H_(e, t) {
	let n = U_(e);
	if (!n) return null;
	let r = /* @__PURE__ */ new Map();
	return {
		update(e, i, a, o = !1) {
			let s = r.get(e);
			s || (s = new K_(a?.() ?? i, {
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
function U_(e) {
	let t = W_(e);
	if (t.type === "tween") return t;
}
function W_(e, t) {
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
		if (n !== void 0) return W_(n);
	}
	return {
		type: "none",
		options: {}
	};
}
var G_, K_, q_, J_ = t((() => {
	X(), $o(), I_(), G_ = class extends O_ {
		type = "spring";
		constructor(e, t) {
			super(e, t);
		}
	}, K_ = class extends P_ {
		type = "tween";
		constructor(e, t) {
			super(e, t);
		}
	}, q_ = class {
		type = "none";
		#e = /* @__PURE__ */ P(null);
		#t = /* @__PURE__ */ P(null);
		constructor(e, t = {}) {
			F(this.#e, e, !0), F(this.#t, e, !0);
		}
		set(e, t = {}) {
			return F(this.#e, e, !0), F(this.#t, e, !0), Promise.resolve();
		}
		get current() {
			return I(this.#e);
		}
		get target() {
			return I(this.#t);
		}
		set target(e) {
			this.set(e);
		}
	};
}));
// node_modules/layerchart/dist/utils/common.js
function Y_(e) {
	return Array.isArray(e) ? (t) => e.map((e) => Y_(e)(t)) : typeof e == "function" ? e : typeof e == "string" || typeof e == "number" ? typeof e == "number" || !e.includes(".") && !e.includes("[") ? (t) => t?.[e] : (t) => fu(t, e) : (e) => e;
}
function X_(e) {
	return e == null ? [] : Array.isArray(e) ? e : "nodes" in e ? e.nodes : "descendants" in e ? e.descendants() : [];
}
function Z_(e = {}) {
	let { axis: t = !0, legend: n = !1, top: r, left: i, bottom: a, right: o } = e;
	if (t !== !1) return {
		top: r ?? (t === !0 || t === "y" ? 4 : 0),
		left: i ?? (t === !0 || t === "y" ? 20 : 0),
		bottom: (a ?? (t === !0 || t === "x" ? 20 : 0)) + (n ? 32 : 0),
		right: o ?? (t === !0 || t === "x" ? 4 : 0)
	};
}
function Q_(e, t) {
	return e?.valueOf() === t?.valueOf();
}
function $_(e, t, n, r) {
	if (e.includes(t)) return t;
	let i = n(t);
	return e.find((e) => Q_(n(e), i) && (!r || r(e)));
}
function e1(e) {
	if (typeof e == "object") return e;
	if (e !== void 0) return null;
}
function t1(e, ...t) {
	return typeof e == "function" ? e(...t) : e;
}
var n1 = t((() => {
	hm();
}));
// node_modules/layerchart/dist/utils/scales.svelte.js
function r1(e) {
	return typeof e == "function" && typeof e.range == "function";
}
function i1(e) {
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
	return r1(e) ? e.range() : (console.error("[LayerChart] Your scale doesn't have a `.range` method?"), []);
}
function u1(e) {
	let t = e.domain(), n = e.step(), r = e.range()[0], i = e.paddingOuter?.() ?? e.padding();
	return function(e) {
		let a = Math.floor((e - r) / n - i);
		return t[Math.max(0, Math.min(a, t.length - 1))];
	};
}
function d1(e, t) {
	return i1(e) ? u1(e)(t) : e.invert?.(t);
}
function f1(e, t, n, r) {
	let i = e.copy();
	return t && i.domain(t), n != null && (typeof n == "function" ? i.range(n(r)) : i.range(n)), i;
}
function p1(e, t, n) {
	let r = null;
	if (e && e.length > 0 && e.some((e) => e != null)) r = e.filter((e) => e != null);
	else if (t && t.length > 0 && n) {
		let e = Y_(n)(t[0]);
		r = Array.isArray(e) ? e : [e];
	}
	if (r) {
		if (r.some((e) => e instanceof Date)) return i_();
		if (r.some((e) => typeof e == "number")) return qg();
		if (r.some((e) => typeof e == "string")) return Pg();
	}
	return qg();
}
function m1(e) {
	return e === 0 || e;
}
function h1(e) {
	return m1(e) ? Array.isArray(e) ? (t) => e.map((e) => typeof e == "function" ? e(t) : t[e]) : typeof e == "function" ? e : (t) => t[e] : null;
}
var g1 = t((() => {
	X(), hm(), s_(), I_(), n1();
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
	$o(), [C1, w1, T1] = ht(), E1 = {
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
	$o(), [A1, j1, M1] = ht();
}));
// node_modules/layerchart/dist/contexts/layer.js
function P1() {
	return I1();
}
function F1(e) {
	return L1(e);
}
var I1, L1, R1 = t((() => {
	$o(), [I1, L1] = ht();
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
	if (typeof e == "string") i = fu(t, e);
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
		if (typeof e == "string") return fu(t, e);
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
	if (!(typeof e != "string" || W1(e))) return t != null && fu(t, e) !== void 0 ? e : void 0;
}
function K1(e, t) {
	let n = G1(e, t);
	if (n == null) return;
	let r = fu(t, n);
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
			let r = fu(t, e);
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
	hm();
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
		if (n != null) return X_(n);
		let i = t?.();
		return r == null ? X_(i?.data ?? e.data) : i ? r.filter((e) => i.has(e)) : r;
	};
}
var a0, o0, s0, c0 = t((() => {
	$o(), n1(), D1(), [a0, o0, s0] = ht();
}));
// node_modules/layerchart/dist/contexts/isometric.js
function l0() {
	return p0() ? d0() : () => null;
}
function u0(e) {
	return f0(e);
}
var d0, f0, p0, m0 = t((() => {
	$o(), [d0, f0, p0] = ht();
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
		let n = Ei(e), r = t !== void 0 && (n?.x !== t?.x || n?.y !== t?.y);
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
	$o(), O0 = Math.acos(Math.tan(Math.PI / 6)) * 180 / Math.PI;
})), A0, j0, M0 = t((() => {
	X(), $o(), X1(), J_(), t0(), D1(), c0(), N1(), m0(), k0(), A0 = (e, t) => t, j0 = class {
		#e = () => ({});
		#t = /* @__PURE__ */ N(() => this.#e());
		chartCtx = x1();
		markData = i0();
		geo = O1();
		#n = l0();
		#r = /* @__PURE__ */ N(() => B1(I(this.#t).x, I(this.#t).y));
		get dataMode() {
			return I(this.#r);
		}
		set dataMode(e) {
			F(this.#r, e);
		}
		#i = /* @__PURE__ */ N(() => this.dataMode ? this.markData(I(this.#t).data) : []);
		#a = /* @__PURE__ */ N(() => E0(this.chartCtx, this.#n, I(this.#t).z, this.dataMode, !1));
		#o = /* @__PURE__ */ N(() => {
			if (!this.dataMode) return [];
			let e = I(this.#t), t = e.key ?? A0, n = I(this.#i).map((e, n) => {
				let r = t(e, n), i = this.#s(e), a = this.#m?.get(r);
				return {
					d: e,
					key: r,
					x: a?.x ?? i.x,
					y: a?.y ?? i.y
				};
			}), r = this.#n(), i = I(this.#a);
			return !r || !i ? n : D0(n, ["x", "y"], r, i, (t) => this.chartCtx.heightOf(t.d, e.z)[1]);
		});
		get resolvedItems() {
			return I(this.#o);
		}
		set resolvedItems(e) {
			F(this.#o, e);
		}
		#s(e) {
			let t = I(this.#t);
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
		#c = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
			return typeof e.x == "number" ? e.x : e.x == null && (e.center === "x" || e.center === !0) ? this.chartCtx.width / 2 : 0;
		});
		get trueX() {
			return I(this.#c);
		}
		set trueX(e) {
			F(this.#c, e);
		}
		#l = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
			return typeof e.y == "number" ? e.y : e.y == null && (e.center === "y" || e.center === !0) ? this.chartCtx.height / 2 : 0;
		});
		get trueY() {
			return I(this.#l);
		}
		set trueY(e) {
			F(this.#l, e);
		}
		#u = /* @__PURE__ */ N(() => {
			let e = I(this.#t).seriesKey;
			if (e != null) return this.chartCtx.series.series.find((t) => t.key === e);
		});
		get series() {
			return I(this.#u);
		}
		set series(e) {
			F(this.#u, e);
		}
		#d = /* @__PURE__ */ N(() => this.series != null && !this.chartCtx.series.isVisible(this.series.key));
		get hidden() {
			return I(this.#d);
		}
		set hidden(e) {
			F(this.#d, e);
		}
		#f = /* @__PURE__ */ N(() => this.series?.key == null || this.chartCtx.series.visibleSeries.length <= 1 || this.chartCtx.series.isHighlighted(this.series.key, !0) ? 1 : .1);
		get seriesOpacity() {
			return I(this.#f);
		}
		set seriesOpacity(e) {
			F(this.#f, e);
		}
		#p = /* @__PURE__ */ N(() => {
			let e = I(this.#t).opacity;
			return this.seriesOpacity === 1 ? e : (e ?? 1) * this.seriesOpacity;
		});
		get opacity() {
			return I(this.#p);
		}
		set opacity(e) {
			F(this.#p, e);
		}
		#m = null;
		#h;
		#g;
		#_(e, t) {
			let n = I(this.#t).z;
			return !I(this.#a) || typeof n != "number" ? e : (e ?? 0) + I(this.#a)[t] * n;
		}
		get motionX() {
			return this.#_(this.#h.current, "x");
		}
		get motionY() {
			return this.#_(this.#g.current, "y");
		}
		#v = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
			if (e.center || e.x != null || e.y != null || I(this.#a)) return `translate(${this.motionX}px, ${this.motionY}px)`;
		});
		get transform() {
			return I(this.#v);
		}
		set transform(e) {
			F(this.#v, e);
		}
		#y = /* @__PURE__ */ N(() => U_(I(this.#t).motion)?.options ? Q1 : () => ({}));
		get defaultTransitionIn() {
			return I(this.#y);
		}
		set defaultTransitionIn(e) {
			F(this.#y, e);
		}
		defaultTransitionInParams = { easing: M_ };
		constructor(e) {
			this.#e = e;
			let t = e(), n = t.initialX ?? (typeof t.x == "number" ? t.x : void 0), r = t.initialY ?? (typeof t.y == "number" ? t.y : void 0);
			if (this.#h = R_(n, () => this.trueX, t.motion), this.#g = R_(r, () => this.trueY, t.motion), this.#m = V_(t.motion), this.#m) {
				let e = this.#m;
				cr(() => {
					if (!this.dataMode) return;
					let t = I(this.#t).key ?? A0, n = /* @__PURE__ */ new Set();
					for (let r = 0; r < I(this.#i).length; r++) {
						let i = I(this.#i)[r], a = t(i, r);
						n.add(a);
						let o = this.#s(i);
						Ei(() => e.update(a, o));
					}
					Ei(() => e.cleanup(n));
				});
			}
		}
	};
}));
// node_modules/layerchart/dist/components/Group/Group.svg.svelte
function N0(e, t) {
	A(t, !0);
	let n = Y(t, "preventTouchMove", 3, !1), r = Y(t, "ref", 15), i = /* @__PURE__ */ q(t, P0), a = new j0(() => ({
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
	})), o = /* @__PURE__ */ P(void 0);
	ur(() => {
		r(I(o));
	});
	let s = /* @__PURE__ */ N(() => t.transitionIn ?? a.defaultTransitionIn), c = /* @__PURE__ */ N(() => t.transitionInParams ?? a.defaultTransitionInParams), l = (e) => {
		n() && e.preventDefault(), t.ontouchmove?.(e);
	};
	var u = V(), d = L(u), f = (e) => {}, p = (e) => {
		var n = V();
		Ps(L(n), 17, () => a.resolvedItems, (e) => e.key, (e, n) => {
			var r = F0();
			kc(r, () => ({
				class: ["lc-group-g", t.class],
				...i,
				opacity: a.opacity,
				ontouchmove: l,
				[Nc]: { transform: `translate(${I(n).x ?? ""}px, ${I(n).y ?? ""}px)` }
			})), U(ta(r), () => t.children ?? He), _e(r), H(e, r);
		}), H(e, n);
	}, m = (e) => {
		var n = F0();
		kc(n, () => ({
			class: ["lc-group-g", t.class],
			...i,
			opacity: a.opacity,
			ontouchmove: l,
			[Nc]: { transform: a.transform }
		})), U(ta(n), () => t.children ?? He), _e(n), tl(n, (e) => F(o, e), () => I(o)), tc(1, n, () => I(s), () => I(c)), H(e, n);
	};
	W(d, (e) => {
		a.hidden ? e(f) : a.dataMode ? e(p, 1) : e(m, -1);
	}), H(e, u), j();
}
var P0, F0, I0 = t((() => {
	z(), B(), X(), M0(), P0 = /* @__PURE__ */ new Set([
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
	]), F0 = /* @__PURE__ */ Eo("<g><!></g>");
}));
// node_modules/layerchart/dist/components/Group/Group.canvas.svelte
function L0(e, t) {
	A(t, !0);
	let n = /* @__PURE__ */ q(t, R0), r = new j0(() => ({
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
	var i = V(), a = L(i), o = (e) => {
		var n = V();
		U(L(n), () => t.children ?? He), H(e, n);
	};
	W(a, (e) => {
		r.hidden || e(o);
	}), H(e, i), j();
}
var R0, z0 = t((() => {
	z(), B(), X(), M0(), R0 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"children"
	]);
}));
// node_modules/layerchart/dist/components/Group/Group.html.svelte
function B0(e, t) {
	A(t, !0);
	let n = Y(t, "preventTouchMove", 3, !1), r = Y(t, "ref", 15), i = /* @__PURE__ */ q(t, V0), a = new j0(() => ({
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
	})), o = /* @__PURE__ */ P(void 0);
	ur(() => {
		r(I(o));
	});
	let s = /* @__PURE__ */ N(() => t.transitionIn ?? a.defaultTransitionIn), c = /* @__PURE__ */ N(() => t.transitionInParams ?? a.defaultTransitionInParams), l = (e) => {
		n() && e.preventDefault(), t.ontouchmove?.(e);
	};
	var u = V(), d = L(u), f = (e) => {}, p = (e) => {
		var n = V();
		Ps(L(n), 17, () => a.resolvedItems, (e) => e.key, (e, n) => {
			var r = H0();
			kc(r, () => ({
				...i,
				class: ["lc-group-div", t.class],
				ontouchmove: l,
				[Nc]: {
					transform: `translate(${I(n).x ?? ""}px, ${I(n).y ?? ""}px)`,
					opacity: a.opacity
				}
			}), void 0, void 0, void 0, "svelte-ytw4hl"), U(ta(r), () => t.children ?? He), _e(r), H(e, r);
		}), H(e, n);
	}, m = (e) => {
		var n = H0();
		kc(n, () => ({
			...i,
			class: ["lc-group-div", t.class],
			ontouchmove: l,
			[Nc]: {
				transform: a.transform,
				opacity: a.opacity
			}
		}), void 0, void 0, void 0, "svelte-ytw4hl"), U(ta(n), () => t.children ?? He), _e(n), tl(n, (e) => F(o, e), () => I(o)), tc(1, n, () => I(s), () => I(c)), H(e, n);
	};
	W(d, (e) => {
		a.hidden ? e(f) : a.dataMode ? e(p, 1) : e(m, -1);
	}), H(e, u), j();
}
var V0, H0, U0 = t((() => {
	z(), B(), X(), M0(), V0 = /* @__PURE__ */ new Set([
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
	]), H0 = /* @__PURE__ */ wo("<div><!></div>");
}));
// node_modules/layerchart/dist/components/Group/Group.svelte
function W0(e, t) {
	A(t, !0);
	let n = P1(), r = Y(t, "ref", 15), i = /* @__PURE__ */ q(t, G0);
	var a = V(), o = L(a), s = (e) => {
		N0(e, J(() => i, {
			get ref() {
				return r();
			},
			set ref(e) {
				r(e);
			}
		}));
	}, c = (e) => {
		L0(e, J(() => i));
	}, l = (e) => {
		B0(e, J(() => i, {
			get ref() {
				return r();
			},
			set ref(e) {
				r(e);
			}
		}));
	};
	W(o, (e) => {
		n === "svg" ? e(s) : n === "canvas" ? e(c, 1) : n === "html" && e(l, 2);
	}), H(e, a), j();
}
var G0, K0 = t((() => {
	z(), B(), X(), R1(), I0(), z0(), U0(), G0 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref"
	]);
}));
z(), B(), X(), K0(), c0();
function q0(e, t) {
	A(t, !0), r0(() => t.facet), W0(e, {
		get x() {
			return t.facet.x;
		},
		get y() {
			return t.facet.y;
		},
		children: (e, n) => {
			var r = V();
			U(L(r), () => t.children ?? He, () => ({ facet: t.facet })), H(e, r);
		},
		$$slots: { default: !0 }
	}), j();
}
z(), B(), X(), D1();
function J0(e, t) {
	A(t, !0);
	let n = x1();
	var r = V(), i = L(r), a = (e) => {
		var r = V();
		Ps(L(r), 17, () => n.facet.panels, (e) => e.key, (e, n) => {
			q0(e, {
				get facet() {
					return I(n);
				},
				get children() {
					return t.children;
				}
			});
		}), H(e, r);
	}, o = (e) => {
		var r = V();
		U(L(r), () => t.children ?? He, () => ({ facet: n.facet.panels[0] })), H(e, r);
	};
	W(i, (e) => {
		n.facet.enabled ? e(a) : e(o, -1);
	}), H(e, r), j();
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
z(), B(), X(), D1(), R1(), m0(), tv(), k0();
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
]), rv = /* @__PURE__ */ Eo("<title class=\"lc-layout-svg-title\"> </title>"), iv = /* @__PURE__ */ Eo("<svg><!><defs><!></defs><g class=\"lc-layout-svg-g\"><g class=\"lc-layout-svg-g-transform\"><!></g></g></svg>");
function av(e, t) {
	A(t, !0);
	let n = Y(t, "ref", 15), r = Y(t, "innerRef", 15), i = Y(t, "zIndex", 3, 0), a = Y(t, "ignoreTransform", 3, !1), o = Y(t, "center", 3, !1), s = /* @__PURE__ */ q(t, nv), c = /* @__PURE__ */ P(void 0), l = /* @__PURE__ */ P(void 0);
	ur(() => {
		n(I(c));
	}), ur(() => {
		r(I(l));
	});
	let u = x1(), d = /* @__PURE__ */ N(() => u.layerMatrix({
		ignoreTransform: a(),
		center: o()
	}));
	F1("svg"), u0(() => a() ? null : u.isometricMatrix), cr(() => {
		!a() && !Z0(u.view) && Q0("svg", u.view);
	});
	let f = /* @__PURE__ */ N(() => t.clip ?? (u.props.transform?.mode ?? "none") !== "none");
	var p = iv();
	kc(p, () => ({
		viewBox: t.viewBox,
		width: u.containerWidth,
		height: u.containerHeight,
		class: ["lc-layout-svg", t.class],
		role: "figure",
		...s,
		[Mc]: {
			disablePointerEvents: t.pointerEvents === !1,
			clip: I(f)
		},
		[Nc]: { "z-index": i() }
	}), void 0, void 0, void 0, "svelte-6boec");
	var m = ta(p), h = (e) => {
		var n = V();
		U(L(n), () => t.title), H(e, n);
	}, g = (e) => {
		var n = rv(), r = na(n, !0);
		gr(() => Io(r, t.title)), H(e, n);
	};
	W(m, (e) => {
		typeof t.title == "function" ? e(h) : t.title && e(g, 1);
	});
	var _ = R(m);
	U(ta(_), () => t.defs ?? He), _e(_);
	var v = R(_), y = ta(v);
	J0(ta(y), {
		children: (e, n) => {
			let r = () => (n?.()).facet;
			var i = V();
			U(L(i), () => t.children ?? He, () => ({
				ref: I(c),
				facet: r()
			})), H(e, i);
		},
		$$slots: { default: !0 }
	}), _e(y), _e(v), tl(v, (e) => F(l, e), () => I(l)), _e(p), tl(p, (e) => F(c, e), () => I(c)), gr((e) => {
		Dc(v, "transform", `translate(${u.padding.left ?? ""}, ${u.padding.top ?? ""})`), Dc(y, "transform", e);
	}, [() => I(d) ? C0(I(d)) : void 0]), H(e, p), j();
}
// node_modules/layerchart/dist/utils/attributes.js
function ov(e) {
	return typeof e == "object" && !!e && typeof e != "function";
}
function sv(e, t, ...n) {
	return ov(e) ? {
		...e,
		class: G(t, ...n, e.class)
	} : { class: G(t, ...n) };
}
var cv = t((() => {
	ys();
}));
z(), B(), X(), D1(), cv();
var lv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"RectClipPath",
	"full",
	"disabled"
]);
function uv(e, t) {
	A(t, !0);
	let n = Y(t, "full", 3, !1), r = Y(t, "disabled", 3, !1), i = /* @__PURE__ */ q(t, lv), a = x1();
	var o = V(), s = L(o);
	{
		let e = /* @__PURE__ */ N(() => n() && a.padding.left ? -a.padding.left : 0), o = /* @__PURE__ */ N(() => n() && a.padding.top ? -a.padding.top : 0), c = /* @__PURE__ */ N(() => a.height + (n() ? (a.padding?.top ?? 0) + (a.padding?.bottom ?? 0) : 0)), l = /* @__PURE__ */ N(() => a.width + (n() ? (a.padding?.left ?? 0) + (a.padding?.right ?? 0) : 0)), u = /* @__PURE__ */ N(() => sv(i, "lc-chart-clip-path"));
		K(s, () => t.RectClipPath, (t, n) => {
			n(t, J({
				get x() {
					return I(e);
				},
				get y() {
					return I(o);
				},
				get disabled() {
					return r();
				},
				get height() {
					return I(c);
				},
				get width() {
					return I(l);
				}
			}, () => I(u)));
		});
	}
	H(e, o), j();
}
// node_modules/layerchart/dist/utils/createId.js
function dv(e, t) {
	return `${e}-${t}`;
}
z(), B(), X(), J_();
function fv(e, t) {
	let n = Oo();
	A(t, !0);
	let r = Y(t, "id", 19, () => dv("clipPath-", n)), i = Y(t, "x", 3, 0), a = Y(t, "y", 3, 0), o = Y(t, "disabled", 3, !1), s = Y(t, "invert", 3, !1), c = R_(t.initialX ?? i(), () => i(), t.motion && W_(t.motion, "x")), l = R_(t.initialY ?? a(), () => a(), t.motion && W_(t.motion, "y")), u = R_(t.initialWidth ?? t.width, () => t.width, t.motion && W_(t.motion, "width")), d = R_(t.initialHeight ?? t.height, () => t.height, t.motion && W_(t.motion, "height")), f = /* @__PURE__ */ N(() => `M${c.current},${l.current} h${u.current} v${d.current} h${-u.current} Z`);
	var p = V(), m = L(p);
	{
		let e = (e, n) => {
			let i = () => (n?.()).url;
			var a = V();
			U(L(a), () => t.children ?? He, () => ({
				id: r(),
				url: i()
			})), H(e, a);
		};
		K(m, () => t.ClipPath, (t, n) => {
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
					return I(f);
				},
				children: e,
				$$slots: { default: !0 }
			});
		});
	}
	H(e, p), j();
}
// node_modules/layerchart/dist/components/ClipPath/ClipPath.shared.svelte.js
var pv, mv = t((() => {
	X(), D1(), pv = class {
		#e = () => ({});
		chartCtx = x1();
		#t = /* @__PURE__ */ N(() => `M0,0 H${this.chartCtx.width} V${this.chartCtx.height} H0 Z`);
		get outerRect() {
			return I(this.#t);
		}
		set outerRect(e) {
			F(this.#t, e);
		}
		#n = /* @__PURE__ */ N(() => {
			let e = this.#e();
			return e.invert && e.path ? `${this.outerRect} ${e.path}` : e.path;
		});
		get effectivePath() {
			return I(this.#n);
		}
		set effectivePath(e) {
			F(this.#n, e);
		}
		constructor(e) {
			this.#e = e;
		}
	};
}));
// node_modules/layerchart/dist/components/ClipPath/ClipPath.svg.svelte
function hv(e, t) {
	let n = Oo();
	A(t, !0);
	let r = Y(t, "id", 19, () => dv("clipPath-", n)), i = Y(t, "disabled", 3, !1), a = /* @__PURE__ */ q(t, gv), o = new pv(() => ({
		id: r(),
		useId: t.useId,
		disabled: i(),
		children: t.children,
		clip: t.clip,
		...a
	})), s = /* @__PURE__ */ N(() => `url(#${r()})`);
	var c = bv(), l = L(c), u = ta(l);
	kc(u, () => ({
		id: r(),
		...a
	}));
	var d = ta(u), f = (e) => {
		var n = V();
		U(L(n), () => t.clip, () => ({ id: r() })), H(e, n);
	}, p = (e) => {
		var n = _v();
		gr(() => {
			Dc(n, "d", o.effectivePath), Dc(n, "clip-rule", t.invert ? "evenodd" : void 0);
		}), H(e, n);
	};
	W(d, (e) => {
		t.clip ? e(f) : o.effectivePath && e(p, 1);
	});
	var m = R(d), h = (e) => {
		var n = vv();
		gr(() => Dc(n, "href", `#${t.useId ?? ""}`)), H(e, n);
	};
	W(m, (e) => {
		t.useId && e(h);
	}), _e(u), _e(l);
	var g = R(l), _ = (e) => {
		var n = V(), a = L(n), o = (e) => {
			var n = V();
			U(L(n), () => t.children, () => ({
				id: r(),
				url: I(s),
				useId: t.useId
			})), H(e, n);
		}, c = (e) => {
			var n = yv();
			let i;
			U(ta(n), () => t.children, () => ({
				id: r(),
				url: I(s),
				useId: t.useId
			})), _e(n), gr(() => i = gc(n, "", i, { "clip-path": I(s) })), H(e, n);
		};
		W(a, (e) => {
			i() ? e(o) : e(c, -1);
		}), H(e, n);
	};
	W(g, (e) => {
		t.children && e(_);
	}), H(e, c), j();
}
var gv, _v, vv, yv, bv, xv = t((() => {
	z(), B(), X(), mv(), gv = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"id",
		"useId",
		"disabled",
		"children",
		"clip"
	]), _v = /* @__PURE__ */ Eo("<path></path>"), vv = /* @__PURE__ */ Eo("<use></use>"), yv = /* @__PURE__ */ Eo("<g class=\"lc-clip-path-g\"><!></g>"), bv = /* @__PURE__ */ Eo("<defs><clipPath><!><!></clipPath></defs><!>", 1);
}));
z(), B(), X(), xv();
var Sv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Cv(e, t) {
	let n = /* @__PURE__ */ q(t, Sv);
	fv(e, J({ get ClipPath() {
		return hv;
	} }, () => n));
}
z(), B(), X();
var wv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Tv(e, t) {
	let n = /* @__PURE__ */ q(t, wv);
	uv(e, J({ get RectClipPath() {
		return Cv;
	} }, () => n));
}
// node_modules/layerchart/dist/components/ClipPath/ClipPath.canvas.svelte
function Ev(e, t) {
	let n = Oo();
	A(t, !0);
	let r = Y(t, "id", 19, () => dv("clipPath-", n)), i = Y(t, "disabled", 3, !1), a = Y(t, "invert", 3, !1), o = /* @__PURE__ */ q(t, Dv), s = new pv(() => ({
		id: r(),
		useId: t.useId,
		disabled: i(),
		invert: a(),
		children: t.children,
		...o
	})), c = /* @__PURE__ */ N(() => `url(#${r()})`), l = /* @__PURE__ */ N(() => s.effectivePath ? new Path2D(s.effectivePath) : void 0);
	s.chartCtx.registerComponent({
		name: "ClipPath",
		kind: "group",
		canvasRender: {
			render: (e) => {
				!i() && I(l) && e.clip(I(l), a() ? "evenodd" : "nonzero");
			},
			deps: () => [
				i(),
				I(l),
				a()
			]
		}
	});
	var u = V(), d = L(u), f = (e) => {
		var n = V();
		U(L(n), () => t.children, () => ({
			id: r(),
			url: I(c),
			useId: t.useId
		})), H(e, n);
	};
	W(d, (e) => {
		t.children && e(f);
	}), H(e, u), j();
}
var Dv, Ov = t((() => {
	z(), B(), X(), mv(), Dv = /* @__PURE__ */ new Set([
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
z(), B(), X(), Ov();
var kv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Av(e, t) {
	let n = /* @__PURE__ */ q(t, kv);
	fv(e, J({ get ClipPath() {
		return Ev;
	} }, () => n));
}
z(), B(), X();
var jv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Mv(e, t) {
	let n = /* @__PURE__ */ q(t, jv);
	uv(e, J({ get RectClipPath() {
		return Av;
	} }, () => n));
}
z(), B(), X(), mv();
var Nv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"id",
	"useId",
	"disabled",
	"invert",
	"children"
]), Pv = /* @__PURE__ */ wo("<div class=\"lc-clip-path-div\"><!></div>");
function Fv(e, t) {
	let n = Oo();
	A(t, !0);
	let r = Y(t, "id", 19, () => dv("clipPath-", n)), i = Y(t, "disabled", 3, !1), a = Y(t, "invert", 3, !1), o = /* @__PURE__ */ q(t, Nv), s = new pv(() => ({
		id: r(),
		useId: t.useId,
		disabled: i(),
		invert: a(),
		children: t.children,
		...o
	})), c = /* @__PURE__ */ N(() => `url(#${r()})`);
	var l = V(), u = L(l), d = (e) => {
		var n = V(), o = L(n), l = (e) => {
			var n = V();
			U(L(n), () => t.children, () => ({
				id: r(),
				url: I(c),
				useId: t.useId
			})), H(e, n);
		}, u = (e) => {
			var n = Pv();
			let i;
			U(ta(n), () => t.children, () => ({
				id: r(),
				url: I(c),
				useId: t.useId
			})), _e(n), gr(() => i = gc(n, "", i, {
				position: "absolute",
				inset: "0",
				"clip-path": a() ? `path(evenodd, "${s.effectivePath}")` : `path("${s.effectivePath}")`
			})), H(e, n);
		};
		W(o, (e) => {
			i() || !s.effectivePath ? e(l) : e(u, -1);
		}), H(e, n);
	};
	W(u, (e) => {
		t.children && e(d);
	}), H(e, l), j();
}
z(), B(), X();
var Iv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Lv(e, t) {
	let n = /* @__PURE__ */ q(t, Iv);
	fv(e, J({ get ClipPath() {
		return Fv;
	} }, () => n));
}
z(), B(), X();
var Rv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function zv(e, t) {
	let n = /* @__PURE__ */ q(t, Rv);
	uv(e, J({ get RectClipPath() {
		return Lv;
	} }, () => n));
}
z(), B(), X(), R1();
var Bv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Vv(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, Bv);
	var i = V(), a = L(i), o = (e) => {
		Tv(e, J(() => r));
	}, s = (e) => {
		Mv(e, J(() => r));
	}, c = (e) => {
		zv(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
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
Ty(), uu();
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
		let i = new ou(), o = t[a];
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
X();
var Yy = class {
	#e = /* @__PURE__ */ P(0);
	get x() {
		return I(this.#e);
	}
	set x(e) {
		F(this.#e, e, !0);
	}
	#t = /* @__PURE__ */ P(0);
	get y() {
		return I(this.#t);
	}
	set y(e) {
		F(this.#t, e, !0);
	}
	#n = /* @__PURE__ */ P(null);
	get data() {
		return I(this.#n);
	}
	set data(e) {
		F(this.#n, e);
	}
	#r = /* @__PURE__ */ P(Wi([]));
	get series() {
		return I(this.#r);
	}
	set series(e) {
		F(this.#r, e, !0);
	}
	#i = /* @__PURE__ */ P(!1);
	get isHoveringTooltipArea() {
		return I(this.#i);
	}
	set isHoveringTooltipArea(e) {
		F(this.#i, e, !0);
	}
	#a = /* @__PURE__ */ P(!1);
	get isHoveringTooltipContent() {
		return I(this.#a);
	}
	set isHoveringTooltipContent(e) {
		F(this.#a, e, !0);
	}
	#o = /* @__PURE__ */ P(null);
	get source() {
		return I(this.#o);
	}
	set source(e) {
		F(this.#o, e, !0);
	}
	#s = /* @__PURE__ */ P(!1);
	get suppressed() {
		return I(this.#s);
	}
	set suppressed(e) {
		F(this.#s, e, !0);
	}
	#c = /* @__PURE__ */ P(null);
	get pointerType() {
		return I(this.#c);
	}
	set pointerType(e) {
		F(this.#c, e, !0);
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
	let i = Ol((e) => Zy(t, e)).left(e, n, 1);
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
		case "band": return i1(e.xScale) ? $y(e.flatData.filter((n) => e.x(n) === t.x).sort(um(e.y)), e.y, t.y, r) : i1(e.yScale) ? $y(e.flatData.filter((n) => e.y(n) === t.y).sort(um(e.x)), e.x, t.x, r) : void 0;
	}
}
function n2(e) {
	return i1(e) ? e.step() / 2 - e.padding() * e.step() / 2 : 0;
}
function r2(e) {
	return Array.isArray(e) ? (e[0] + e[e.length - 1]) / 2 : e;
}
function i2(e, t, n, r) {
	if (i1(e)) return r2(n) + n2(e);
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
	return t.data.find((e) => Q_(r(e), i));
}
var s2 = t((() => {
	uu(), hm(), n1(), g1(), k0();
}));
// node_modules/layerchart/dist/states/settings.svelte.js
X();
var c2 = new class {
	#e;
	get layer() {
		return I(this.#e);
	}
	set layer(e) {
		F(this.#e, e, !0);
	}
	#t;
	get debug() {
		return I(this.#t);
	}
	set debug(e) {
		F(this.#t, e, !0);
	}
	#n;
	get view() {
		return I(this.#n);
	}
	set view(e) {
		F(this.#n, e);
	}
	constructor(e = {}) {
		this.#e = /* @__PURE__ */ P(Wi(e.layer ?? "svg")), this.#t = /* @__PURE__ */ P(Wi(e.debug ?? !1)), this.#n = /* @__PURE__ */ P(e.view ?? null);
	}
}();
// node_modules/layerchart/dist/contexts/settings.js
$o();
var [l2, u2, d2] = ht();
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
	let s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T = e - i, E = n - i, D = t - a, O = r - a;
	b = T * O, f = r4 * T, p = f - (f - T), m = T - p, f = r4 * O, h = f - (f - O), g = O - h, x = m * g - (b - p * h - m * h - p * g), S = D * E, f = r4 * D, p = f - (f - D), m = D - p, f = r4 * E, h = f - (f - E), g = E - h, C = m * g - (S - p * h - m * h - p * g), _ = x - C, d = x - _, c4[0] = x - (_ + d) + (d - C), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, c4[1] = y - (_ + d) + (d - S), w = v + _, d = w - v, c4[2] = v - (w - d) + (_ - d), c4[3] = w;
	let k = R2(4, c4), ee = o4 * o;
	if (k >= ee || -k >= ee || (d = e - T, s = e - (T + d) + (d - i), d = n - E, l = n - (E + d) + (d - i), d = t - D, c = t - (D + d) + (d - a), d = r - O, u = r - (O + d) + (d - a), s === 0 && c === 0 && l === 0 && u === 0) || (ee = s4 * o + i4 * Math.abs(k), k += T * u + O * s - (D * l + E * c), k >= ee || -k >= ee)) return k;
	b = s * O, f = r4 * s, p = f - (f - s), m = s - p, f = r4 * O, h = f - (f - O), g = O - h, x = m * g - (b - p * h - m * h - p * g), S = c * E, f = r4 * c, p = f - (f - c), m = c - p, f = r4 * E, h = f - (f - E), g = E - h, C = m * g - (S - p * h - m * h - p * g), _ = x - C, d = x - _, f4[0] = x - (_ + d) + (d - C), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, f4[1] = y - (_ + d) + (d - S), w = v + _, d = w - v, f4[2] = v - (w - d) + (_ - d), f4[3] = w;
	let te = L2(4, c4, 4, f4, l4);
	b = T * u, f = r4 * T, p = f - (f - T), m = T - p, f = r4 * u, h = f - (f - u), g = u - h, x = m * g - (b - p * h - m * h - p * g), S = D * l, f = r4 * D, p = f - (f - D), m = D - p, f = r4 * l, h = f - (f - l), g = l - h, C = m * g - (S - p * h - m * h - p * g), _ = x - C, d = x - _, f4[0] = x - (_ + d) + (d - C), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, f4[1] = y - (_ + d) + (d - S), w = v + _, d = w - v, f4[2] = v - (w - d) + (_ - d), f4[3] = w;
	let ne = L2(te, l4, 4, f4, u4);
	b = s * u, f = r4 * s, p = f - (f - s), m = s - p, f = r4 * u, h = f - (f - u), g = u - h, x = m * g - (b - p * h - m * h - p * g), S = c * l, f = r4 * c, p = f - (f - c), m = c - p, f = r4 * l, h = f - (f - l), g = l - h, C = m * g - (S - p * h - m * h - p * g), _ = x - C, d = x - _, f4[0] = x - (_ + d) + (d - C), v = b + _, d = v - b, y = b - (v - d) + (_ - d), _ = y - S, d = y - _, f4[1] = y - (_ + d) + (d - S), w = v + _, d = w - v, f4[2] = v - (w - d) + (_ - d), f4[3] = w;
	let re = L2(ne, u4, 4, f4, d4);
	return d4[re - 1];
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
	return L6 = new iu(), A4(e, U6), L6 * 2;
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
	W6 = G6 = K6 = q6 = J6 = Y6 = X6 = Z6 = 0, Q6 = new iu(), $6 = new iu(), eb = new iu(), A4(e, ob);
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
	], o = 0, s = 0, c = new iu();
	i === 1 ? r = x6 + v6 : i === -1 && (r = -x6 - v6);
	for (var l = 0, u = e.length; l < u; ++l) if (f = (d = e[l]).length) for (var d, f, p = d[f - 1], m = m3(p), h = p[1] / 2 + S6, g = j6(h), _ = k6(h), v = 0; v < f; ++v, m = b, g = S, _ = C, p = y) {
		var y = d[v], b = m3(y), x = y[1] / 2 + S6, S = j6(x), C = k6(x), w = b - m, T = w >= 0 ? 1 : -1, E = T * w, D = E > b6, O = g * S;
		if (c.add(O6(O * T * j6(E), _ * C + O * k6(E))), o += D ? w + T * C6 : w, D ^ m >= n ^ b >= n) {
			var k = z4(L4(p), L4(y));
			H4(k);
			var ee = z4(a, k);
			H4(ee);
			var te = (D ^ w >= 0 ? -1 : 1) * T4(ee[2]);
			(r > te || r === te && (k[0] || k[1])) && (s += D ^ w >= 0 ? 1 : -1);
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
				f.point = p, f.lineStart = h, f.lineEnd = g, u = $l(u);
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
			var E = S - x, D = E6(E - b6) < v6, O = D || E < v6;
			if (!D && w < C && (T = C, C = w, w = T), O ? D ? C + w > 0 ^ b[1] < (E6(b[0] - x) < v6 ? C : w) : C <= b[1] && b[1] <= w : E > b6 ^ (x <= b[0] && b[0] <= S)) {
				var k = V4(h, (-g + y) / _);
				return B4(k, m), [b, I4(k)];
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
			lineStart: E,
			lineEnd: D,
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
			var e = C(), t = b && e, n = (u = $l(u)).length;
			(t || n) && (o.polygonStart(), t && (o.lineStart(), a(null, null, 1, o), o.lineEnd()), n && f3(u, s, e, a, o), o.polygonEnd()), c = o, u = d = f = null;
		}
		function E() {
			x.point = O, d && d.push(f = []), y = !0, v = !1, g = _ = NaN;
		}
		function D() {
			u && (O(p, m), h && v && l.rejoin(), u.push(l.result())), x.point = S, v && c.lineEnd();
		}
		function O(a, o) {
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
	return ub = new iu(), A4(e, mb), +ub;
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
			var b = o + f, x = s + p, S = c + m, C = N6(b * b + x * x + S * S), w = T4(S /= C), T = E6(E6(S) - 1) < v6 || E6(a - d) < v6 ? (a + d) / 2 : O6(x, b), E = e(T, w), D = E[0], O = E[1], k = D - r, ee = O - i, te = v * k - _ * ee;
			(te * te / y > t || E6((_ * k + v * ee) / y - .5) > .3 || o * f + s * p + c * m < r8) && (n(r, i, a, o, s, c, D, O, T, b /= C, x /= C, S, h, g), g.point(D, O), n(D, O, T, b, x, S, l, u, d, f, p, m, h, g));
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
	var t, n = 150, r = 480, i = 250, a = 0, o = 0, s = 0, c = 0, l = 0, u, d = 0, f = 1, p = 1, m = null, h = sb, g = null, _, v, y, b = _b, x = .5, S, C, w, T, E;
	function D(e) {
		return w(e[0] * T6, e[1] * T6);
	}
	function O(e) {
		return e = w.invert(e[0], e[1]), e && [e[0] * w6, e[1] * w6];
	}
	D.stream = function(e) {
		return T && E === e ? T : T = i8(c6(u)(h(S(b(E = e)))));
	}, D.preclip = function(e) {
		return arguments.length ? (h = e, m = void 0, ee()) : h;
	}, D.postclip = function(e) {
		return arguments.length ? (b = e, g = _ = v = y = null, ee()) : b;
	}, D.clipAngle = function(e) {
		return arguments.length ? (h = +e ? S3(m = e * T6) : (m = null, sb), ee()) : m * w6;
	}, D.clipExtent = function(e) {
		return arguments.length ? (b = e == null ? (g = _ = v = y = null, _b) : w3(g = +e[0][0], _ = +e[0][1], v = +e[1][0], y = +e[1][1]), ee()) : g == null ? null : [[g, _], [v, y]];
	}, D.scale = function(e) {
		return arguments.length ? (n = +e, k()) : n;
	}, D.translate = function(e) {
		return arguments.length ? (r = +e[0], i = +e[1], k()) : [r, i];
	}, D.center = function(e) {
		return arguments.length ? (a = e[0] % 360 * T6, o = e[1] % 360 * T6, k()) : [a * w6, o * w6];
	}, D.rotate = function(e) {
		return arguments.length ? (s = e[0] % 360 * T6, c = e[1] % 360 * T6, l = e.length > 2 ? e[2] % 360 * T6 : 0, k()) : [
			s * w6,
			c * w6,
			l * w6
		];
	}, D.angle = function(e) {
		return arguments.length ? (d = e % 360 * T6, k()) : d * w6;
	}, D.reflectX = function(e) {
		return arguments.length ? (f = e ? -1 : 1, k()) : f < 0;
	}, D.reflectY = function(e) {
		return arguments.length ? (p = e ? -1 : 1, k()) : p < 0;
	}, D.precision = function(e) {
		return arguments.length ? (S = a6(C, x = e * e), ee()) : N6(x);
	}, D.fitExtent = function(e, t) {
		return t6(D, e, t);
	}, D.fitSize = function(e, t) {
		return n6(D, e, t);
	}, D.fitWidth = function(e, t) {
		return r6(D, e, t);
	}, D.fitHeight = function(e, t) {
		return i6(D, e, t);
	};
	function k() {
		var e = u6(n, 0, 0, f, p, d).apply(null, t(a, o)), m = u6(n, r - e[0], i - e[1], f, p, d);
		return u = n3(s, c, l), C = e3(t, m), w = e3(u, C), S = a6(C, x), ee();
	}
	function ee() {
		return T = E = null, D;
	}
	return function() {
		return t = e.apply(this, arguments), D.invert = t.invert && O, k();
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
	uu(), v6 = 1e-6, y6 = 1e-12, b6 = Math.PI, x6 = b6 / 2, S6 = b6 / 4, C6 = b6 * 2, w6 = 180 / b6, T6 = b6 / 180, E6 = Math.abs, D6 = Math.atan, O6 = Math.atan2, k6 = Math.cos, A6 = Math.hypot, j6 = Math.sin, M6 = Math.sign || function(e) {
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
	}, I6 = new iu(), L6 = new iu(), U6 = {
		point: E4,
		lineStart: E4,
		lineEnd: E4,
		polygonStart: function() {
			I6 = new iu(), U6.lineStart = j4, U6.lineEnd = M4;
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
	}, _b = (e) => e, vb = new iu(), yb = new iu(), wb = {
		point: E4,
		lineStart: E4,
		lineEnd: E4,
		polygonStart: function() {
			wb.lineStart = j3, wb.lineEnd = P3;
		},
		polygonEnd: function() {
			wb.lineStart = wb.lineEnd = wb.point = E4, vb.add(E6(yb)), yb = new iu();
		},
		result: function() {
			var e = vb / 2;
			return vb = new iu(), e;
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
	}, Wb = new iu(), Xb = {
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
			return Wb = new iu(), e;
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
		if (e[0] !== e[1] && !(O8(e.map((e) => t[e])) < 0)) for (let t = 0, r; t < 3; t++) r = (t + 1) % 3, n.add(Ml([e[t], e[r]]).join("-"));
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
				let a = Ml([e[i], e[(i + 1) % 3]]).join("-");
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
	C4(), s8(), uu(), b8(), T8();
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
	V8(), U8(), s8(), C4(), s_();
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
	var s = e - n, c = t - r, l = (o ? a : -a) / g5(s * s + c * c), u = l * c, d = -l * s, f = e + u, p = t + d, m = n + u, h = r + d, g = (f + m) / 2, _ = (p + h) / 2, v = m - f, y = h - p, b = v * v + y * y, x = i - a, S = f * h - m * p, C = (y < 0 ? -1 : 1) * g5(p5(0, x * x * b - S * S)), w = (S * y - v * C) / b, T = (-S * v - y * C) / b, E = (S * y + v * C) / b, D = (-S * v + y * C) / b, O = w - g, k = T - _, ee = E - g, te = D - _;
	return O * O + k * k > ee * ee + te * te && (w = E, T = D), {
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
			var _ = p, v = m, y = p, b = m, x = h, S = h, C = o.apply(this, arguments) / 2, w = C > _5 && (r ? +r.apply(this, arguments) : g5(d * d + f * f)), T = m5(u5(f - d) / 2, +n.apply(this, arguments)), E = T, D = T, O, k;
			if (w > _5) {
				var ee = ox(w / d * h5(C)), te = ox(w / f * h5(C));
				(x -= ee * 2) > _5 ? (ee *= g ? 1 : -1, y += ee, b -= ee) : (x = 0, y = b = (p + m) / 2), (S -= te * 2) > _5 ? (te *= g ? 1 : -1, _ += te, v -= te) : (S = 0, _ = v = (p + m) / 2);
			}
			var ne = f * f5(_), re = f * h5(_), ie = d * f5(b), ae = d * h5(b);
			if (T > _5) {
				var oe = f * f5(v), se = f * h5(v), ce = d * f5(y), le = d * h5(y), ue;
				if (h < v5) {
					if (ue = px(ne, re, ce, le, oe, se, ie, ae)) {
						var de = ne - ue[0], fe = re - ue[1], pe = oe - ue[0], me = se - ue[1], he = 1 / h5(ax((de * pe + fe * me) / (g5(de * de + fe * fe) * g5(pe * pe + me * me))) / 2), ge = g5(ue[0] * ue[0] + ue[1] * ue[1]);
						E = m5(T, (d - ge) / (he - 1)), D = m5(T, (f - ge) / (he + 1));
					} else E = D = 0;
				}
			}
			S > _5 ? D > _5 ? (O = mx(ce, le, ne, re, f, D, g), k = mx(oe, se, ie, ae, f, D, g), s.moveTo(O.cx + O.x01, O.cy + O.y01), D < T ? s.arc(O.cx, O.cy, D, d5(O.y01, O.x01), d5(k.y01, k.x01), !g) : (s.arc(O.cx, O.cy, D, d5(O.y01, O.x01), d5(O.y11, O.x11), !g), s.arc(0, 0, f, d5(O.cy + O.y11, O.cx + O.x11), d5(k.cy + k.y11, k.cx + k.x11), !g), s.arc(k.cx, k.cy, D, d5(k.y11, k.x11), d5(k.y01, k.x01), !g))) : (s.moveTo(ne, re), s.arc(0, 0, f, _, v, !g)) : s.moveTo(ne, re), !(d > _5) || !(x > _5) ? s.lineTo(ie, ae) : E > _5 ? (O = mx(ie, ae, oe, se, d, -E, g), k = mx(ne, re, ce, le, d, -E, g), s.lineTo(O.cx + O.x01, O.cy + O.y01), E < T ? s.arc(O.cx, O.cy, E, d5(O.y01, O.x01), d5(k.y01, k.x01), !g) : (s.arc(O.cx, O.cy, E, d5(O.y01, O.x01), d5(O.y11, O.x11), !g), s.arc(0, 0, d, d5(O.cy + O.y11, O.cx + O.x11), d5(k.cy + k.y11, k.cx + k.x11), g), s.arc(k.cx, k.cy, E, d5(k.y11, k.x11), d5(k.y01, k.x01), !g))) : s.arc(0, 0, d, b, y, g);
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
	A(t, !0);
	let n = Y(t, "curve", 3, qx), r = /* @__PURE__ */ q(t, N5), i = x1(), a = O1(), o = /* @__PURE__ */ N(() => t.geoTransform && a.projection ? Z3(t.geoTransform(a.projection)) : a.projection), s = /* @__PURE__ */ N(() => {
		if (t.geojson, I(o)) return n() === qx ? X3(I(o)) : k5(I(o), n());
	}), c = /* @__PURE__ */ N(() => t.geojson ? I(s)?.(t.geojson) ?? "" : "");
	function l(e) {
		t.onclick?.(e, I(s));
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
	var p = V(), m = L(p), h = (e) => {
		var n = V();
		U(L(n), () => t.children, () => ({ geoPath: I(s) })), H(e, n);
	}, g = (e) => {
		var n = V(), i = L(n);
		{
			let e = /* @__PURE__ */ N(() => G("lc-geo-path", t.class));
			K(i, () => t.Path, (n, i) => {
				i(n, J({ get pathData() {
					return I(c);
				} }, () => r, () => t.onclick && { onclick: l }, () => (t.tooltip || t.onpointerenter) && { onpointerenter: u }, () => (t.tooltip || t.onpointermove) && { onpointermove: d }, () => (t.tooltip || t.onpointerleave) && { onpointerleave: f }, {
					get class() {
						return I(e);
					},
					get pathRef() {
						return t.ref;
					}
				}));
			});
		}
		H(e, n);
	};
	W(m, (e) => {
		t.children ? e(h) : e(g, -1);
	}), H(e, p), j();
}
var N5, P5 = t((() => {
	z(), B(), X(), s8(), O5(), ys(), j5(), D1(), N1(), N5 = /* @__PURE__ */ new Set([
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
	let n = Oo();
	A(t, !0);
	let r = Y(t, "id", 19, () => dv("marker-", n)), i = Y(t, "size", 3, 10), a = Y(t, "markerWidth", 19, i), o = Y(t, "markerHeight", 19, i), s = Y(t, "markerUnits", 3, "userSpaceOnUse"), c = Y(t, "orient", 3, "auto-start-reverse"), l = Y(t, "refX", 19, () => ["arrow", "triangle"].includes(t.type ?? "") ? 9 : 5), u = Y(t, "refY", 3, 5), d = Y(t, "viewBox", 3, "0 0 10 10"), f = /* @__PURE__ */ q(t, I5);
	var p = H5(), m = ta(p);
	kc(m, (e) => ({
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
	}), [() => G("lc-marker", t.class)], void 0, void 0, "svelte-1e1prg5");
	var h = ta(m), g = (e) => {
		var n = V();
		U(L(n), () => t.children), H(e, n);
	}, _ = (e) => {
		H(e, L5());
	}, v = (e) => {
		H(e, R5());
	}, y = (e) => {
		var t = z5();
		Dc(t, "cx", 5), Dc(t, "cy", 5), Dc(t, "r", 5), H(e, t);
	}, b = (e) => {
		H(e, B5());
	}, x = (e) => {
		var t = V5();
		Dc(t, "x", 0), Dc(t, "y", 0), Dc(t, "width", 10), Dc(t, "height", 10), H(e, t);
	};
	W(h, (e) => {
		t.children ? e(g) : t.type === "triangle" ? e(_, 1) : t.type === "arrow" ? e(v, 2) : t.type === "circle" || t.type === "circle-stroke" || t.type === "dot" ? e(y, 3) : t.type === "line" ? e(b, 4) : (t.type === "square" || t.type === "square-stroke") && e(x, 5);
	}), _e(m), _e(p), H(e, p), j();
}
var I5, L5, R5, z5, B5, V5, H5, U5 = t((() => {
	z(), B(), X(), ys(), I5 = /* @__PURE__ */ new Set([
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
	]), L5 = /* @__PURE__ */ Eo("<path d=\"M 0 0 L 10 5 L 0 10 z\" class=\"lc-marker-triangle\"></path>"), R5 = /* @__PURE__ */ Eo("<polyline points=\"0 0, 10 5, 0 10\" class=\"lc-marker-arrow\"></polyline>"), z5 = /* @__PURE__ */ Eo("<circle class=\"lc-marker-circle\"></circle>"), B5 = /* @__PURE__ */ Eo("<polyline points=\"5 0, 5 10\" class=\"lc-marker-line\"></polyline>"), V5 = /* @__PURE__ */ Eo("<rect class=\"lc-marker-square\"></rect>"), H5 = /* @__PURE__ */ Eo("<defs><marker><!></marker></defs>");
}));
// node_modules/layerchart/dist/components/MarkerWrapper.svelte
function W5(e, t) {
	var n = V(), r = L(n), i = (e) => {
		var n = V();
		U(L(n), () => t.marker, () => ({ id: t.id })), H(e, n);
	}, a = (e) => {
		{
			let n = /* @__PURE__ */ N(() => typeof t.marker == "string" ? t.marker : void 0);
			F5(e, J({
				get id() {
					return t.id;
				},
				get type() {
					return I(n);
				}
			}, () => typeof t.marker == "object" ? t.marker : null));
		}
	};
	W(r, (e) => {
		typeof t.marker == "function" ? e(i) : t.marker && e(a, 1);
	}), H(e, n);
}
var G5 = t((() => {
	z(), B(), U5(), X();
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
	X(), m7(), y0(), J_(), D1(), m0(), g7 = class {
		#e;
		chartCtx = x1();
		#t;
		get tweenedPathData() {
			return this.#t.current;
		}
		#n = /* @__PURE__ */ P(Wi(Symbol()));
		get drawKey() {
			return I(this.#n);
		}
		set drawKey(e) {
			F(this.#n, e, !0);
		}
		constructor(e, t = () => ({})) {
			this.#e = () => h7(e());
			let n = U_(t().motion), r = n ? {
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
			this.#t = R_(i, this.#e, r), cr(() => {
				t().draw && (this.#e(), this.drawKey = Symbol());
			});
		}
	}, _7 = class {
		#e = x1();
		#t = l0();
		#n;
		#r;
		#i;
		#a = /* @__PURE__ */ N(() => {
			let { z: e, fill: t } = this.#n();
			if (e == null) return null;
			let n = this.#t(), r = this.#e.isometricLift;
			return !n || !r || r.x === 0 && r.y === 0 ? null : this.#e.isometric.extrudePath(this.#r(), this.#i.current, r, n, t !== "none");
		});
		get raised() {
			return I(this.#a);
		}
		set raised(e) {
			F(this.#a, e);
		}
		constructor(e, t, n) {
			this.#r = e, this.#n = t;
			let r = () => {
				let e = this.#n().z;
				return Array.isArray(e) ? e : [0, e ?? 0];
			};
			this.#i = R_(r(), r, n === void 0 ? void 0 : W_(n));
		}
		transform(e) {
			let t = this.raised?.shift;
			return t ? `translate(${t.x},${t.y})${e ? ` ${e}` : ""}` : e;
		}
	};
}));
// node_modules/layerchart/dist/components/Path/Path.svg.svelte
function y7(e, t) {
	let n = Oo();
	A(t, !0);
	let r = Y(t, "pathRef", 15), i = /* @__PURE__ */ q(t, b7), a = new g7(() => t.pathData, () => ({
		draw: t.draw,
		motion: t.motion
	})), o = /* @__PURE__ */ N(() => t.markerStart ?? t.marker), s = /* @__PURE__ */ N(() => t.markerMid ?? t.marker), c = /* @__PURE__ */ N(() => t.markerEnd ?? t.marker), l = /* @__PURE__ */ N(() => I(o) ? dv("marker-start", n) : ""), u = /* @__PURE__ */ N(() => I(s) ? dv("marker-mid", n) : ""), d = /* @__PURE__ */ N(() => I(c) ? dv("marker-end", n) : ""), f = /* @__PURE__ */ N(() => t.draw ? $1 : () => ({})), p = /* @__PURE__ */ P(void 0), m = /* @__PURE__ */ P(void 0), h = /* @__PURE__ */ N(() => G("lc-path", t.class)), g = /* @__PURE__ */ N(() => typeof t.draw == "object" && t.draw.duration !== void 0 && typeof t.draw.duration != "function" ? t.draw.duration : 800), _ = t.draw && t.endContent ? z_(void 0, {
		type: "tween",
		duration: () => I(g),
		easing: typeof t.draw == "object" && t.draw.easing ? t.draw.easing : j_,
		interpolate() {
			return (e) => {
				let t = r()?.getTotalLength() ?? 0;
				return r()?.getPointAtLength(t * e);
			};
		}
	}) : null, v = /* @__PURE__ */ N(() => _ ? _.current : I(m));
	(t.startContent || t.endContent) && cr(() => {
		a.tweenedPathData, r() && xi().then(() => {
			if (!r()) return;
			let e = r().getTotalLength();
			e && (F(p, r().getPointAtLength(0), !0), _ ? _.target = r().getPointAtLength(e) : F(m, r().getPointAtLength(e), !0));
		});
	});
	var y = V();
	hs(L(y), () => a.drawKey, (e) => {
		var n = x7(), m = L(n);
		kc(m, () => ({
			...i,
			d: a.tweenedPathData,
			fill: t.fill,
			"fill-opacity": t.fillOpacity,
			stroke: t.stroke,
			"stroke-opacity": t.strokeOpacity,
			"stroke-width": t.strokeWidth,
			opacity: t.opacity,
			class: I(h),
			"marker-start": I(l) ? `url(#${I(l)})` : void 0,
			"marker-mid": I(u) ? `url(#${I(u)})` : void 0,
			"marker-end": I(d) ? `url(#${I(d)})` : void 0
		})), tl(m, (e) => r(e), () => r());
		var g = R(m), _ = (e) => {
			W5(e, {
				get id() {
					return I(l);
				},
				get marker() {
					return I(o);
				}
			});
		};
		W(g, (e) => {
			I(o) && e(_);
		});
		var y = R(g), b = (e) => {
			W5(e, {
				get id() {
					return I(u);
				},
				get marker() {
					return I(s);
				}
			});
		};
		W(y, (e) => {
			I(s) && e(b);
		});
		var x = R(y), S = (e) => {
			W5(e, {
				get id() {
					return I(d);
				},
				get marker() {
					return I(c);
				}
			});
		};
		W(x, (e) => {
			I(c) && e(S);
		});
		var C = R(x), w = (e) => {
			W0(e, {
				get x() {
					return I(p).x;
				},
				get y() {
					return I(p).y;
				},
				class: "lc-path-g-start",
				children: (e, n) => {
					var r = V(), i = L(r);
					{
						let e = /* @__PURE__ */ N(() => ({
							point: I(p),
							value: {
								x: a.chartCtx.xScale?.invert?.(I(p).x),
								y: a.chartCtx.yScale?.invert?.(I(p).y)
							}
						}));
						U(i, () => t.startContent, () => I(e));
					}
					H(e, r);
				},
				$$slots: { default: !0 }
			});
		};
		W(C, (e) => {
			t.startContent && I(p) && e(w);
		});
		var T = R(C), E = (e) => {
			W0(e, {
				get x() {
					return I(v).x;
				},
				get y() {
					return I(v).y;
				},
				class: "lc-path-g-end",
				children: (e, n) => {
					var r = V(), i = L(r);
					{
						let e = /* @__PURE__ */ N(() => ({
							point: I(v),
							value: {
								x: a.chartCtx.xScale?.invert?.(I(v).x),
								y: a.chartCtx.yScale?.invert?.(I(v).y)
							}
						}));
						U(i, () => t.endContent, () => I(e));
					}
					H(e, r);
				},
				$$slots: { default: !0 }
			});
		};
		W(T, (e) => {
			t.endContent && I(v) && e(E);
		}), tc(5, m, () => I(f), () => typeof t.draw == "object" ? t.draw : void 0), H(e, n);
	}), H(e, y), j();
}
var b7, x7, S7 = t((() => {
	z(), B(), X(), $o(), t0(), ys(), J_(), K0(), G5(), v7(), b7 = /* @__PURE__ */ new Set([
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
	]), x7 = /* @__PURE__ */ Eo("<path></path><!><!><!><!><!>", 1);
}));
// node_modules/layerchart/dist/components/geo/GeoPath/GeoPath.svg.svelte
function C7(e, t) {
	A(t, !0);
	let n = /* @__PURE__ */ q(t, w7), r = x1();
	{
		let i = /* @__PURE__ */ N(() => t.z != null && r.isometric?.PathExtruded || y7);
		M5(e, J({ get Path() {
			return I(i);
		} }, () => n));
	}
	j();
}
var w7, T7 = t((() => {
	z(), B(), X(), D1(), P5(), S7(), w7 = /* @__PURE__ */ new Set([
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
		return r || (r = document.createElementNS("http://www.w3.org/2000/svg", "svg"), r.setAttribute("id", H7), r.style.display = "none", e.after(r)), r = r, r.removeAttribute("style"), r.removeAttribute("class"), t && Object.assign(r.style, t), r.style.display = "none", n && r.setAttribute("class", G(n).split(" ").filter((e) => !e.startsWith("transition-")).join(" ")), U7.reduce((e, t) => (e[t] = window.getComputedStyle(r)[t], e), {});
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
	fy(), ys(), y0(), H7 = "__layerchart_canvas_styles_id", U7 = [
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
	let t = /* @__PURE__ */ N(e), n = /* @__PURE__ */ N(() => I(t) && typeof I(t) == "object" ? Eu(I(t)) : I(t));
	return { get current() {
		return I(n);
	} };
}
var Y7 = t((() => {
	X(), Au();
}));
// node_modules/layerchart/dist/components/Path/Path.canvas.svelte
function X7(e, t) {
	A(t, !0);
	let n = /* @__PURE__ */ q(t, Z7), r = new g7(() => t.pathData, () => n), i = new _7(() => r.tweenedPathData ?? "", () => n, t.motion);
	function a(e, n) {
		let a = i.raised;
		a && (a.sides && M7(e, a.sides, n ?? {
			styles: {
				fill: t.fill,
				fillOpacity: t.fillOpacity,
				opacity: t.opacity,
				stroke: "none"
			},
			classes: G("lc-path-side", t.class)
		}), n || V7(e, a.shades, typeof t.opacity == "number" ? t.opacity : 1), e.save(), e.translate(a.shift.x, a.shift.y)), M7(e, r.tweenedPathData ?? "", n ? _u({ styles: { strokeWidth: t.strokeWidth } }, n) : {
			styles: {
				fill: t.fill,
				fillOpacity: t.fillOpacity,
				stroke: t.stroke,
				strokeOpacity: t.strokeOpacity,
				strokeWidth: t.strokeWidth,
				opacity: t.opacity
			},
			classes: G("lc-path", t.class),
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
	}), j();
}
var Z7, Q7 = t((() => {
	z(), B(), X(), ys(), hm(), q7(), Y7(), v7(), Z7 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"pathData"
	]);
}));
// node_modules/layerchart/dist/components/geo/GeoPath/GeoPath.canvas.svelte
function $7(e, t) {
	let n = /* @__PURE__ */ q(t, e9);
	M5(e, J({ get Path() {
		return X7;
	} }, () => n));
}
var e9, t9 = t((() => {
	z(), B(), X(), P5(), Q7(), e9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/geo/GeoPath/GeoPath.svelte
function n9(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, r9);
	var i = V(), a = L(i), o = (e) => {
		C7(e, J(() => r));
	}, s = (e) => {
		$7(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" && e(s, 1);
	}), H(e, i), j();
}
var r9, i9 = t((() => {
	z(), B(), X(), R1(), T7(), t9(), r9 = /* @__PURE__ */ new Set([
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
	let t = e.map(([e, t]) => [e, t]), n = Rl(eu(e.length), (t) => `${e[t][0]},${e[t][1]}`);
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
	uu(), s8();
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
	X();
}));
// node_modules/layerchart/dist/components/Voronoi/Voronoi.base.svelte
function f9(e, t) {
	A(t, !0);
	let n = Y(t, "classes", 19, () => ({})), r = /* @__PURE__ */ q(t, p9), i = x1(), a = n0(), o = O1(), s = l0(), c = /* @__PURE__ */ N(() => !o.projection && s() ? i.layerMatrix() : null), l = /* @__PURE__ */ N(() => I(c) ? x0(I(c)) : null), u = /* @__PURE__ */ N(() => I(c) && i.config.z != null ? i.isometricLift : null), d = /* @__PURE__ */ N(() => t.clip == null || I(c) ? null : (Array.isArray(t.clip) ? [t.clip] : o.projection ? a9(o.projection, t.clip).map((e) => e[0]) : null)?.filter((e) => e.length > 2) ?? null), f = /* @__PURE__ */ N(() => t.x == null ? void 0 : Y_(t.x)), p = /* @__PURE__ */ N(() => t.y == null ? void 0 : Y_(t.y)), m = /* @__PURE__ */ N(() => (t.data ?? a?.().data ?? i.flatData).map((e) => {
		let t = I(f) ? o.projection ? I(f)(e) : i.xScale(I(f)(e)) : o.projection ? i.x(e) : i.xGet(e), n = I(p) ? o.projection ? I(p)(e) : i.yScale(I(p)(e)) : o.projection ? i.y(e) : i.yGet(e), r = Array.isArray(t) ? Kl(t) : t, a = Array.isArray(n) ? Kl(n) : n, s;
		if (i.radial) {
			let e = Ex(r, a);
			s = [e[0] + i.width / 2, e[1] + i.height / 2];
		} else s = [r, a];
		if (I(c)) {
			let t = I(u) ? i.heightOf(e)[1] : 0, n = b0(I(c), {
				x: s[0] + (I(u)?.x ?? 0) * t,
				y: s[1] + (I(u)?.y ?? 0) * t
			});
			s = [n.x, n.y];
		}
		if (o.projection && I(d)) {
			let e = o.projection(s);
			if (!e) return null;
			s = [e[0], e[1]];
		}
		return s.data = e, s;
	}).filter((e) => e != null)), h = /* @__PURE__ */ N(() => Math.max(i.width, 0)), g = /* @__PURE__ */ N(() => Math.max(i.height, 0)), _ = /* @__PURE__ */ N(() => t.r === 0 || t.r == null || t.r === 1e400), v = /* @__PURE__ */ N(() => {
		if (I(d)) {
			if (!I(d).length) return null;
			let [e, t] = Ml(I(d).flat(), (e) => e[0]), [n, r] = Ml(I(d).flat(), (e) => e[1]);
			return S4.from(s9(I(m))).voronoi([
				e - 1,
				n - 1,
				t + 1,
				r + 1
			]);
		}
		return o.projection ? null : S4.from(I(m)).voronoi(I(c) ? [
			0,
			0,
			i.box.width,
			i.box.height
		] : [
			0,
			0,
			I(h),
			I(g)
		]);
	}), y = /* @__PURE__ */ N(() => I(d) ? I(m).map((e, t) => {
		let n = I(v)?.cellPolygon(t);
		return n ? I(d).map((e) => o9(e, n)).filter((e) => e.length > 2 && Math.abs(G8(e)) > 1e-6) : [];
	}) : null);
	function b(e) {
		let n = I(v)?.cellPolygon(e);
		return !n || !I(l) ? n : (I(_) || (n = u9(n, I(m)[e], t.r)), n.length < 3 ? null : n.map(([e, t]) => {
			let n = b0(I(l), {
				x: e,
				y: t
			});
			return [n.x, n.y];
		}));
	}
	let x = /* @__PURE__ */ N(() => o.projection && !I(d) ? H8().polygons(I(m)) : null);
	function S(e, t, n, r) {
		let i = Xl(r, (e) => Math.abs(G8(e))) ?? null;
		return {
			data: e,
			index: t,
			point: n,
			polygon: i,
			polygons: r.map((e) => [e]),
			path: r.length ? c9(r) : null,
			centroid: i ? K8(i) : null,
			area: tu(r, (e) => Math.abs(G8(e)))
		};
	}
	let C = /* @__PURE__ */ N(() => {
		if (!t.children) return [];
		if (I(y)) return I(m).map((e, t) => S(e.data, t, [e[0], e[1]], I(y)[t]));
		if (o.projection && I(x)) {
			let e = X3(o.projection);
			return I(x).features.map((t, n) => {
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
		return I(v) ? I(m).map((e, t) => {
			let n = I(l) ? b(t) : I(v).cellPolygon(t), r = I(l) ? b0(I(l), {
				x: e[0],
				y: e[1]
			}) : null;
			return S(e.data, t, r ? [r.x, r.y] : [e[0], e[1]], n ? [n] : []);
		}) : [];
	});
	var w = V(), T = L(w);
	{
		let e = /* @__PURE__ */ N(() => G("lc-voronoi-g", n().root, t.class));
		K(T, () => t.Group, (i, a) => {
			a(i, J(() => r, {
				get class() {
					return I(e);
				},
				children: (e, r) => {
					var i = m9(), a = L(i), s = (e) => {
						var r = V();
						Ps(L(r), 17, () => I(m), Os, (e, r, i) => {
							let a = /* @__PURE__ */ N(() => I(y)[i]);
							var o = V(), s = L(o), c = (e) => {
								var i = V(), o = L(i);
								{
									let e = /* @__PURE__ */ N(() => t.r ?? 0);
									K(o, () => t.CircleClipPath, (i, o) => {
										o(i, {
											get cx() {
												return I(r)[0];
											},
											get cy() {
												return I(r)[1];
											},
											get r() {
												return I(e);
											},
											get disabled() {
												return I(_);
											},
											children: (e, i) => {
												var o = V(), s = L(o);
												{
													let e = /* @__PURE__ */ N(() => c9(I(a))), i = /* @__PURE__ */ N(() => ["lc-voronoi-path", n().path]);
													K(s, () => t.Path, (n, a) => {
														a(n, {
															get pathData() {
																return I(e);
															},
															get class() {
																return I(i);
															},
															onclick: (e) => t.onclick?.(e, {
																data: I(r).data,
																point: I(r)
															}),
															onpointerenter: (e) => t.onpointerenter?.(e, {
																data: I(r).data,
																point: I(r)
															}),
															onpointermove: (e) => t.onpointermove?.(e, {
																data: I(r).data,
																point: I(r)
															}),
															onpointerdown: (e) => t.onpointerdown?.(e, {
																data: I(r).data,
																point: I(r)
															}),
															ontouchmove: (e) => {
																e.preventDefault();
															}
														});
													});
												}
												H(e, o);
											},
											$$slots: { default: !0 }
										});
									});
								}
								H(e, i);
							};
							W(s, (e) => {
								I(a).length && e(c);
							}), H(e, o);
						}), H(e, r);
					}, c = (e) => {
						var r = V(), i = L(r), a = (e) => {
							var r = V();
							Ps(L(r), 17, () => I(x).features, Os, (e, r) => {
								let i = /* @__PURE__ */ N(() => t.r ? o.projection?.(I(r).properties.sitecoordinates) : null);
								var a = V(), s = L(a);
								{
									let e = /* @__PURE__ */ N(() => I(i)?.[0]), a = /* @__PURE__ */ N(() => I(i)?.[1]), o = /* @__PURE__ */ N(() => t.r ?? 0), c = /* @__PURE__ */ N(() => I(i) == null || I(_));
									K(s, () => t.CircleClipPath, (i, s) => {
										s(i, {
											get cx() {
												return I(e);
											},
											get cy() {
												return I(a);
											},
											get r() {
												return I(o);
											},
											get disabled() {
												return I(c);
											},
											children: (e, i) => {
												{
													let i = /* @__PURE__ */ N(() => ["lc-voronoi-geo-path", n().path]);
													n9(e, {
														get geojson() {
															return I(r);
														},
														get class() {
															return I(i);
														},
														onclick: (e) => t.onclick?.(e, {
															data: I(r).properties.site.data,
															feature: I(r)
														}),
														onpointerenter: (e) => t.onpointerenter?.(e, {
															data: I(r).properties.site.data,
															feature: I(r)
														}),
														onpointermove: (e) => t.onpointermove?.(e, {
															data: I(r).properties.site.data,
															feature: I(r)
														}),
														onpointerdown: (e) => t.onpointerdown?.(e, {
															data: I(r).properties.site.data,
															feature: I(r)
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
								H(e, a);
							}), H(e, r);
						};
						W(i, (e) => {
							I(x) && e(a);
						}), H(e, r);
					}, u = (e) => {
						var r = V();
						Ps(L(r), 17, () => I(m), Os, (e, r, i) => {
							let a = /* @__PURE__ */ N(() => I(l) ? b(i) : null), o = /* @__PURE__ */ N(() => I(l) ? I(a) && `M${I(a).join("L")}Z` : I(v).renderCell(i));
							var s = V(), c = L(s), u = (e) => {
								var i = V(), a = L(i);
								{
									let e = /* @__PURE__ */ N(() => t.r ?? 0), i = /* @__PURE__ */ N(() => I(_) || !!I(l));
									K(a, () => t.CircleClipPath, (a, s) => {
										s(a, {
											get cx() {
												return I(r)[0];
											},
											get cy() {
												return I(r)[1];
											},
											get r() {
												return I(e);
											},
											get disabled() {
												return I(i);
											},
											children: (e, i) => {
												var a = V(), s = L(a);
												{
													let e = /* @__PURE__ */ N(() => ["lc-voronoi-path", n().path]);
													K(s, () => t.Path, (n, i) => {
														i(n, {
															get pathData() {
																return I(o);
															},
															get class() {
																return I(e);
															},
															onclick: (e) => t.onclick?.(e, {
																data: I(r).data,
																point: I(r)
															}),
															onpointerenter: (e) => t.onpointerenter?.(e, {
																data: I(r).data,
																point: I(r)
															}),
															onpointermove: (e) => t.onpointermove?.(e, {
																data: I(r).data,
																point: I(r)
															}),
															onpointerdown: (e) => t.onpointerdown?.(e, {
																data: I(r).data,
																point: I(r)
															}),
															ontouchmove: (e) => {
																e.preventDefault();
															}
														});
													});
												}
												H(e, a);
											},
											$$slots: { default: !0 }
										});
									});
								}
								H(e, i);
							};
							W(c, (e) => {
								I(o) && e(u);
							}), H(e, s);
						}), H(e, r);
					};
					W(a, (e) => {
						I(y) ? e(s) : o.projection ? e(c, 1) : I(v) && e(u, 2);
					}), U(R(a, 2), () => t.children ?? He, () => ({ cells: I(C) })), H(e, i);
				},
				$$slots: { default: !0 }
			}));
		});
	}
	H(e, w), j();
}
var p9, m9, h9 = t((() => {
	z(), B(), X(), uu(), C4(), s8(), W8(), O5(), ys(), i9(), D1(), c0(), N1(), m0(), n1(), k0(), l9(), d9(), p9 = /* @__PURE__ */ new Set([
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
	]), m9 = /* @__PURE__ */ wo("<!> <!>", 1);
}));
// node_modules/layerchart/dist/components/CircleClipPath/CircleClipPath.base.svelte
function g9(e, t) {
	let n = Oo();
	A(t, !0);
	let r = Y(t, "id", 19, () => dv("clipPath-", n)), i = Y(t, "cx", 3, 0), a = Y(t, "cy", 3, 0), o = Y(t, "disabled", 3, !1), s = Y(t, "invert", 3, !1), c = /* @__PURE__ */ N(() => `M${i() - t.r},${a()} a${t.r},${t.r} 0 1,0 ${2 * t.r},0 a${t.r},${t.r} 0 1,0 ${-2 * t.r},0 Z`);
	var l = V();
	K(L(l), () => t.ClipPath, (e, n) => {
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
				return I(c);
			}
		});
	}), H(e, l), j();
}
var _9 = t((() => {
	z(), B(), X();
}));
// node_modules/layerchart/dist/components/CircleClipPath/CircleClipPath.svg.svelte
function v9(e, t) {
	let n = /* @__PURE__ */ q(t, y9);
	g9(e, J({ get ClipPath() {
		return hv;
	} }, () => n));
}
var y9, b9 = t((() => {
	z(), B(), X(), _9(), xv(), y9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Voronoi/Voronoi.svg.svelte
function x9(e, t) {
	let n = /* @__PURE__ */ q(t, S9);
	f9(e, J({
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
	z(), B(), X(), h9(), I0(), S7(), b9(), S9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/CircleClipPath/CircleClipPath.canvas.svelte
function w9(e, t) {
	let n = /* @__PURE__ */ q(t, T9);
	g9(e, J({ get ClipPath() {
		return Ev;
	} }, () => n));
}
var T9, E9 = t((() => {
	z(), B(), X(), _9(), Ov(), T9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Voronoi/Voronoi.canvas.svelte
function D9(e, t) {
	let n = /* @__PURE__ */ q(t, O9);
	f9(e, J({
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
	z(), B(), X(), h9(), z0(), Q7(), E9(), O9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), A9 = /* @__PURE__ */ n({ default: () => j9 });
function j9(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, M9);
	var i = V(), a = L(i), o = (e) => {
		x9(e, J(() => r));
	}, s = (e) => {
		D9(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" && e(s, 1);
	}), H(e, i), j();
}
var M9, N9 = t((() => {
	z(), B(), X(), R1(), C9(), k9(), M9 = /* @__PURE__ */ new Set([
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
	let t = /* @__PURE__ */ N(() => (e.innerRadius() + e.outerRadius()) / 2), n = /* @__PURE__ */ N(() => e.cornerRadius() <= 0 || I(t) <= 0 ? 0 : Math.min(e.cornerRadius(), I(t)) * .5 / I(t)), r = /* @__PURE__ */ N(() => e.invertCorner() ? e.startAngle() - I(n) : e.startAngle() + I(n)), i = /* @__PURE__ */ N(() => e.invertCorner() ? e.endAngle() + I(n) : e.endAngle() - I(n)), a = /* @__PURE__ */ N(() => P9(hx().outerRadius(I(t)).innerRadius(I(t) - .5).startAngle(I(r)).endAngle(I(i))() ?? ""));
	return { get current() {
		return I(a);
	} };
}
function L9(e) {
	let t = /* @__PURE__ */ N(() => e.cornerRadius() <= 0 || e.innerRadius() <= 0 ? 0 : e.cornerRadius() >= e.innerRadius() ? Math.PI / 4 : e.cornerRadius() * .5 / e.innerRadius()), n = /* @__PURE__ */ N(() => e.invertCorner() ? e.startAngle() - I(t) : e.startAngle() + I(t)), r = /* @__PURE__ */ N(() => e.invertCorner() ? e.endAngle() + I(t) : e.endAngle() - I(t)), i = /* @__PURE__ */ N(() => P9(hx().innerRadius(e.innerRadius()).outerRadius(e.innerRadius() + .5).startAngle(I(n)).endAngle(I(r))() ?? ""));
	return { get current() {
		return I(i);
	} };
}
function R9(e) {
	let t = /* @__PURE__ */ N(() => e.cornerRadius() <= 0 || e.outerRadius() <= 0 ? 0 : e.cornerRadius() * .5 / e.outerRadius()), n = /* @__PURE__ */ N(() => e.invertCorner() ? e.startAngle() - I(t) : e.startAngle() + I(t)), r = /* @__PURE__ */ N(() => e.invertCorner() ? e.endAngle() + I(t) : e.endAngle() - I(t)), i = /* @__PURE__ */ N(() => P9(hx().innerRadius(e.outerRadius() - .5).outerRadius(e.outerRadius()).startAngle(I(n)).endAngle(I(r))() ?? ""));
	return { get current() {
		return I(i);
	} };
}
function z9(e, t) {
	let n = t - Math.PI / 2;
	return [e * Math.cos(n), e * Math.sin(n)];
}
function B9(e, t = {}, n) {
	let r = /* @__PURE__ */ N(() => {
		let n = e.startAngle(), r = e.endAngle(), i = t.startOffset;
		if (i) try {
			let e = parseFloat(i.slice(0, -1)) / 100;
			if (!isNaN(e) && e >= 0 && e <= 1) return n + (r - n) * e;
			console.warn("Invalid percentage for startOffset:", i);
		} catch (e) {
			console.warn("Could not parse startOffset percentage:", i, e);
		}
		return n;
	}), i = /* @__PURE__ */ N(() => Uv(I(r))), a = /* @__PURE__ */ N(() => F9(I(i))), o = /* @__PURE__ */ N(() => Uv(e.startAngle())), s = /* @__PURE__ */ N(() => Uv(e.endAngle())), c = /* @__PURE__ */ N(() => I(o) < I(s)), l = /* @__PURE__ */ N(() => I(c) && (I(a) >= 270 || I(a) <= 90)), u = /* @__PURE__ */ N(() => !I(c) && (I(a) > 270 || I(a) <= 90)), d = /* @__PURE__ */ N(() => I(c) && I(a) < 270 && I(a) >= 90), f = /* @__PURE__ */ N(() => !I(c) && I(a) <= 270 && I(a) > 90), p = /* @__PURE__ */ N(() => I(u) || I(d)), m = {
		...e,
		startAngle: () => I(p) ? e.endAngle() : e.startAngle(),
		endAngle: () => I(p) ? e.startAngle() : e.endAngle(),
		invertCorner: () => I(d) || I(f)
	}, h = L9(m), g = I9(m), _ = R9(m), v = /* @__PURE__ */ N(() => I(d) || I(f) ? "auto" : I(l) || I(u) ? "hanging" : "auto"), y = /* @__PURE__ */ N(() => {
		if (I(d) || I(f)) return "hanging";
	}), b = /* @__PURE__ */ N(() => t.startOffset == null ? {
		startOffset: "50%",
		textAnchor: "middle"
	} : {
		startOffset: t.startOffset,
		textAnchor: "start"
	}), x = /* @__PURE__ */ N(() => {
		if (n !== "outer-radial") return {};
		let r = (e.startAngle() + e.endAngle()) / 2, i = t.radialOffset ?? t.outerPadding ?? 23, a = F9(Uv(r)), o = "middle", s = i, c = a > 45 && a < 135, l = a > 225 && a < 315, u = a <= 45 || a >= 315, d = a >= 135 && a <= 225, [f, p] = z9(e.outerRadius() + s, r);
		return u ? (o = "start", (a > 350 || a < 10) && (o = "start")) : d ? (o = "end", a > 170 && a < 190 && (o = "end")) : (c || l) && (o = "middle"), {
			x: f,
			y: p,
			textAnchor: o,
			dominantBaseline: "middle"
		};
	}), S = /* @__PURE__ */ N(() => {
		if (n === "inner") return {
			path: h.current,
			...I(b),
			dominantBaseline: I(v)
		};
		if (n === "outer") return {
			path: _.current,
			...I(b),
			dominantBaseline: I(y)
		};
		if (n === "middle") return {
			path: g.current,
			...I(b),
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
		return I(x);
	});
	return { get current() {
		return I(S);
	} };
}
var V9 = t((() => {
	X(), O5();
}));
// node_modules/layerchart/dist/components/Arc/Arc.shared.svelte.js
function H9(e, t) {
	return e ? e > 1 ? e : e > 0 ? t * e : e < 0 ? t + e : e : t;
}
var U9, W9 = t((() => {
	X(), O5(), s_(), uu(), J_(), D1(), V9(), U9 = class {
		#e = () => ({});
		#t = /* @__PURE__ */ N(() => this.#e());
		ctx = x1();
		#n = /* @__PURE__ */ P();
		get trackRef() {
			return I(this.#n);
		}
		set trackRef(e) {
			F(this.#n, e, !0);
		}
		#r;
		constructor(e) {
			this.#e = e;
			let t = e();
			this.#r = R_(t.initialValue ?? 0, () => I(this.#t).value ?? 0, t.motion);
		}
		get motionEndAngleValue() {
			return this.#r.current;
		}
		#i = /* @__PURE__ */ N(() => I(this.#t).range ?? [0, 360]);
		get range() {
			return I(this.#i);
		}
		set range(e) {
			F(this.#i, e);
		}
		#a = /* @__PURE__ */ N(() => I(this.#t).domain ?? [0, 100]);
		get domain() {
			return I(this.#a);
		}
		set domain(e) {
			F(this.#a, e);
		}
		#o = /* @__PURE__ */ N(() => I(this.#t).endAngle ?? Hv(this.ctx.config.xRange ? Kl(this.ctx.config.xRange) : Kl(this.range)));
		get endAngle() {
			return I(this.#o);
		}
		set endAngle(e) {
			F(this.#o, e);
		}
		#s = /* @__PURE__ */ N(() => qg().domain(this.domain).range(this.range));
		get scale() {
			return I(this.#s);
		}
		set scale(e) {
			F(this.#s, e);
		}
		#c = /* @__PURE__ */ N(() => (Math.min(this.ctx.width, this.ctx.height) ?? 0) / 2);
		get chartRadius() {
			return I(this.#c);
		}
		set chartRadius(e) {
			F(this.#c, e);
		}
		#l = /* @__PURE__ */ N(() => H9(I(this.#t).outerRadius, this.chartRadius));
		get outerRadius() {
			return I(this.#l);
		}
		set outerRadius(e) {
			F(this.#l, e);
		}
		#u = /* @__PURE__ */ N(() => {
			let e = I(this.#t).trackOuterRadius;
			return e ? H9(e, this.chartRadius) : this.outerRadius;
		});
		get trackOuterRadius() {
			return I(this.#u);
		}
		set trackOuterRadius(e) {
			F(this.#u, e);
		}
		#d(e, t) {
			return e == null ? Math.min(...this.ctx.yRange) : e > 1 ? e : e > 0 ? t * e : e < 0 ? t + e : e;
		}
		#f = /* @__PURE__ */ N(() => this.#d(I(this.#t).innerRadius, this.outerRadius));
		get innerRadius() {
			return I(this.#f);
		}
		set innerRadius(e) {
			F(this.#f, e);
		}
		#p = /* @__PURE__ */ N(() => {
			let e = I(this.#t).trackInnerRadius;
			return e ? this.#d(e, this.trackOuterRadius) : this.innerRadius;
		});
		get trackInnerRadius() {
			return I(this.#p);
		}
		set trackInnerRadius(e) {
			F(this.#p, e);
		}
		#m = /* @__PURE__ */ N(() => I(this.#t).startAngle ?? Hv(this.range[0]));
		get startAngle() {
			return I(this.#m);
		}
		set startAngle(e) {
			F(this.#m, e);
		}
		#h = /* @__PURE__ */ N(() => I(this.#t).trackStartAngle ?? I(this.#t).startAngle ?? Hv(this.range[0]));
		get trackStartAngle() {
			return I(this.#h);
		}
		set trackStartAngle(e) {
			F(this.#h, e);
		}
		#g = /* @__PURE__ */ N(() => I(this.#t).trackEndAngle ?? I(this.#t).endAngle ?? Hv(this.range[1]));
		get trackEndAngle() {
			return I(this.#g);
		}
		set trackEndAngle(e) {
			F(this.#g, e);
		}
		#_ = /* @__PURE__ */ N(() => I(this.#t).trackCornerRadius ?? I(this.#t).cornerRadius ?? 0);
		get trackCornerRadius() {
			return I(this.#_);
		}
		set trackCornerRadius(e) {
			F(this.#_, e);
		}
		#v = /* @__PURE__ */ N(() => I(this.#t).trackPadAngle ?? I(this.#t).padAngle ?? 0);
		get trackPadAngle() {
			return I(this.#v);
		}
		set trackPadAngle(e) {
			F(this.#v, e);
		}
		#y = /* @__PURE__ */ N(() => I(this.#t).endAngle ?? Hv(this.scale(this.motionEndAngleValue)));
		get arcEndAngle() {
			return I(this.#y);
		}
		set arcEndAngle(e) {
			F(this.#y, e);
		}
		#b = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
			return hx().innerRadius(this.innerRadius).outerRadius(this.outerRadius).startAngle(this.startAngle).endAngle(this.arcEndAngle).cornerRadius(e.cornerRadius ?? 0).padAngle(e.padAngle ?? 0);
		});
		get arc() {
			return I(this.#b);
		}
		set arc(e) {
			F(this.#b, e);
		}
		#x = /* @__PURE__ */ N(() => hx().innerRadius(this.trackInnerRadius).outerRadius(this.trackOuterRadius).startAngle(this.trackStartAngle).endAngle(this.trackEndAngle).cornerRadius(this.trackCornerRadius).padAngle(this.trackPadAngle));
		get trackArc() {
			return I(this.#x);
		}
		set trackArc(e) {
			F(this.#x, e);
		}
		#S = /* @__PURE__ */ N(() => ((this.startAngle ?? 0) + (this.endAngle ?? 0)) / 2);
		get angle() {
			return I(this.#S);
		}
		set angle(e) {
			F(this.#S, e);
		}
		#C = /* @__PURE__ */ N(() => Math.sin(this.angle) * (I(this.#t).offset ?? 0));
		get xOffset() {
			return I(this.#C);
		}
		set xOffset(e) {
			F(this.#C, e);
		}
		#w = /* @__PURE__ */ N(() => -Math.cos(this.angle) * (I(this.#t).offset ?? 0));
		get yOffset() {
			return I(this.#w);
		}
		set yOffset(e) {
			F(this.#w, e);
		}
		#T = /* @__PURE__ */ N(() => {
			let e = this.trackArc.centroid();
			return [e[0] + this.xOffset, e[1] + this.yOffset];
		});
		get trackArcCentroid() {
			return I(this.#T);
		}
		set trackArcCentroid(e) {
			F(this.#T, e);
		}
		#E = /* @__PURE__ */ N(() => this.trackRef ? this.trackRef.getBBox() : {});
		get boundingBox() {
			return I(this.#E);
		}
		set boundingBox(e) {
			F(this.#E, e);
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
			cornerRadius: () => I(this.#t).cornerRadius ?? 0,
			centroid: () => this.trackArcCentroid
		}, t, e).current;
	};
}));
// node_modules/layerchart/dist/components/Arc/Arc.base.svelte
function G9(e, t) {
	A(t, !0);
	let n = Y(t, "ref", 15), r = Y(t, "trackRef", 15), i = Y(t, "stroke", 3, "none"), a = Y(t, "track", 3, !1), o = Y(t, "onpointerenter", 3, () => {}), s = Y(t, "onpointermove", 3, () => {}), c = Y(t, "onpointerleave", 3, () => {}), l = Y(t, "ontouchmove", 3, () => {}), u = /* @__PURE__ */ q(t, K9), d = new U9(() => ({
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
	})), f = /* @__PURE__ */ P(void 0);
	ur(() => {
		n(I(f));
	}), ur(() => {
		r(d.trackRef);
	});
	let p = (e) => {
		o()?.(e), t.tooltip && d.ctx.tooltip.show(e, t.data);
	}, m = (e) => {
		s()?.(e), t.tooltip && d.ctx.tooltip.show(e, t.data);
	}, h = (e) => {
		c()?.(e), t.tooltip && d.ctx.tooltip.hide();
	};
	var g = q9(), _ = L(g), v = (e) => {
		var n = V(), r = L(n), i = () => d.trackRef, o = (e) => d.trackRef = e;
		{
			let e = /* @__PURE__ */ N(() => d.trackArc()), n = /* @__PURE__ */ N(() => sv(a(), "lc-arc-track"));
			K(r, () => t.Path, (t, r) => {
				r(t, J({
					get pathData() {
						return I(e);
					},
					stroke: "none",
					get pathRef() {
						return i();
					},
					set pathRef(e) {
						o(e);
					}
				}, () => I(n)));
			});
		}
		H(e, n);
	};
	W(_, (e) => {
		a() && e(v);
	});
	var y = R(_, 2);
	{
		let e = /* @__PURE__ */ N(() => d.arc()), n = /* @__PURE__ */ N(() => G("lc-arc-line", t.class));
		K(y, () => t.Path, (r, a) => {
			a(r, J({
				get pathData() {
					return I(e);
				},
				get transform() {
					return `translate(${d.xOffset ?? ""}, ${d.yOffset ?? ""})`;
				},
				get stroke() {
					return i();
				}
			}, () => u, {
				get class() {
					return I(n);
				},
				onpointerenter: p,
				onpointermove: m,
				onpointerleave: h,
				ontouchmove: (e) => {
					l()?.(e), t.tooltip && e.preventDefault();
				},
				get pathRef() {
					return I(f);
				},
				set pathRef(e) {
					F(f, e, !0);
				}
			}));
		});
	}
	U(R(y, 2), () => t.children ?? He, () => ({
		centroid: d.trackArcCentroid,
		boundingBox: d.boundingBox,
		value: d.motionEndAngleValue,
		startAngle: d.startAngle,
		endAngle: d.arcEndAngle,
		innerRadius: d.innerRadius,
		outerRadius: d.outerRadius,
		getTrackTextProps: d.getTrackTextProps,
		getArcTextProps: d.getArcTextProps
	})), H(e, g), j();
}
var K9, q9, J9 = t((() => {
	z(), B(), X(), ys(), cv(), W9(), K9 = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.Path.ref.trackRef.stroke.motion.value.initialValue.domain.range.startAngle.endAngle.innerRadius.outerRadius.cornerRadius.padAngle.trackStartAngle.trackEndAngle.trackInnerRadius.trackOuterRadius.trackCornerRadius.trackPadAngle.offset.data.tooltip.track.onpointerenter.onpointermove.onpointerleave.ontouchmove.children.class".split(".")), q9 = /* @__PURE__ */ wo("<!> <!> <!>", 1);
}));
// node_modules/layerchart/dist/components/Arc/Arc.svg.svelte
function Y9(e, t) {
	A(t, !0);
	let n = /* @__PURE__ */ q(t, X9), r = x1();
	{
		let i = /* @__PURE__ */ N(() => t.z != null && r.isometric?.PathExtruded || y7);
		G9(e, J({ get Path() {
			return I(i);
		} }, () => n));
	}
	j();
}
var X9, Z9 = t((() => {
	z(), B(), X(), D1(), J9(), S7(), X9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Arc/Arc.canvas.svelte
function Q9(e, t) {
	let n = /* @__PURE__ */ q(t, $9);
	G9(e, J({ get Path() {
		return X7;
	} }, () => n));
}
var $9, eS = t((() => {
	z(), B(), X(), J9(), Q7(), $9 = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), tS = /* @__PURE__ */ n({ default: () => nS });
function nS(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, rS);
	var i = V(), a = L(i), o = (e) => {
		Y9(e, J(() => r));
	}, s = (e) => {
		Q9(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" && e(s, 1);
	}), H(e, i), j();
}
var rS, iS = t((() => {
	z(), B(), X(), R1(), Z9(), eS(), rS = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
z(), B(), X(), $o(), uu(), hm(), ys(), D1(), N1(), g1(), s2(), k0(), n1();
var aS = /* @__PURE__ */ Eo("<rect></rect>"), oS = /* @__PURE__ */ Eo("<g class=\"lc-tooltip-rects-g\"></g>"), sS = /* @__PURE__ */ Eo("<g class=\"lc-tooltip-quadtree-g\"></g>"), cS = /* @__PURE__ */ wo("<div><div class=\"lc-tooltip-context-container svelte-mdxi5d\"><!> <!></div></div>");
function lS(e, t) {
	A(t, !0);
	let n = x1(), r = O1(), i = f2(), a = Y(t, "ref", 15), o = Y(t, "findTooltipData", 3, "closest"), s = Y(t, "hideDelay", 3, 0), c = Y(t, "locked", 3, !1), l = Y(t, "touchEvents", 3, "pan-y"), u = Y(t, "mode", 3, "manual"), d = Y(t, "onclick", 3, () => {}), f = Y(t, "radius", 3, 1e400), p = Y(t, "raiseTarget", 3, !1), m = Y(t, "state", 15), h = /* @__PURE__ */ P(void 0);
	ur(() => {
		a(I(h));
	});
	let g = new Yy(u(), ie, ae);
	m(g);
	let _ = u() === "band" || u() === "facet", v = /* @__PURE__ */ N(() => t.debug ?? i.debug), y, b = !1;
	cr(() => {
		!c() && b && (b = !1, ae());
	});
	function x(e, t) {
		if (u() === "manual" && n.series.isDefaultSeries && e.key === "default" && e.data == null && e.value != null && t != null) {
			let e = n.c?.(t);
			if (typeof e == "string" || typeof e == "number") return `${e}`;
		}
		return e.key;
	}
	function S() {
		return I(he) ? (ae(), !1) : (y && clearTimeout(y), b = !1, !c());
	}
	function C(e) {
		return I(h) !== void 0 && (e.x < I(h).offsetLeft || e.x > I(h).offsetLeft + I(h).offsetWidth || e.y < I(h).offsetTop || e.y > I(h).offsetTop + I(h).offsetHeight);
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
	function E(e) {
		let t = e.x - n.padding.left, r = e.y - n.padding.top;
		n.transform.mode === "canvas" && (t = (t - n.transform.translate.x) / n.transform.scale, r = (r - n.transform.translate.y) / n.transform.scale);
		let i = fe({
			x: t,
			y: r
		}, f());
		({x: t, y: r} = i);
		let a, o = 1e400;
		for (let e of I(ce).values()) {
			let n = e.find(t, r, i.r);
			if (n === void 0) continue;
			let s = Math.hypot(e.x()(n) - t, e.y()(n) - r);
			s < o && (a = n, o = s);
		}
		return a;
	}
	function D(e) {
		if (u() === "quadtree" && n.isometricMatrix && n.props.z != null) return E(e);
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
				} : fe(i, f());
				return I(ce).get(r.key)?.find(a.x, a.y, a.r);
			}
			default: return;
		}
	}
	function O(e) {
		let t = u() === "quadtree" || u() === "voronoi", r = n.facet.enabled ? n.facet.panels.find((t) => t.has(e)) : void 0;
		return n.series.series.map((i) => {
			let a = i.data ? t ? e?.seriesKey == null ? i.data.includes(e) ? e : void 0 : i.key === e.seriesKey ? e : void 0 : $_(i.data, e, n.x, r?.has) : e, o = Y_(i.value ?? (i.data ? n.props.y ?? n.props.x ?? b1(n.y) ?? b1(n.x) : i.key)), s = a ? o(a) : void 0, c = x(i, a), l = n.cScale?.(n.c(e)), u = n.props.cScale ? l ?? i.color : i.color ?? l;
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
	function k(e, t, r = {}) {
		if (t == null) {
			ae();
			return;
		}
		let i = O(t);
		g.x = e.x, g.y = e.y, g.data = t, g.source = r.source ?? n.id, g.suppressed = r.suppressed ?? !1, g.pointerType = r.pointerType ?? null, g.onChange?.(), g.series = n.isStacked ? [...i].reverse() : i;
	}
	function ee(e) {
		return typeof e?.preventDefault == "function";
	}
	function te(e, t) {
		let n = Wp(e, e.target.closest(".lc-root-container"));
		t == null && C(n) ? ae() : (t ??= D(n), t && p() && Jy(e.target), k(n, t, { pointerType: ne(e) }));
	}
	function ne(e) {
		return "pointerType" in e && e.pointerType ? e.pointerType : "touches" in e ? "touch" : "mouse";
	}
	function re({ point: e, value: t, data: r, source: i, suppressed: a }) {
		let s = r ?? (t ? t2(n, t, {
			mode: u(),
			findTooltipData: o()
		}) : void 0);
		if (s == null && e) {
			if (C(e)) {
				ae();
				return;
			}
			s = D(e);
		}
		s == null ? ae() : k(e ?? a2(n, s), s, {
			source: i,
			suppressed: a
		});
	}
	function ie(e, t) {
		S() && (ee(e) ? te(e, t) : re(e ?? {}));
	}
	function ae() {
		c() ? b = !0 : (g.isHoveringTooltipArea = !1, y = setTimeout(() => {
			c() ? b = !0 : !g.isHoveringTooltipArea && !g.isHoveringTooltipContent && (g.data = null, g.source = n.id, g.suppressed = !1, g.onChange?.());
		}, s()));
	}
	let oe = /* @__PURE__ */ N(() => t.x == null ? void 0 : Y_(t.x)), se = /* @__PURE__ */ N(() => t.y == null ? void 0 : Y_(t.y)), ce = /* @__PURE__ */ P(Wi(/* @__PURE__ */ new Map())), le = /* @__PURE__ */ P(null), ue = null;
	function de(e, t) {
		let [n, r] = t.domain(), i = (Number(e(r)) - Number(e(n))) / (Number(t(r)) - Number(t(n)));
		return Math.abs(i);
	}
	function fe(e, t) {
		let r = I(le);
		if (!r || r.x === n.xScale && r.y === n.yScale) return {
			...e,
			r: t
		};
		let i = u() === "quadtree-y" ? e.x : Number(r.x(d1(n.xScale, e.x))), a = u() === "quadtree-x" ? e.y : Number(r.y(d1(n.yScale, e.y))), [o, s] = u() === "quadtree-y" ? [r.y, n.yScale] : [r.x, n.xScale], c = de(o, s);
		return {
			x: i,
			y: a,
			r: t * (Number.isFinite(c) ? c : 1)
		};
	}
	cr(() => {
		if (![
			"quadtree",
			"quadtree-x",
			"quadtree-y"
		].includes(u())) {
			F(ce, /* @__PURE__ */ new Map(), !0);
			return;
		}
		if (n.viewTransform && n.transform.dragging) return;
		let e = u(), t = I(oe), i = I(se), a = n.xScale, o = n.yScale, s = n.xGet, c = n.yGet, l = n.x, d = n.y, f = r.projection, p = e === "quadtree" ? n.isometricMatrix : null, m = p && n.props.z != null ? n.isometricLift : null, h = n.facet.panels.map((e) => [e, w(e)]), g = [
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
			return Array.isArray(r) ? Kl(r) : r;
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
			return Array.isArray(n) ? Kl(n) : n;
		}, y = !1, b = n.props.transform?.mode === "domain" && !p && !f && s1(a) && s1(o), x = Ei(() => I(le)), S = ue?.length === g.length && g.every((e, t) => e === ue[t]), C = e !== "quadtree" || x != null && Math.abs(de(x.x, a) - de(x.y, o)) <= 1e-6 * de(x.x, a), T = b && S && C && Ei(() => I(ce).size) ? 150 : 0, E = () => Promise.resolve().then(() => (I2(), p2)).then(({ quadtree: e }) => {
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
			F(ce, new Map(h.map(([e, n]) => [e.key, t(n, e)])), !0), F(le, b ? {
				x: a,
				y: o
			} : null), ue = g;
		}), D = T ? setTimeout(E, T) : (E(), void 0);
		return () => {
			y = !0, clearTimeout(D);
		};
	});
	function pe(e) {
		return n.facetBand && !n.radial ? e.length === 0 ? [] : [{
			x: ql(n.xRange),
			y: ql(n.yRange),
			width: Kl(n.xRange) - ql(n.xRange),
			height: Kl(n.yRange) - ql(n.yRange),
			data: e[0]
		}] : u() === "bounds" || _ ? e.map((t) => {
			let r = n.xGet(t), i = n.yGet(t), a = Array.isArray(r) ? r[0] : r, o = Array.isArray(i) ? i[0] : i, s = i1(n.xScale) ? n.xScale.padding() * n.xScale.step() / 2 : 0, c = i1(n.yScale) ? n.yScale.padding() * n.yScale.step() / 2 : 0, l = Kl(n.xRange) - ql(n.xRange), d = Kl(n.yRange) - ql(n.yRange);
			if (_) {
				if (i1(n.xScale)) return {
					x: a - s,
					y: i1(n.yScale) ? o - c : ql(n.yRange),
					width: n.xScale.step(),
					height: i1(n.yScale) ? n.yScale.step() : d,
					data: t
				};
				if (i1(n.yScale)) return {
					x: i1(n.xScale) ? a - s : ql(n.xRange),
					y: o - c,
					width: i1(n.xScale) ? n.xScale.step() : l,
					height: n.yScale.step(),
					data: t
				};
				if (n.xInterval) {
					let e = n.x(t), r = n.xInterval.floor(e), i = n.xInterval.offset(r), a = n.xScale(r), s = n.xScale(i);
					return {
						x: Math.min(a, s),
						y: i1(n.yScale) ? o - c : ql(n.yRange),
						width: Math.abs(s - a),
						height: i1(n.yScale) ? n.yScale.step() : d,
						data: t
					};
				}
				if (n.yInterval) {
					let e = n.y(t), r = n.yInterval.floor(e), i = n.yInterval.offset(r), o = n.yScale(r), c = n.yScale(i);
					return {
						x: i1(n.xScale) ? a - s : ql(n.xRange),
						y: Math.min(o, c),
						width: i1(n.xScale) ? n.xScale.step() : l,
						height: Math.abs(c - o),
						data: t
					};
				}
				if (Array.isArray(r)) return {
					x: Math.min(r[0], r[1]) - s,
					y: Array.isArray(i) ? Math.min(i[0], i[1]) - c : ql(n.yRange),
					width: Math.abs(r[1] - r[0]),
					height: Array.isArray(i) ? Math.abs(i[1] - i[0]) : d,
					data: t
				};
				if (Array.isArray(i)) return {
					x: ql(n.xRange),
					y: Math.min(i[0], i[1]) - c,
					width: l,
					height: Math.abs(i[1] - i[0]),
					data: t
				};
				if (a1(n.xScale)) {
					let i = e.findIndex((e) => Number(n.x(e)) === Number(n.x(t))), l = i + 1 === e.length ? Kl(n.xDomain) : n.x(e[i + 1]);
					return {
						x: a - s,
						y: i1(n.yScale) ? o - c : ql(n.yRange),
						width: (n.xScale(l) ?? 0) - (r ?? 0),
						height: i1(n.yScale) ? n.yScale.step() : d,
						data: t
					};
				}
				if (a1(n.yScale)) {
					let r = e.findIndex((e) => Number(n.y(e)) === Number(n.y(t))), u = r + 1 === e.length ? Kl(n.yDomain) : n.y(e[r + 1]);
					return {
						x: i1(n.xScale) ? a - s : ql(n.xRange),
						y: o - c,
						width: i1(n.xScale) ? n.xScale.step() : l,
						height: (n.yScale(u) ?? 0) - (i ?? 0),
						data: t
					};
				}
				console.warn("[layerchart] TooltipContext band mode requires at least one scale to be band or time.");
			} else if (u() === "bounds") return {
				x: i1(n.xScale) || Array.isArray(r) ? a - s : ql(n.xRange),
				y: o - c,
				width: Array.isArray(r) ? r[1] - r[0] : i1(n.xScale) ? n.xScale.step() : ql(n.xRange) + a,
				height: Array.isArray(i) ? i[1] - i[0] : i1(n.yScale) ? n.yScale.step() : Kl(n.yRange) - o,
				data: t
			};
		}).filter((e) => e !== void 0).sort(um("x")) : [];
	}
	let me = /* @__PURE__ */ N(() => [
		"bisect-x",
		"bisect-y",
		"bisect-band",
		"quadtree",
		"quadtree-x",
		"quadtree-y"
	].includes(u())), he = /* @__PURE__ */ N(() => n.transformState?.dragging === !0 || n.transformState?.pinching === !0);
	cr(() => {
		I(he) && ae();
	});
	function ge(e) {
		I(he) || (g.isHoveringTooltipArea = !0, I(me) && ie(e));
	}
	function ve(e) {
		I(he) || I(me) && ie(e);
	}
	function ye(e) {
		g.isHoveringTooltipArea = !1, ae();
	}
	function be(e) {
		g.isHoveringTooltipArea = !1, ae();
	}
	var xe = cS();
	let Se, Ce;
	var we = ta(xe);
	let Te;
	var Ee = ta(we);
	U(Ee, () => t.children ?? He, () => ({ state: g }));
	var De = R(Ee, 2), Oe = (e) => {
		var n = V();
		ls(L(n), () => Promise.resolve().then(() => (N9(), A9)), null, (e, n) => {
			var r = /* @__PURE__ */ N(() => {
				var { default: e } = I(n);
				return { Voronoi: e };
			}), i = /* @__PURE__ */ N(() => I(r).Voronoi);
			av(e, {
				children: (e, n) => {
					var r = V(), a = L(r);
					{
						let e = /* @__PURE__ */ N(() => ({ path: G("lc-tooltip-voronoi-path", I(v) && "debug") }));
						K(a, () => I(i), (n, r) => {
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
									ie(e, t);
								},
								onpointermove: (e, { data: t }) => {
									ie(e, t);
								},
								onpointerleave: () => ae(),
								onpointerdown: (e) => {
									e.target?.hasPointerCapture(e.pointerId) && e.target.releasePointerCapture(e.pointerId);
								},
								onclick: (e, { data: t }) => {
									d()(e, { data: t });
								},
								get classes() {
									return I(e);
								}
							});
						});
					}
					H(e, r);
				},
				$$slots: { default: !0 }
			});
		}), H(e, n);
	}, ke = (e) => {
		av(e, {
			get center() {
				return n.radial;
			},
			children: (e, t) => {
				let r = () => (t?.()).facet;
				var i = oS();
				Ps(i, 21, () => pe(w(r())), Os, (e, t) => {
					var r = V(), i = L(r), a = (e) => {
						var n = V();
						ls(L(n), () => Promise.resolve().then(() => (iS(), tS)), null, (e, n) => {
							var r = /* @__PURE__ */ N(() => {
								var { default: e } = I(n);
								return { Arc: e };
							}), i = /* @__PURE__ */ N(() => I(r).Arc), a = V(), o = L(a);
							{
								let e = /* @__PURE__ */ N(() => I(t).y + I(t).height), n = /* @__PURE__ */ N(() => I(t).x + I(t).width), r = /* @__PURE__ */ N(() => G("lc-tooltip-rect", I(v) && "debug"));
								K(o, () => I(i), (i, a) => {
									a(i, {
										get innerRadius() {
											return I(t).y;
										},
										get outerRadius() {
											return I(e);
										},
										get startAngle() {
											return I(t).x;
										},
										get endAngle() {
											return I(n);
										},
										get class() {
											return I(r);
										},
										onpointerenter: (e) => ie(e, I(t)?.data),
										onpointermove: (e) => ie(e, I(t)?.data),
										onpointerleave: () => ae(),
										onpointerdown: (e) => {
											let t = e.target;
											t?.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId);
										},
										onclick: (e) => {
											d()(e, { data: I(t)?.data });
										}
									});
								});
							}
							H(e, a);
						}), H(e, n);
					}, o = (e) => {
						var n = aS();
						gr((e) => {
							Dc(n, "x", I(t)?.x), Dc(n, "y", I(t)?.y), Dc(n, "width", I(t)?.width), Dc(n, "height", I(t)?.height), pc(n, 0, e, "svelte-mdxi5d");
						}, [() => bs(G("lc-tooltip-rect", I(v) && "debug"))]), ao("pointerenter", n, (e) => ie(e, I(t)?.data)), oo("pointermove", n, (e) => ie(e, I(t)?.data)), ao("pointerleave", n, () => ae()), oo("pointerdown", n, (e) => {
							let t = e.target;
							t?.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId);
						}), oo("click", n, (e) => {
							d()(e, { data: I(t)?.data });
						}), H(e, n);
					};
					W(i, (e) => {
						n.radial ? e(a) : e(o, -1);
					}), H(e, r);
				}), _e(i), H(e, i);
			},
			$$slots: { default: !0 }
		});
	}, Ae = (e) => {
		{
			let t = /* @__PURE__ */ N(() => u() === "quadtree" && !!n.isometricMatrix);
			av(e, {
				pointerEvents: !1,
				get ignoreTransform() {
					return I(t);
				},
				children: (e, t) => {
					Vv(e, {
						children: (e, t) => {
							var n = sS();
							Ps(n, 21, () => I(ce).values(), Os, (e, t) => {
								var n = V();
								Ps(L(n), 17, () => Jv(I(t), !1), Os, (e, t) => {
									var n = aS();
									gr((e) => {
										Dc(n, "x", I(t).x), Dc(n, "y", I(t).y), Dc(n, "width", I(t).width), Dc(n, "height", I(t).height), pc(n, 0, e, "svelte-mdxi5d");
									}, [() => bs(G("lc-tooltip-quadtree-rect", I(v) && "debug"))]), H(e, n);
								}), H(e, n);
							}), _e(n), H(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		}
	}, je = /* @__PURE__ */ N(() => [
		"quadtree",
		"quadtree-x",
		"quadtree-y"
	].includes(u()) && I(v));
	W(De, (e) => {
		u() === "voronoi" ? e(Oe) : u() === "bounds" || _ ? e(ke, 1) : I(je) && e(Ae, 2);
	}), _e(we), _e(xe), tl(xe, (e) => F(h, e), () => I(h)), gr(() => {
		Se = pc(xe, 1, "lc-tooltip-context svelte-mdxi5d", null, Se, { debug: I(v) && I(me) }), Ce = gc(xe, "", Ce, {
			top: `${n.padding.top ?? ""}px`,
			left: `${n.padding.left ?? ""}px`,
			width: `${n.box.width ?? ""}px`,
			height: `${n.box.height ?? ""}px`,
			"--touch-action": l()
		}), Te = gc(we, "", Te, {
			top: `-${n.padding.top ?? 0 ?? ""}px`,
			left: `-${n.padding.left ?? 0 ?? ""}px`,
			width: `${n.containerWidth ?? ""}px`,
			height: `${n.containerHeight ?? ""}px`
		});
	}), ao("pointerenter", xe, ge), oo("pointermove", xe, ve), ao("pointerleave", xe, ye), ao("pointercancel", xe, be), oo("click", xe, (e) => {
		I(me) && g.data != null && d()(e, { data: g.data });
	}), oo("keydown", xe, () => {}), H(e, xe), j();
}
so([
	"pointermove",
	"click",
	"keydown",
	"pointerdown"
]);
// node_modules/layerchart/dist/components/tooltip/TooltipHeader.svelte
function uS(e, t) {
	A(t, !0);
	let n = Y(t, "ref", 15), r = Y(t, "colorRef", 15), i = Y(t, "classes", 19, () => ({
		root: "",
		color: ""
	})), a = Y(t, "props", 19, () => ({
		root: {},
		color: {}
	})), o = /* @__PURE__ */ q(t, dS), s = /* @__PURE__ */ P(void 0), c = /* @__PURE__ */ P(void 0);
	ur(() => {
		n(I(s));
	}), ur(() => {
		r(I(c));
	});
	var l = pS();
	kc(l, (e) => ({
		class: e,
		...o
	}), [() => G("lc-tooltip-header", i().root, a().root?.class, t.class)], void 0, void 0, "svelte-1d44xgt");
	var u = ta(l), d = (e) => {
		var n = fS();
		let r;
		tl(n, (e) => F(c, e), () => I(c)), gr((e) => {
			pc(n, 1, e, "svelte-1d44xgt"), r = gc(n, "", r, { "--color": t.color });
		}, [() => bs(G("lc-tooltip-header-color", i().color))]), H(e, n);
	};
	W(u, (e) => {
		t.color && e(d);
	});
	var f = R(u, 2), p = (e) => {
		var n = V();
		U(L(n), () => t.children ?? He), H(e, n);
	}, m = (e) => {
		var n = Do();
		gr((e) => Io(n, e), [() => t.format ? tm(t.value, b1(t.format)) : t.value]), H(e, n);
	};
	W(f, (e) => {
		t.children ? e(p) : e(m, -1);
	}), _e(l), tl(l, (e) => F(s, e), () => I(s)), H(e, l), j();
}
var dS, fS, pS, mS = t((() => {
	z(), B(), X(), hm(), ys(), dS = /* @__PURE__ */ new Set([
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
	]), fS = /* @__PURE__ */ wo("<div></div>"), pS = /* @__PURE__ */ wo("<div><!> <!></div>");
}));
// node_modules/layerchart/dist/components/tooltip/TooltipItem.svelte
function hS(e, t) {
	A(t, !0);
	let n = Y(t, "ref", 15), r = Y(t, "labelRef", 15), i = Y(t, "valueRef", 15), a = Y(t, "colorRef", 15), o = Y(t, "valueAlign", 3, "left"), s = Y(t, "classes", 19, () => ({
		root: "",
		label: "",
		value: "",
		color: ""
	})), c = Y(t, "props", 19, () => ({
		root: {},
		label: {},
		value: {},
		color: {}
	})), l = /* @__PURE__ */ q(t, gS), u = x1(), d = /* @__PURE__ */ N(() => t.seriesKey == null ? void 0 : u.tooltip.series.find((e) => e.key === t.seriesKey)), f = /* @__PURE__ */ N(() => t.seriesKey == null ? !0 : u.series.series.some((e) => e.key === t.seriesKey) ? u.series.isVisible(t.seriesKey) : u.series.selectedKeys.isEmpty() || u.series.selectedKeys.isSelected(t.seriesKey)), p = /* @__PURE__ */ N(() => t.label ?? I(d)?.label ?? t.seriesKey), m = /* @__PURE__ */ N(() => t.value === void 0 ? I(d)?.value : t.value), h = /* @__PURE__ */ N(() => t.color ?? I(d)?.color), g = /* @__PURE__ */ P(void 0), _ = /* @__PURE__ */ P(void 0), v = /* @__PURE__ */ P(void 0), y = /* @__PURE__ */ P(void 0);
	ur(() => {
		n(I(g));
	}), ur(() => {
		r(I(_));
	}), ur(() => {
		i(I(v));
	}), ur(() => {
		a(I(y));
	});
	var b = V(), x = L(b), S = (e) => {
		var n = vS(), r = (e) => {
			t.seriesKey != null && (u.series.highlightKey = t.seriesKey), t.onpointerenter?.(e);
		}, i = (e) => {
			t.seriesKey != null && (u.series.highlightKey = null), t.onpointerleave?.(e);
		};
		kc(n, (e, t) => ({
			...c().root,
			class: e,
			"data-highlighted": t,
			...l,
			onpointerenter: r,
			onpointerleave: i
		}), [() => G("lc-tooltip-item-root", s().root, t.class, c().root?.class), () => t.seriesKey == null ? void 0 : u.series.isHighlighted(t.seriesKey, !0)], void 0, void 0, "svelte-ytd3mj");
		var a = ta(n);
		kc(a, (e) => ({
			...c().label,
			class: e
		}), [() => G("lc-tooltip-item-label", "label", s().label, c().label?.class)], void 0, void 0, "svelte-ytd3mj");
		var d = ta(a), f = (e) => {
			var t = _S();
			kc(t, (e) => ({
				...c().color,
				class: e,
				[Nc]: { "--color": I(h) }
			}), [() => G("lc-tooltip-item-color", "color", s().color, c().color?.class)], void 0, void 0, "svelte-ytd3mj"), tl(t, (e) => F(y, e), () => I(y)), H(e, t);
		};
		W(d, (e) => {
			I(h) && e(f);
		});
		var b = R(d, 2), x = (e) => {
			var t = V();
			U(L(t), () => I(p)), H(e, t);
		}, S = (e) => {
			var t = Do();
			gr(() => Io(t, I(p))), H(e, t);
		};
		W(b, (e) => {
			typeof I(p) == "function" ? e(x) : e(S, -1);
		}), _e(a), tl(a, (e) => F(_, e), () => I(_));
		var C = R(a, 2);
		kc(C, (e) => ({
			...c().value,
			class: e,
			"data-align": o()
		}), [() => G("lc-tooltip-item-value", "value", s().value, c().value?.class)], void 0, void 0, "svelte-ytd3mj");
		var w = ta(C), T = (e) => {
			var n = V();
			U(L(n), () => t.children), H(e, n);
		}, E = (e) => {
			var n = Do();
			gr((e) => Io(n, e), [() => t.format ? tm(I(m), b1(t.format)) : I(m)]), H(e, n);
		};
		W(w, (e) => {
			t.children ? e(T) : e(E, -1);
		}), _e(C), tl(C, (e) => F(v, e), () => I(v)), _e(n), tl(n, (e) => F(g, e), () => I(g)), H(e, n);
	};
	W(x, (e) => {
		I(f) && e(S);
	}), H(e, b), j();
}
var gS, _S, vS, yS = t((() => {
	z(), B(), X(), hm(), ys(), D1(), gS = /* @__PURE__ */ new Set([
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
	]), _S = /* @__PURE__ */ wo("<div></div>"), vS = /* @__PURE__ */ wo("<div><div><!> <!></div> <div><!></div></div>");
}));
// node_modules/layerchart/dist/components/tooltip/TooltipList.svelte
function bS(e, t) {
	A(t, !0);
	let n = Y(t, "ref", 15), r = /* @__PURE__ */ q(t, xS), i = /* @__PURE__ */ P(void 0);
	ur(() => {
		n(I(i));
	});
	var a = SS();
	kc(a, (e) => ({
		class: e,
		...r
	}), [() => G("lc-tooltip-list", t.class)], void 0, void 0, "svelte-10s3jfe"), U(ta(a), () => t.children ?? He), _e(a), tl(a, (e) => F(i, e), () => I(i)), H(e, a), j();
}
var xS, SS, CS = t((() => {
	z(), B(), X(), ys(), xS = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref",
		"class",
		"children"
	]), SS = /* @__PURE__ */ wo("<div><!></div>");
}));
// node_modules/layerchart/dist/components/tooltip/TooltipSeparator.svelte
function wS(e, t) {
	A(t, !0);
	let n = Y(t, "ref", 15), r = /* @__PURE__ */ q(t, TS), i = /* @__PURE__ */ P(void 0);
	ur(() => {
		n(I(i));
	});
	var a = ES();
	kc(a, (e) => ({
		class: e,
		...r
	}), [() => G("lc-tooltip-separator", t.class)], void 0, void 0, "svelte-rriep1"), U(ta(a), () => t.children ?? He), _e(a), tl(a, (e) => F(i, e), () => I(i)), H(e, a), j();
}
var TS, ES, DS = t((() => {
	z(), B(), X(), ys(), TS = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref",
		"class",
		"children"
	]), ES = /* @__PURE__ */ wo("<div><!></div>");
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
	A(t, !0);
	let n = Y(t, "classes", 19, () => ({})), r = Y(t, "contained", 3, "container"), i = Y(t, "fadeDuration", 3, 100), a = Y(t, "motion", 3, "spring"), o = Y(t, "pointerEvents", 3, !1), s = Y(t, "portal", 3, !0), c = Y(t, "variant", 3, "default"), l = Y(t, "facetAll", 3, !1), u = Y(t, "x", 3, "pointer"), d = Y(t, "y", 3, "pointer"), f = Y(t, "rootRef", 15), p = Y(t, "props", 19, () => ({
		root: {},
		container: {},
		content: {}
	})), m = /* @__PURE__ */ P(void 0);
	ur(() => {
		f(I(m));
	});
	let h = x1(), g = /* @__PURE__ */ N(() => t.anchor === void 0 && (h.tooltip.pointerType === "touch" || h.tooltip.pointerType === "pen") && (u() === "pointer" && d() === "pointer" || l())), _ = /* @__PURE__ */ N(() => t.anchor ?? (I(g) ? "bottom" : "top-left")), v = /* @__PURE__ */ N(() => t.xOffset ?? (I(g) ? 0 : u() === "pointer" || l() ? 10 : 0)), y = /* @__PURE__ */ N(() => t.yOffset ?? (I(g) ? 32 : d() === "pointer" || l() ? 10 : 0)), b = /* @__PURE__ */ N(() => t.data ?? h.tooltip.data), x = /* @__PURE__ */ P(null), S = /* @__PURE__ */ P(null);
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
	function E(e) {
		let t = window.visualViewport;
		return t ? new DOMRect(e.x + window.scrollX - (t.pageLeft - t.offsetLeft), e.y + window.scrollY - (t.pageTop - t.offsetTop), e.width, e.height) : e;
	}
	function D() {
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
	let O = /* @__PURE__ */ N(() => typeof s() == "boolean" ? s() : s()?.enabled !== !1), k = Ao((e) => {
		let t = io(window, "scroll", e, {
			capture: !0,
			passive: !0
		}), n = io(window, "resize", e, { passive: !0 }), r = window.visualViewport, i = r ? io(r, "scroll", e, { passive: !0 }) : void 0, a = r ? io(r, "resize", e, { passive: !0 }) : void 0;
		return () => {
			t(), n(), i?.(), a?.();
		};
	}), ee = /* @__PURE__ */ N(() => {
		if (!I(b) || I(x) === null || I(S) === null) return {
			x: null,
			y: null
		};
		(I(O) || r() === "window") && k();
		let e = I(O) ? h.containerRef?.getBoundingClientRect() : null, t = e ? E(e) : null;
		if (I(O) && !t) return {
			x: null,
			y: null
		};
		let n = D(), i = u() === "data" || d() === "data" ? a2(h, I(b)) : null, a = typeof u() == "number" ? u() : u() === "data" ? i.x : h.tooltip.x, o = "start";
		switch (I(_)) {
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
		switch (I(_)) {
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
			top: C(s, c, I(y), I(S)),
			left: C(a, o, I(v), I(x)),
			bottom: 0,
			right: 0
		};
		if (l.bottom = l.top + I(S), l.right = l.left + I(x), r() === "container") {
			if (I(O) && t) {
				let [e, r] = T(h.padding.left, t.width, n.left - t.left, n.right - t.left, I(x)), [i, f] = T(I(g) ? n.top - t.top : h.padding.top, t.height, n.top - t.top, n.bottom - t.top, I(S));
				typeof u() != "number" && ((o === "start" || o === "center") && l.right > r && (l.left = C(a, "end", I(v), I(x))), (o === "end" || o === "center") && l.left < e && (l.left = C(a, "start", I(v), I(x))), l.left = w(l.left, e, r - I(x))), l.right = l.left + I(x), typeof d() != "number" && ((c === "start" || c === "center") && l.bottom > f && (l.top = C(s, "end", I(y), I(S))), (c === "end" || c === "center") && l.top < i && (l.top = C(s, "start", I(y), I(S))), l.top = w(l.top, i, f - I(S))), l.bottom = l.top + I(S);
			} else typeof u() != "number" && ((o === "start" || o === "center") && l.right > h.containerWidth && (l.left = C(a, "end", I(v), I(x))), (o === "end" || o === "center") && l.left < h.padding.left && (l.left = C(a, "start", I(v), I(x))), l.left = w(l.left, h.padding.left, h.containerWidth - I(x))), l.right = l.left + I(x), typeof d() != "number" && ((c === "start" || c === "center") && l.bottom > h.containerHeight && (l.top = C(s, "end", I(y), I(S))), (c === "end" || c === "center") && l.top < h.padding.top && (l.top = C(s, "start", I(y), I(S))), l.top = w(l.top, h.padding.top, h.containerHeight - I(S))), l.bottom = l.top + I(S);
		} else if (r() === "window") {
			if (I(O) && t) typeof u() != "number" && ((o === "start" || o === "center") && t.left + l.right > n.right && (l.left = C(a, "end", I(v), I(x))), (o === "end" || o === "center") && t.left + l.left < n.left && (l.left = C(a, "start", I(v), I(x))), l.left = w(l.left, n.left - t.left, n.right - t.left - I(x))), l.right = l.left + I(x), typeof d() != "number" && ((c === "start" || c === "center") && t.top + l.bottom > n.bottom && (l.top = C(s, "end", I(y), I(S))), (c === "end" || c === "center") && t.top + l.top < n.top && (l.top = C(s, "start", I(y), I(S))), l.top = w(l.top, n.top - t.top, n.bottom - t.top - I(S))), l.bottom = l.top + I(S);
			else if (I(m)?.parentElement) {
				let e = E(I(m).parentElement.getBoundingClientRect());
				typeof u() != "number" && ((o === "start" || o === "center") && e.left + l.right > n.right && (l.left = C(a, "end", I(v), I(x))), (o === "end" || o === "center") && e.left + l.left < n.left && (l.left = C(a, "start", I(v), I(x))), l.left = w(l.left, n.left - e.left, n.right - e.left - I(x))), l.right = l.left + I(x), typeof d() != "number" && ((c === "start" || c === "center") && e.top + l.bottom > n.bottom && (l.top = C(s, "end", I(y), I(S))), (c === "end" || c === "center") && e.top + l.top < n.top && (l.top = C(s, "start", I(y), I(S))), l.top = w(l.top, n.top - e.top, n.bottom - e.top - I(S))), l.bottom = l.top + I(S);
			}
		}
		let f = I(O) && t ? t.left : 0, p = I(O) && t ? t.top : 0;
		return {
			x: l.left + f,
			y: l.top + p
		};
	}), te = !1, ne = R_(null, () => I(ee).x, a(), { instant: () => !te }), re = R_(null, () => I(ee).y, a(), { instant: () => !te });
	cr(() => {
		te = !!I(b) && !h.tooltip.suppressed;
	}), cr(() => {
		h.tooltip.data || (h.tooltip.isHoveringTooltipContent = !1);
	});
	var ie = V(), ae = L(ie), oe = (e) => {
		var f = V();
		Ps(L(f), 17, () => h.facet.panels, (e) => e.key, (e, f) => {
			let m = /* @__PURE__ */ N(() => o2(h, I(f), h.tooltip.data));
			var g = V(), _ = L(g), v = (e) => {
				{
					let f = /* @__PURE__ */ N(() => u() === "pointer" ? "data" : u()), h = /* @__PURE__ */ N(() => d() === "pointer" ? "data" : d());
					MS(e, {
						get data() {
							return I(m);
						},
						get x() {
							return I(f);
						},
						get y() {
							return I(h);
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
			W(_, (e) => {
				I(m) && e(v);
			}), H(e, g);
		}), H(e, f);
	}, se = (e) => {
		var r = PS(), a = () => {
			h.tooltip.isHoveringTooltipContent = !0;
		}, l = (e) => {
			h.tooltip.isHoveringTooltipContent = !1, h.tooltip.hide(e);
		};
		kc(r, (e) => ({
			...p().root,
			class: e,
			onpointerenter: a,
			onpointerleave: l,
			[Mc]: {
				disablePointerEvents: o() === !1,
				portaled: I(O)
			},
			[Nc]: {
				top: `${re.current ?? ""}px`,
				left: `${ne.current ?? ""}px`
			}
		}), [() => G("lc-tooltip-root", n().root, p().root?.class)], void 0, void 0, "svelte-crp5m6");
		var u = ta(r);
		kc(u, (e) => ({
			...p().container,
			class: e,
			"data-variant": c()
		}), [() => G("lc-tooltip-container", n().container, p().container?.class, t.class)], void 0, void 0, "svelte-crp5m6");
		var d = ta(u), f = (e) => {
			var r = NS();
			kc(r, (e) => ({
				...p().content,
				class: e
			}), [() => G("lc-tooltip-content", n().content)], void 0, void 0, "svelte-crp5m6"), U(ta(r), () => t.children, () => ({ data: I(b) })), _e(r), H(e, r);
		};
		W(d, (e) => {
			t.children && e(f);
		}), _e(u), _e(r), lc(r, (e, t) => AS?.(e, t), s), pr(() => Xc(r, "clientWidth", (e) => F(x, e))), pr(() => Xc(r, "clientHeight", (e) => F(S, e))), tl(r, (e) => F(m, e), () => I(m)), tc(3, r, () => Q1, () => ({ duration: i() })), H(e, r);
	};
	W(ae, (e) => {
		l() && h.facet.enabled && t.data === void 0 ? e(oe) : I(b) && !h.tooltip.suppressed && e(se, 1);
	}), H(e, ie), j();
}
var NS, PS, FS = t((() => {
	z(), B(), X(), t0(), w_(), __(), ys(), jS(), s2(), D1(), J_(), FS(), NS = /* @__PURE__ */ wo("<div><!></div>"), PS = /* @__PURE__ */ wo("<div><div><!></div></div>");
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
X(), $o(), uu(), s2(), n1(), g1();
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
	let r = ql(t), i = Kl(t), a = e(n);
	return i === r || typeof a != "number" ? 0 : (a - r) / (i - r);
}
function qS(e, t, n) {
	let r = ql(t);
	return d1(e, r + n * (Kl(t) - r));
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
	cr(() => t()?.join(e.id)), cr(() => {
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
	}), cr(() => {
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
	}), cr(() => {
		let r = t(), i = r?.seriesOptions;
		if (!r || !i?.highlight || !WS(n()?.subscribe, "series")) return;
		let a = r.series;
		a.highlightSource !== e.id && Ei(() => {
			e.series.highlightKey !== a.highlightKey && e.series.setHighlight(a.highlightKey, a.highlightSource ?? r.id);
		});
	}), cr(() => {
		let r = t(), i = r?.seriesOptions;
		if (!r || !i?.visibility || !WS(n()?.publish, "series")) return;
		let a = HS(e), o = a.filter((t) => !US(e, t));
		Ei(() => {
			let t = r.series.hiddenKeys;
			r.setHidden([...t.filter((e) => !a.includes(e)), ...o], e.id);
		});
	}), cr(() => {
		let r = t(), i = r?.seriesOptions;
		if (!r || !i?.visibility || !WS(n()?.subscribe, "series")) return;
		let a = r.series;
		if (a.visibilitySource === e.id) return;
		let o = HS(e), s = o.filter((e) => !a.hiddenKeys.includes(e)), c = s.length === o.length ? [] : s;
		Ei(() => {
			let t = e.series.selectedKeys;
			BS(t.current, c) || (t.current = c);
		});
	}), cr(() => {
		let n = t();
		if (n) return () => {
			n.pointer.source === e.id && n.clearPointer(), n.brush.source === e.id && n.clearBrush(), n.domain.source === e.id && n.clearDomain(), n.series.highlightSource === e.id && n.clearHighlight();
		};
	});
	let r = !1;
	cr(() => {
		let i = t(), a = i?.domainOptions;
		if (!i || !a || !WS(n()?.subscribe, "domain")) return;
		let o = i.domain;
		o.source !== e.id && (Ei(() => {
			e.brushXDomain = void 0, e.brushYDomain = void 0;
		}), Ei(() => e.transformState?.mode === "domain") ? Ei(() => {
			o.active ? (r = !0, e.zoomToBrush({
				x: o.x ?? [null, null],
				y: o.y ?? [null, null]
			}, a.axis)) : r && (r = !1, e.transform.reset());
		}) : (e.groupXDomain = a.axis === "y" ? void 0 : o.x, e.groupYDomain = a.axis === "x" ? void 0 : o.y));
	}), cr(() => {
		let r = t(), i = r?.domainOptions;
		if (!r || !i || !WS(n()?.publish, "domain") || e.transformState?.mode !== "domain") return;
		let a = i.axis === "y" ? void 0 : e._transformTargetXDomain, o = i.axis === "x" ? void 0 : e._transformTargetYDomain;
		Ei(() => {
			let t = r.domain;
			e.transform.targetScale === 1 ? t.active && t.source === e.id && r.clearDomain(e.id) : Q_(a?.[0], t.x?.[0]) && Q_(a?.[1], t.x?.[1]) && Q_(o?.[0], t.y?.[0]) && Q_(o?.[1], t.y?.[1]) || r.setDomain({
				x: a,
				y: o,
				source: e.id
			});
		});
	}), cr(() => {
		let r = t(), i = r?.brushOptions, a = e.brushState;
		if (!r || !i || !a || !WS(n()?.subscribe, "brush")) return;
		let o = r.brush;
		o.source !== e.id && Ei(() => {
			o.active ? a.move({
				...i.axis === "y" ? null : { x: o.x },
				...i.axis === "x" ? null : { y: o.y }
			}) : a.reset();
		});
	}), cr(() => {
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
$o();
var [XS, ZS, QS] = ht();
function $S() {
	return QS() ? XS() : void 0;
}
// node_modules/layerchart/dist/contexts/canvas.js
$o();
var [eC, tC, nC] = ht(), rC = {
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
Nh(), Ty();
var sC = "    ";
function cC(e) {
	Object.entries(e).forEach(([e, t]) => {
		console.log(`${sC}${e}:`, t);
	});
}
function lC(e) {
	let { r: t, g: n, b: r, opacity: i } = Dm(e);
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
X();
var _C = class {
	_propsGetter;
	_dimensionsGetter;
	#e = /* @__PURE__ */ N(() => this._propsGetter());
	get props() {
		return I(this.#e);
	}
	set props(e) {
		F(this.#e, e);
	}
	#t = /* @__PURE__ */ P(100);
	get chartWidth() {
		return I(this.#t);
	}
	set chartWidth(e) {
		F(this.#t, e, !0);
	}
	#n = /* @__PURE__ */ P(100);
	get chartHeight() {
		return I(this.#n);
	}
	set chartHeight(e) {
		F(this.#n, e, !0);
	}
	#r = /* @__PURE__ */ P(null);
	get transformState() {
		return I(this.#r);
	}
	set transformState(e) {
		F(this.#r, e, !0);
	}
	#i = /* @__PURE__ */ P(Wi({
		rotation: !1,
		scale: !0,
		translate: !0
	}));
	get transformApply() {
		return I(this.#i);
	}
	set transformApply(e) {
		F(this.#i, e, !0);
	}
	#a = /* @__PURE__ */ N(() => this.#s(!0));
	get projection() {
		return I(this.#a);
	}
	set projection(e) {
		F(this.#a, e);
	}
	#o = /* @__PURE__ */ N(() => this.#s(!1));
	get untransformedProjection() {
		return I(this.#o);
	}
	set untransformedProjection(e) {
		F(this.#o, e);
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
	#c = /* @__PURE__ */ N(() => this.props.fixedAspectRatio ? [100, 100 / this.props.fixedAspectRatio] : [this._dimensionsGetter?.().width ?? this.chartWidth, this._dimensionsGetter?.().height ?? this.chartHeight]);
	get fitSizeRange() {
		return I(this.#c);
	}
	set fitSizeRange(e) {
		F(this.#c, e);
	}
};
X(), s_(), hm(), g1(), n1();
function vC(e, t) {
	return JSON.stringify([e ?? null, t ?? null]);
}
var yC = class {
	#e;
	#t = /* @__PURE__ */ N(() => this.#e());
	constructor(e) {
		this.#e = e;
	}
	#n = /* @__PURE__ */ N(() => h1(I(this.#t).props.fx));
	get x() {
		return I(this.#n);
	}
	set x(e) {
		F(this.#n, e);
	}
	#r = /* @__PURE__ */ N(() => h1(I(this.#t).props.fy));
	get y() {
		return I(this.#r);
	}
	set y(e) {
		F(this.#r, e);
	}
	#i = /* @__PURE__ */ N(() => xC(X_(I(this.#t).data), this.x, I(this.#t).props.fxDomain));
	get xDomain() {
		return I(this.#i);
	}
	set xDomain(e) {
		F(this.#i, e);
	}
	#a = /* @__PURE__ */ N(() => xC(X_(I(this.#t).data), this.y, I(this.#t).props.fyDomain));
	get yDomain() {
		return I(this.#a);
	}
	set yDomain(e) {
		F(this.#a, e);
	}
	#o = /* @__PURE__ */ N(() => this.xDomain.length > 0 || this.yDomain.length > 0);
	get enabled() {
		return I(this.#o);
	}
	set enabled(e) {
		F(this.#o, e);
	}
	tooltipLabel(e) {
		let t = I(this.#t).props.facet?.tooltip ?? !0;
		if (t === !1) return;
		if (typeof t == "function") return t(e) ?? void 0;
		let n = [this.x?.(e), this.y?.(e)].filter((e) => e != null);
		if (n.length) return n.length === 1 ? n[0] : n.join(" · ");
	}
	#s = /* @__PURE__ */ N(() => bC(this.xDomain, I(this.#t).plot.width, I(this.#t).props.facet?.paddingX ?? I(this.#t).props.facet?.padding ?? .1));
	get xScale() {
		return I(this.#s);
	}
	set xScale(e) {
		F(this.#s, e);
	}
	#c = /* @__PURE__ */ N(() => bC(this.yDomain, I(this.#t).plot.height, I(this.#t).props.facet?.paddingY ?? I(this.#t).props.facet?.padding ?? .1));
	get yScale() {
		return I(this.#c);
	}
	set yScale(e) {
		F(this.#c, e);
	}
	#l = /* @__PURE__ */ N(() => this.xScale ? this.xScale.bandwidth() : I(this.#t).plot.width);
	get width() {
		return I(this.#l);
	}
	set width(e) {
		F(this.#l, e);
	}
	#u = /* @__PURE__ */ N(() => this.yScale ? this.yScale.bandwidth() : I(this.#t).plot.height);
	get height() {
		return I(this.#u);
	}
	set height(e) {
		F(this.#u, e);
	}
	#d = /* @__PURE__ */ N(() => {
		let e = this.xDomain.length ? this.xDomain : [void 0], t = this.yDomain.length ? this.yDomain : [void 0], n = X_(I(this.#t).data), r = /* @__PURE__ */ new Map();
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
		return I(this.#d);
	}
	set panels(e) {
		F(this.#d, e);
	}
	panelAt(e, t) {
		return this.panels.find((n) => e >= n.x && e <= n.x + n.width && t >= n.y && t <= n.y + n.height);
	}
};
function bC(e, t, n) {
	return e.length === 0 ? null : Pg().domain(e).range([0, t]).paddingInner(e.length > 1 ? n : 0).paddingOuter(0);
}
function xC(e, t, n) {
	return n ? [...n] : t ? ju(e.map(t)) : [];
}
X(), w_();
var SC = class {
	width(e) {
		return new S_(`(min-width: ${e}px)`);
	}
	height(e) {
		return new S_(`(min-height: ${e}px)`);
	}
	smScreen = this.width(640);
	mdScreen = this.width(768);
	lgScreen = this.width(1024);
	xlScreen = this.width(1280);
	xxlScreen = this.width(1536);
	screen = new S_("screen and (min-width: 0)");
	print = new S_("print and (min-width: 0)");
	dark = new S_("(prefers-color-scheme: dark)");
	light = new S_("(prefers-color-scheme: light)");
	motion = new S_("(prefers-reduced-motion: no-preference)");
	motionReduce = new S_("(prefers-reduced-motion: reduce)");
	landscape = new S_("(orientation: landscape)");
	portrait = new S_("(orientation: portrait)");
};
X(), hm(), X(), w_();
var CC = class {
	#e;
	current;
	constructor(e) {
		this.#e = e ?? [], this.current = new f_(e ?? []);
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
X();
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
X(), X(), uu(), O5(), s_(), n1();
var TC = "";
function EC(e, t) {
	c5(e, t);
	for (let t of e) for (let e of t) Math.abs(e[0] - 1) < 1e-9 && (e[0] = 1), Math.abs(e[1] - 1) < 1e-9 && (e[1] = 1);
}
var DC = class e {
	_getSeries;
	_getStackConfig;
	#e = /* @__PURE__ */ N(() => this._getSeries());
	#t = /* @__PURE__ */ N(() => this._getStackConfig());
	selectedKeys;
	#n = /* @__PURE__ */ P(null);
	get highlightKey() {
		return I(this.#n);
	}
	set highlightKey(e) {
		this.setHighlight(e);
	}
	#r = /* @__PURE__ */ P(null);
	get highlightSource() {
		return I(this.#r);
	}
	set highlightSource(e) {
		F(this.#r, e, !0);
	}
	setHighlight(e, t = null) {
		F(this.#n, this.isDefaultSeries && I(this.#e).some((t) => t.key === e) ? null : e, !0), this.highlightSource = t, this.onHighlightChange?.();
	}
	onHighlightChange;
	constructor(t, n) {
		this._getSeries = t, this._getStackConfig = n ?? (() => null);
		let r = e.#i(t());
		this.selectedKeys = new wC({ initial: r ?? void 0 }), cr(() => {
			let t = e.#i(I(this.#e));
			t && (this.selectedKeys.current = t);
		});
	}
	static #i(e) {
		return e.some((e) => e.selected === !1) ? e.filter((e) => e.selected !== !1).map((e) => e.key) : null;
	}
	get stacksByCategory() {
		return I(this.#t)?.seriesBy != null;
	}
	get stackLayout() {
		return I(this.#t)?.layout ?? null;
	}
	isStackTop(e, t) {
		let n = I(this.#t), r = n?.seriesBy ? I(this.#o) : this.visibleSeries.map((e) => e.key), i = n?.seriesBy ? n.seriesBy(t) : e, a = this.#u(i, t);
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
		let e = I(this.#t);
		if (!e) return [];
		let t = Y_(e.keyBy), n = this.visibleSeries, r = new au();
		for (let i of n) {
			if (!i.data) continue;
			let n = Y_(i.value ?? e.valueAccessor ?? i.key);
			for (let e of i.data) {
				let a = t(e);
				r.has(a) || r.set(a, { __key: a }), r.get(a)[i.key] = n(e) ?? 0;
			}
		}
		for (let e of r.values()) for (let t of n) t.key in e || (e[t.key] = 0);
		return Array.from(r.values());
	}
	#o = /* @__PURE__ */ N(() => {
		let e = I(this.#t)?.seriesKeys;
		return e ? this.selectedKeys.isEmpty() ? e : e.filter((e) => this.selectedKeys.isSelected(e)) : [];
	});
	#s(e) {
		let t = I(this.#t), n = Y_(t.keyBy), r = Y_(t.valueAccessor), i = t.seriesBy, a = new au();
		for (let t of e) {
			let e = n(t), o = a.get(e);
			o || (o = { __key: e }, a.set(e, o)), o[i(t)] = r(t) ?? 0;
		}
		return Array.from(a.values());
	}
	#c(e) {
		let t = I(this.#t);
		if (!t) return null;
		let n = t.layout === "stackExpand" ? EC : t.layout === "stackDiverging" ? l5 : r5;
		if (t.seriesBy) {
			let r = I(this.#o), i = e ?? t.data ?? [];
			if (r.length === 0 || i.length === 0) return null;
			let a = this.#s(i), o = s5().keys(r).value((e, t) => e[t] ?? 0).offset(n)(a), s = new au();
			for (let e = 0; e < a.length; e++) {
				let t = /* @__PURE__ */ new Map();
				for (let n = 0; n < r.length; n++) t.set(r[n], o[n][e]);
				s.set(a[e].__key, t);
			}
			return s;
		}
		let r = this.visibleSeries.map((e) => e.key), i = this.visibleSeries.some((e) => e.data != null), a = e ?? (i ? this.#a() : t.data ?? []);
		if (r.length === 0 || a.length === 0) return null;
		let o = Y_(t.keyBy), s = s5().keys(r).value((e, n) => {
			if (i) return e[n] ?? 0;
			let r = I(this.#e).find((e) => e.key === n);
			return Y_(r.value ?? t.valueAccessor ?? r.key)(e) ?? 0;
		}).offset(n)(a), c = new au();
		for (let e = 0; e < a.length; e++) {
			let t = a[e], n = i ? t.__key : o(t), l = /* @__PURE__ */ new Map();
			for (let t = 0; t < r.length; t++) l.set(r[t], s[t][e]);
			c.set(n, l);
		}
		return c;
	}
	#l = /* @__PURE__ */ N(() => {
		let e = I(this.#t);
		if (!e) return null;
		let t = e.groupBy;
		if (!t) {
			let e = this.#c();
			return e && /* @__PURE__ */ new Map([[TC, e]]);
		}
		let n = this.visibleSeries.some((e) => e.data != null) ? this.#a() : e.data ?? [], r = /* @__PURE__ */ new Map();
		for (let [e, i] of Rl(n, t)) {
			let t = this.#c(i);
			t && r.set(e, t);
		}
		return r.size > 0 ? r : null;
	});
	getStackValue(e, t) {
		let n = I(this.#t);
		return this.#u(n?.seriesBy ? n.seriesBy(t) : e, t);
	}
	getStackValueAt(e, t) {
		return I(this.#l)?.get(TC)?.get(t)?.get(e) ?? null;
	}
	#u(e, t) {
		if (!I(this.#l) || !I(this.#t)) return null;
		let n = I(this.#t), r = n.groupBy ? n.groupBy(t) : TC, i = Y_(n.keyBy)(t);
		return I(this.#l).get(r)?.get(i)?.get(e) ?? null;
	}
	getStackedValues(e) {
		let t = I(this.#l), n = I(this.#t);
		if (!t || !n) return [];
		let r = Y_(n.keyBy), i = n.groupBy, a = n.seriesBy ? I(this.#o) : this.visibleSeries.map((e) => e.key), o = [];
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
		return I(this.#e);
	}
	valueAccessor(e) {
		let t = e == null ? void 0 : I(this.#e).find((t) => t.key === e);
		return t?.value ?? (t?.data ? void 0 : t?.key);
	}
	get visibleSeries() {
		return I(this.#e).filter((e) => this.isVisible(e.key));
	}
	isVisible(e) {
		return this.isDefaultSeries ? !0 : this.selectedKeys.isEmpty() || this.selectedKeys.isSelected(e);
	}
	get isDefaultSeries() {
		return I(this.#e).length === 0 || I(this.#e).length === 1 && I(this.#e)[0].key === "default";
	}
	isHighlighted(e, t = !1) {
		return I(this.#n) === null ? t : I(this.#n) === e;
	}
	get allSeriesData() {
		return I(this.#e).flatMap((e) => e.data?.map((t) => ({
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
	#d = /* @__PURE__ */ N(() => {
		if (this.isDefaultSeries) return null;
		let e = I(this.#e).filter((e) => e.color != null);
		return e.length === 0 ? null : Ng().domain(e.map((e) => e.key)).range(e.map((e) => e.color)).unknown(void 0);
	});
	get cScale() {
		return I(this.#d);
	}
	set cScale(e) {
		F(this.#d, e);
	}
	get allSeriesColors() {
		return I(this.#e).map((e) => e.color).filter((e) => e != null);
	}
};
X(), $o(), s_(), uu(), hm(), g1(), n1(), X1(), k0(), tv(), c0(), J_();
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
var MC = 150, NC = [], [PC, FC, IC] = ht();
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
	#e = /* @__PURE__ */ P();
	get brushXDomain() {
		return I(this.#e);
	}
	set brushXDomain(e) {
		F(this.#e, e, !0);
	}
	#t = /* @__PURE__ */ P();
	get brushYDomain() {
		return I(this.#t);
	}
	set brushYDomain(e) {
		F(this.#t, e, !0);
	}
	#n = /* @__PURE__ */ P();
	get groupXDomain() {
		return I(this.#n);
	}
	set groupXDomain(e) {
		F(this.#n, e, !0);
	}
	#r = /* @__PURE__ */ P();
	get groupYDomain() {
		return I(this.#r);
	}
	set groupYDomain(e) {
		F(this.#r, e, !0);
	}
	geoState;
	#i = /* @__PURE__ */ P(null);
	get transformState() {
		return I(this.#i);
	}
	set transformState(e) {
		F(this.#i, e, !0);
	}
	#a = /* @__PURE__ */ P();
	#o = /* @__PURE__ */ P(null);
	get tooltipState() {
		return I(this.#o);
	}
	set tooltipState(e) {
		F(this.#o, e, !0);
	}
	#s = /* @__PURE__ */ P(null);
	get brushState() {
		return I(this.#s);
	}
	set brushState(e) {
		F(this.#s, e, !0);
	}
	seriesState;
	#c = /* @__PURE__ */ P(100);
	get _containerWidth() {
		return I(this.#c);
	}
	set _containerWidth(e) {
		F(this.#c, e, !0);
	}
	#l = /* @__PURE__ */ P(100);
	get _containerHeight() {
		return I(this.#l);
	}
	set _containerHeight(e) {
		F(this.#l, e, !0);
	}
	#u = /* @__PURE__ */ P(!1);
	get isMounted() {
		return I(this.#u);
	}
	set isMounted(e) {
		F(this.#u, e, !0);
	}
	#d = /* @__PURE__ */ P(!1);
	get isMeasured() {
		return I(this.#d);
	}
	set isMeasured(e) {
		F(this.#d, e, !0);
	}
	_markInfosRaw = [];
	#f = /* @__PURE__ */ P(0);
	get _markInfosVersion() {
		return I(this.#f);
	}
	set _markInfosVersion(e) {
		F(this.#f, e, !0);
	}
	#p = /* @__PURE__ */ P(0);
	get _markInfosPending() {
		return I(this.#p);
	}
	set _markInfosPending(e) {
		F(this.#p, e, !0);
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
		r && (r.deps && ur(() => {
			r.deps?.(), u?.invalidate();
		}), u.invalidate()), ur(() => () => {
			this._removeComponentNode(l), u?.invalidate();
		});
		let d = n0(), f = d != null && !LC(d());
		return !i || s || f || RC(Ei(i)) || cr(() => {
			let e = i();
			if (!RC(e)) return Ei(() => this._addMark(e, () => this._markInfosPending++));
		}), l;
	}
	_removeComponentNode(e) {
		if (e.parent) {
			let t = e.parent.children.indexOf(e);
			t >= 0 && e.parent.children.splice(t, 1);
		}
	}
	#m = /* @__PURE__ */ P();
	get containerRef() {
		return I(this.#m);
	}
	set containerRef(e) {
		F(this.#m, e, !0);
	}
	_xDomainMotion = null;
	_yDomainMotion = null;
	_xDomainIsDate = !1;
	_yDomainIsDate = !1;
	#h = /* @__PURE__ */ N(() => this.props.meta ?? {});
	get meta() {
		return I(this.#h);
	}
	set meta(e) {
		F(this.#h, e);
	}
	constructor(e, t) {
		this.props = e, t && (this.#ie = t), this.id = e.id ?? Symbol("Chart");
		let n = 0;
		cr(() => {
			let e = this._markInfosPending;
			e !== n && (n = e, Ei(() => this._markInfosVersion++));
		});
		let r = !1;
		ur(() => {
			let e = I(this.#se), t = I(this.#le);
			Ei(() => {
				let n = !r || !!this.transformState?.dragging;
				if (r = !!e, !e) return;
				!I(this.#ue) && e.motion && F(this.#ue, z_(t, e.motion));
				let i = I(this.#ue);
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
				data: t.some((e) => e.data != null) ? void 0 : X_(this.props.data),
				keyBy: n,
				valueAccessor: this.#Et,
				groupBy: I(this.#G),
				...this.cGroups ? {
					seriesBy: this.cKey,
					seriesKeys: this.cGroups ?? []
				} : null
			};
		}), cr(() => {
			this.isMounted = !0;
		}), cr(() => {
			this.geoState.chartWidth = this.width, this.geoState.chartHeight = this.height;
		}), cr(() => {
			this.transformState && (this.geoState.transformState = this.transformState);
		}), cr(() => {
			this.isMounted && this.props.onResize?.({
				width: this.width,
				height: this.height,
				containerWidth: this.containerWidth,
				containerHeight: this.containerHeight
			});
		}), cr(() => {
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
			let e = W_(i);
			this._xDomainMotion = z_([], e), this._yDomainMotion = z_([], e);
			let t = !1, n = !1;
			cr(() => {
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
			}), cr(() => {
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
	#g = /* @__PURE__ */ N(() => this.props.width ?? this._containerWidth);
	get containerWidth() {
		return I(this.#g);
	}
	set containerWidth(e) {
		F(this.#g, e);
	}
	#_ = /* @__PURE__ */ N(() => this.props.height ?? this._containerHeight);
	get containerHeight() {
		return I(this.#_);
	}
	set containerHeight(e) {
		F(this.#_, e);
	}
	#v = /* @__PURE__ */ N(() => {
		let e = this.props.data;
		return e != null && (!Array.isArray(e) || e.length > 0) ? e : this.seriesState?.visibleSeriesData?.length ? this.seriesState.visibleSeriesData : [];
	});
	#y = /* @__PURE__ */ N(() => {
		if (this.props.c != null) return;
		let e = X_(I(this.#v))[0];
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
	#b = /* @__PURE__ */ N(() => this.props.c ?? I(this.#y));
	get cChannel() {
		return I(this.#b);
	}
	set cChannel(e) {
		F(this.#b, e);
	}
	#x = /* @__PURE__ */ N(() => {
		if (this.props.c == null) return null;
		let e = this.props.series ?? [];
		if (e.length > 1 || e.length === 1 && e[0].key !== "default" || typeof this.props.c != "string") return null;
		let t = Array.isArray(this.cDomain) ? this.cDomain : null, n = t?.[0];
		return typeof n == "string" || typeof n == "boolean" ? t : null;
	});
	get cGroups() {
		return I(this.#x);
	}
	set cGroups(e) {
		F(this.#x, e);
	}
	#S = /* @__PURE__ */ N(() => {
		let e = this.props.seriesLayout ?? "auto";
		if (e !== "auto") return e;
		let t = X_(I(this.#v))[0];
		for (let e of [this.props.y, this.props.x]) if (Array.isArray(e) || e != null && t != null && Array.isArray(Y_(e)(t))) return "overlap";
		let n = this.props.series ?? [];
		return this.#Et == null && n.length === 0 ? "overlap" : n.length > 1 || this.cGroups != null ? "stackDiverging" : "overlap";
	});
	get seriesLayout() {
		return I(this.#S);
	}
	set seriesLayout(e) {
		F(this.#S, e);
	}
	#C = /* @__PURE__ */ N(() => {
		if (this.seriesState.stackLayout == null) return !1;
		let e = this._markInfos;
		return e.length === 0 ? !this.seriesLayoutAuto : e.some(({ info: e }) => this.#w(e));
	});
	get isStacked() {
		return I(this.#C);
	}
	set isStacked(e) {
		F(this.#C, e);
	}
	#w(e) {
		return !!e.stacks && (e.seriesKey != null || this.seriesState.stacksByCategory) && !(this.seriesLayoutAuto && e.data != null);
	}
	#T = /* @__PURE__ */ N(() => (this.props.seriesLayout ?? "auto") === "auto");
	get seriesLayoutAuto() {
		return I(this.#T);
	}
	set seriesLayoutAuto(e) {
		F(this.#T, e);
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
			y0: Y_(i[0]),
			y1: Y_(i[1])
		};
		let [a, o] = Array.isArray(this.config.y) ? this.config.y : [];
		return {
			y0: a === 0 ? (e) => this.y(e)[0] : () => this.props.yBaseline ?? ql(this.yScale.domain()),
			y1: i ? Y_(i) : o === 1 ? (e) => this.y(e)[1] : this.y
		};
	}
	stackedValue(e, t, n) {
		return e == null || !this.isStacked ? n : this.series.getStackValueAt(e, t)?.[1] ?? n;
	}
	#E = /* @__PURE__ */ N(() => this.cGroups ? (e) => this.c(e) : () => null);
	get cKey() {
		return I(this.#E);
	}
	set cKey(e) {
		F(this.#E, e);
	}
	#D = /* @__PURE__ */ N(() => {
		let e = I(this.#v), t = this.seriesState?.selectedKeys;
		return !this.cGroups || !t || t.isEmpty() || !Array.isArray(e) ? e : e.filter((e) => t.isSelected(this.c(e)));
	});
	get data() {
		return I(this.#D);
	}
	set data(e) {
		F(this.#D, e);
	}
	#O = /* @__PURE__ */ N(() => {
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
		return I(this.#O);
	}
	set flatData(e) {
		F(this.#O, e);
	}
	#k = /* @__PURE__ */ N(() => this.props.xScale ? this.props.xScale : this.props.xInterval ? i_() : this.props.bandPadding != null && this.valueAxis === "y" ? Pg().padding(this.props.bandPadding) : p1(this.brushXDomain ?? this.props.xDomain ?? this.groupXDomain, this.flatData, this.x));
	get _xScaleProp() {
		return I(this.#k);
	}
	set _xScaleProp(e) {
		F(this.#k, e);
	}
	#A = /* @__PURE__ */ N(() => this.props.yScale ? this.props.yScale : this.props.yInterval ? i_() : this.props.bandPadding != null && this.valueAxis === "x" ? Pg().padding(this.props.bandPadding) : p1(this.brushYDomain ?? this.props.yDomain ?? this.groupYDomain, this.flatData, this.y));
	get _yScaleProp() {
		return I(this.#A);
	}
	set _yScaleProp(e) {
		F(this.#A, e);
	}
	#j = /* @__PURE__ */ N(() => this.props.zScale ?? p1(this.props.zDomain, this.flatData, this.props.z));
	get _zScaleProp() {
		return I(this.#j);
	}
	set _zScaleProp(e) {
		F(this.#j, e);
	}
	#M = /* @__PURE__ */ N(() => this.props.rScale ?? e_());
	get _rScaleProp() {
		return I(this.#M);
	}
	set _rScaleProp(e) {
		F(this.#M, e);
	}
	#N = /* @__PURE__ */ N(() => this.props.xRange ? this.props.xRange : this.props.radial ? [0, 2 * Math.PI] : void 0);
	get xRangeProp() {
		return I(this.#N);
	}
	set xRangeProp(e) {
		F(this.#N, e);
	}
	#P = /* @__PURE__ */ N(() => this.props.yRange ?? (this.props.radial ? ({ height: e }) => [0, e / 2] : void 0));
	get yRangeProp() {
		return I(this.#P);
	}
	set yRangeProp(e) {
		F(this.#P, e);
	}
	#F = /* @__PURE__ */ N(() => {
		if (I(this.#Ne)?.mode === "domain" && (I(this.#Ne).axis === "x" || I(this.#Ne).axis === "both") && i1(this._xScaleProp) && this.width > 0) {
			let { scale: e, translate: t } = I(this.#Ne);
			return [t.x, t.x + this.width * e];
		}
		return this.xRangeProp;
	});
	get _xScaleRange() {
		return I(this.#F);
	}
	set _xScaleRange(e) {
		F(this.#F, e);
	}
	#I = /* @__PURE__ */ N(() => {
		if (I(this.#Ne)?.mode === "domain" && (I(this.#Ne).axis === "y" || I(this.#Ne).axis === "both") && i1(this._yScaleProp) && this.height > 0) {
			let { scale: e, translate: t } = I(this.#Ne);
			return [t.y, t.y + this.height * e];
		}
		return this.yRangeProp;
	});
	get _yScaleRange() {
		return I(this.#I);
	}
	set _yScaleRange(e) {
		F(this.#I, e);
	}
	#L = /* @__PURE__ */ N(() => !i1(this._yScaleProp) && !a1(this._yScaleProp));
	get yReverse() {
		return I(this.#L);
	}
	set yReverse(e) {
		F(this.#L, e);
	}
	resolveAccessor(e) {
		let t = e === "x" ? this.props.x : this.props.y;
		if (t) return h1(t);
		if (this.valueAxis === e && this.seriesState && !this.seriesState.isDefaultSeries) return Y_(this.seriesState.series.map((e) => e.value ?? e.key));
		let n = [];
		for (let { info: t } of this._markInfos) {
			let r = e === "x" ? t.x : t.y;
			typeof r == "string" && !n.includes(r) && n.push(r);
		}
		return n.length > 0 ? Y_(n.length === 1 ? n[0] : n) : h1(t);
	}
	#R = /* @__PURE__ */ N(() => this.resolveAccessor("x"));
	get x() {
		return I(this.#R);
	}
	set x(e) {
		F(this.#R, e);
	}
	#z = /* @__PURE__ */ N(() => this.resolveAccessor("y"));
	get y() {
		return I(this.#z);
	}
	set y(e) {
		F(this.#z, e);
	}
	#B = /* @__PURE__ */ N(() => h1(this.props.z));
	get z() {
		return I(this.#B);
	}
	set z(e) {
		F(this.#B, e);
	}
	#V = /* @__PURE__ */ N(() => h1(this.props.r));
	get r() {
		return I(this.#V);
	}
	set r(e) {
		F(this.#V, e);
	}
	#H = /* @__PURE__ */ N(() => Y_(this.cChannel));
	get c() {
		return I(this.#H);
	}
	set c(e) {
		F(this.#H, e);
	}
	#U = /* @__PURE__ */ N(() => h1(this.props.x1));
	get x1() {
		return I(this.#U);
	}
	set x1(e) {
		F(this.#U, e);
	}
	#W = /* @__PURE__ */ N(() => h1(this.props.y1));
	get y1() {
		return I(this.#W);
	}
	set y1(e) {
		F(this.#W, e);
	}
	#G = /* @__PURE__ */ N(() => {
		let e = this.facetState.enabled ? this.facetState : null, t = this.props.x1 == null ? this.props.y1 == null ? null : this.y1 : this.x1, n = this.valueAxis === "z" ? this.y : null;
		if (e || t || n) return (r) => JSON.stringify([
			e ? vC(e.x?.(r), e.y?.(r)) : null,
			t ? t(r) ?? null : null,
			n ? n(r) ?? null : null
		]);
	});
	#K = /* @__PURE__ */ N(() => oC(jt(this.props.extents ?? {})));
	get filteredExtents() {
		return I(this.#K);
	}
	set filteredExtents(e) {
		F(this.#K, e);
	}
	#q = /* @__PURE__ */ N(() => ({
		x: this.x,
		y: this.y,
		z: this.z,
		r: this.r
	}));
	get activeGetters() {
		return I(this.#q);
	}
	set activeGetters(e) {
		F(this.#q, e);
	}
	#J = /* @__PURE__ */ N(() => {
		let e = this.props.padding;
		if (e === "auto" || typeof e == "function") return kC;
		if (typeof e != "object" || !e) return AC;
		let t = kC.filter((t) => jC(e[t]));
		return t.length ? t : AC;
	});
	get autoPaddingSides() {
		return I(this.#J);
	}
	set autoPaddingSides(e) {
		F(this.#J, e);
	}
	#Y = /* @__PURE__ */ new Map();
	#X = /* @__PURE__ */ P(null);
	#Z;
	_reportAutoPadding(e, t) {
		let n = this.#Y.get(e);
		if (t) {
			if (n && kC.every((e) => n[e] === t[e])) return;
			this.#Y.set(e, { ...t });
		} else if (!this.#Y.delete(e)) return;
		clearTimeout(this.#Z);
		let r = this.#Q(), i = Ei(() => I(this.#X));
		!r || !i ? F(this.#X, r, !0) : (kC.some((e) => r[e] > i[e]) && F(this.#X, Object.fromEntries(kC.map((e) => [e, Math.max(i[e], r[e])])), !0), kC.some((e) => r[e] < i[e]) && (this.#Z = setTimeout(() => {
			F(this.#X, this.#Q(), !0);
		}, MC)));
	}
	#Q() {
		let e = [...this.#Y.values()];
		return e.length ? Object.fromEntries(kC.map((t) => [t, Math.max(0, ...e.map((e) => e[t]))])) : null;
	}
	#$ = /* @__PURE__ */ N(() => {
		let e = this.props.padding, t = !this.props.children, n = this.props.axis ?? !!t, r = !this.props.radial && n ? Z_({
			axis: n,
			legend: this.props.legend
		}) : void 0, i = this.autoPaddingSides;
		if (i !== AC) {
			let t = I(this.#X), n = typeof e == "object" ? e : {}, a = { ...OC };
			for (let o of kC) {
				let s = typeof e == "object" ? n[o] : e;
				if (!i.includes(o)) {
					a[o] = s ?? 0;
					continue;
				}
				let c = t?.[o] ?? r?.[o] ?? 0;
				o === "bottom" && t && this.props.legend && (c += Z_({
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
		return I(this.#$);
	}
	set padding(e) {
		F(this.#$, e);
	}
	#ee = /* @__PURE__ */ N(() => {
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
		return I(this.#ee);
	}
	set box(e) {
		F(this.#ee, e);
	}
	facetState;
	get facet() {
		return this.facetState;
	}
	#te = /* @__PURE__ */ N(() => this.facetState.enabled && this.tooltip.mode === "facet" && this.seriesState.isDefaultSeries);
	get facetBand() {
		return I(this.#te);
	}
	set facetBand(e) {
		F(this.#te, e);
	}
	#ne = /* @__PURE__ */ N(() => this.facetState.width);
	get width() {
		return I(this.#ne);
	}
	set width(e) {
		F(this.#ne, e);
	}
	#re = /* @__PURE__ */ N(() => this.facetState.height);
	get height() {
		return I(this.#re);
	}
	set height(e) {
		F(this.#re, e);
	}
	#ie = c2;
	#ae = /* @__PURE__ */ N(() => Y0(this.props.view === void 0 ? this.#ie.view : this.props.view));
	get view() {
		return I(this.#ae);
	}
	set view(e) {
		F(this.#ae, e);
	}
	#oe = /* @__PURE__ */ N(() => this.view?.type === "isometric" ? this.view.isometric : null);
	get isometric() {
		return I(this.#oe);
	}
	set isometric(e) {
		F(this.#oe, e);
	}
	#se = /* @__PURE__ */ N(() => this.view?.options ?? null);
	#ce = /* @__PURE__ */ N(() => !!this.view && !!this.props.transform?.mode && this.props.transform.mode !== "none" && (!this.props.geo?.projection || this.props.transform.mode === "canvas"));
	get viewTransform() {
		return I(this.#ce);
	}
	set viewTransform(e) {
		F(this.#ce, e);
	}
	get isometricTransform() {
		return this.viewTransform && !!this.isometric;
	}
	#le = /* @__PURE__ */ N(() => {
		let e = I(this.#se) ?? {}, t = this.view?.type === "isometric" ? {
			rotate: -45,
			tilt: O0
		} : gC;
		return {
			rotate: e.rotate ?? t.rotate,
			tilt: e.tilt ?? t.tilt
		};
	});
	#ue = /* @__PURE__ */ P(null);
	get viewAngles() {
		return I(this.#ue)?.current ?? I(this.#le);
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
	#de = /* @__PURE__ */ N(() => {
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
		let i = this.isometric, a = I(this.#de);
		return !i || !a ? n : i.isometricPivot({
			options: a,
			box: this.box,
			footprint: I(this.#fe),
			depthAt: (e) => this.#ye(e)
		}, e, t, n, r);
	}
	#fe = /* @__PURE__ */ N(() => this.props.radial ? "disc" : "rect");
	#pe = /* @__PURE__ */ N(() => {
		let e = I(this.#de);
		return !e || !this.isometric ? null : this.isometric.fitIsometricFloor(e, this.box.width, this.box.height, {
			footprint: I(this.#fe),
			depthAt: (e) => this.#ye(e)
		});
	});
	get isometricFloor() {
		return I(this.#pe);
	}
	set isometricFloor(e) {
		F(this.#pe, e);
	}
	#me = /* @__PURE__ */ N(() => {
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
	#he = /* @__PURE__ */ N(() => this.isometricFloor ?? I(this.#me) ?? {
		width: this.box.width,
		height: this.box.height
	});
	get plot() {
		return I(this.#he);
	}
	set plot(e) {
		F(this.#he, e);
	}
	#ge = /* @__PURE__ */ P(null);
	get _viewFloorMatrix() {
		return I(this.#ge);
	}
	set _viewFloorMatrix(e) {
		F(this.#ge, e, !0);
	}
	#_e = /* @__PURE__ */ P(null);
	get _viewTurnRate() {
		return I(this.#_e);
	}
	set _viewTurnRate(e) {
		F(this.#_e, e, !0);
	}
	#ve = /* @__PURE__ */ N(() => {
		let e = I(this.#de);
		return !e || !this.isometric ? null : this.isometric.createIsometricMatrix(e, this.plot, this.box, {
			depth: this.zDepth,
			footprint: I(this.#fe)
		});
	});
	get isometricMatrix() {
		return I(this.#ve);
	}
	set isometricMatrix(e) {
		F(this.#ve, e);
	}
	#ye(e) {
		if (!I(this.#xe)) return 0;
		let t = this.props.zRange, n = (typeof t == "function" ? t(e) : t ?? [0, Math.min(e.width, e.height) / 2]).filter((e) => typeof e == "number");
		return n.length ? Math.max(0, ...n) : 0;
	}
	#be = /* @__PURE__ */ N(() => {
		let e = I(this.#de);
		return e && this.isometric ? this.isometric.isometricLift(e) : null;
	});
	get isometricLift() {
		return I(this.#be);
	}
	set isometricLift(e) {
		F(this.#be, e);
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
	#xe = /* @__PURE__ */ N(() => this.props.z != null || this.props.zRange != null);
	#Se = /* @__PURE__ */ N(() => {
		if (!I(this.#xe)) return 0;
		let e = this.zScale.range().filter((e) => typeof e == "number");
		return e.length ? Math.max(0, ...e) : 0;
	});
	get zDepth() {
		return I(this.#Se);
	}
	set zDepth(e) {
		F(this.#Se, e);
	}
	#Ce = /* @__PURE__ */ N(() => {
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
		let n = e ? null : I(this.#Ce), r = t === !0 || t === "x" ? this.width / 2 : 0, i = t === !0 || t === "y" ? this.height / 2 : 0;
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
	#we = /* @__PURE__ */ N(() => {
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
		return I(this.#we);
	}
	set extents(e) {
		F(this.#we, e);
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
			let t = Y_(e.value ?? n ?? e.key);
			for (let n of e.data ?? X_(this.data)) {
				let e = t(n);
				if (Array.isArray(e)) for (let t of e) t != null && r.push(t);
				else e != null && r.push(e);
			}
		}
		return r;
	}
	#Ee = /* @__PURE__ */ N(() => this.#Te("x"));
	#De = /* @__PURE__ */ N(() => this.#Te("y"));
	resolveDomain(e) {
		let t = e === "x" ? this.brushXDomain : this.brushYDomain, n = e === "x" ? this.props.xDomain : this.props.yDomain, r = e === "x" ? this.groupXDomain : this.groupYDomain, i = t ?? (n === void 0 ? r : n), a = e === "x" ? this.props.xInterval : this.props.yInterval, o = e === "x" ? this.props.xBaseline : this.props.yBaseline, s = o === void 0 ? this._autoBaseline(e) : o, c = e === "x" ? this.props.x : this.props.y;
		if (i !== void 0) return i;
		if (this.valueAxis === e && this.seriesState) {
			if (this.isStacked) {
				let t = this._markInfos, n = this.seriesState.getStackedValues(X_(this.data)), r = [];
				for (let { info: n } of t) {
					if (this.#w(n)) continue;
					let t = e === "y" ? n.y : n.x;
					if (!t) continue;
					let i = n.data ?? X_(this.data);
					r.push(...i.flatMap(Y_(t)));
				}
				let i = r.length ? [...n, ...r].filter((e) => e != null) : n;
				if (i.length > 0) return Ml(i);
			}
			if (!this.seriesState.isDefaultSeries) {
				let t = I(e === "x" ? this.#Ee : this.#De), n = [];
				for (let { info: t } of this._markInfos) {
					if (!t.data) continue;
					let r = t.seriesKey ?? (typeof t.y == "string" ? t.y : void 0);
					if (r && this.seriesState.visibleSeries.some((e) => e.key === r && e.data === t.data)) continue;
					let i = (e === "y" ? t.y : t.x) ?? c;
					i && n.push(...t.data.flatMap(Y_(i)));
				}
				let r = n.length ? [...t, ...n].filter((e) => e != null) : t;
				if (r.length > 0) return s == null ? Ml(r) : [ql([s, ql(r)]), Kl([s, Kl(r)])];
			}
		}
		if (a != null && Array.isArray(this.data) && this.data.length > 0) {
			let e = Y_(c)(this.data[this.data.length - 1]);
			return [null, a.offset(e)];
		}
		if (s != null && Array.isArray(this.data)) {
			let e = this.data.flatMap(Y_(c));
			return [ql([s, ql(e)]), Kl([s, Kl(e)])];
		}
	}
	#Oe = /* @__PURE__ */ N(() => this.resolveDomain("x"));
	get _xDomain() {
		return I(this.#Oe);
	}
	set _xDomain(e) {
		F(this.#Oe, e);
	}
	#ke = /* @__PURE__ */ N(() => this.resolveDomain("y"));
	get _yDomain() {
		return I(this.#ke);
	}
	set _yDomain(e) {
		F(this.#ke, e);
	}
	#Ae = /* @__PURE__ */ N(() => Ey("x", this.extents, this._xDomain));
	get _baseXDomain() {
		return I(this.#Ae);
	}
	set _baseXDomain(e) {
		F(this.#Ae, e);
	}
	#je = /* @__PURE__ */ N(() => Ey("y", this.extents, this._yDomain));
	get _baseYDomain() {
		return I(this.#je);
	}
	set _baseYDomain(e) {
		F(this.#je, e);
	}
	#Me = /* @__PURE__ */ N(() => {
		let e = I(this.#a) ?? (this.props.transform?.initialDomain ? {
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
		return I(this.#Me);
	}
	set _initialTransform(e) {
		F(this.#Me, e);
	}
	#Ne = /* @__PURE__ */ N(() => {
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
		let n = e === "x" ? this._baseXDomain : this._baseYDomain, r = I(this.#Ne);
		if (r?.mode !== "domain" || r.axis !== e && r.axis !== "both") return n;
		let i = e === "x" ? this.width : this.height;
		if (!(i > 0)) return n;
		let a = t === "target" && this.transformState ? this.transformState : null, o = a ? a.targetScale : r.scale, s = a ? a.targetTranslate : r.translate;
		return this._computeTransformDomain(n, s[e], o, i);
	}
	#Fe = /* @__PURE__ */ N(() => this.#Pe("x", "current"));
	get _targetXDomain() {
		return I(this.#Fe);
	}
	set _targetXDomain(e) {
		F(this.#Fe, e);
	}
	#Ie = /* @__PURE__ */ N(() => this.#Pe("y", "current"));
	get _targetYDomain() {
		return I(this.#Ie);
	}
	set _targetYDomain(e) {
		F(this.#Ie, e);
	}
	#Le = /* @__PURE__ */ N(() => this.#Pe("x", "target"));
	get _transformTargetXDomain() {
		return I(this.#Le);
	}
	set _transformTargetXDomain(e) {
		F(this.#Le, e);
	}
	#Re = /* @__PURE__ */ N(() => this.#Pe("y", "target"));
	get _transformTargetYDomain() {
		return I(this.#Re);
	}
	set _transformTargetYDomain(e) {
		F(this.#Re, e);
	}
	#ze = /* @__PURE__ */ N(() => {
		if (this._xDomainMotion) {
			let e = this._xDomainMotion.current;
			return this._xDomainIsDate ? e.map((e) => new Date(e)) : e;
		}
		return this._targetXDomain;
	});
	get xDomain() {
		return I(this.#ze);
	}
	set xDomain(e) {
		F(this.#ze, e);
	}
	#Be = /* @__PURE__ */ N(() => {
		if (this._yDomainMotion) {
			let e = this._yDomainMotion.current;
			return this._yDomainIsDate ? e.map((e) => new Date(e)) : e;
		}
		return this._targetYDomain;
	});
	get yDomain() {
		return I(this.#Be);
	}
	set yDomain(e) {
		F(this.#Be, e);
	}
	#Ve = /* @__PURE__ */ N(() => {
		if (this.props.zDomain === void 0 && this.valueAxis === "z" && this.isStacked) {
			let e = this.seriesState.getStackedValues(X_(this.data));
			if (e.length > 0) {
				let [t, n] = Ml(e);
				return [Math.min(0, t), Math.max(0, n)];
			}
		}
		let e = Ey("z", this.extents, this.props.zDomain);
		if (this.props.zDomain !== void 0) return e;
		let t = I(this.#He);
		if (!Array.isArray(e) || e.length !== 2) return t ? [Math.min(0, t[0]), Math.max(0, t[1])] : e;
		let [n, r] = e;
		return typeof n != "number" || typeof r != "number" ? e : [Math.min(0, n, t?.[0] ?? n), Math.max(0, r, t?.[1] ?? r)];
	});
	get zDomain() {
		return I(this.#Ve);
	}
	set zDomain(e) {
		F(this.#Ve, e);
	}
	#He = /* @__PURE__ */ N(() => {
		let e = null;
		for (let { info: t } of this._markInfos) {
			let n = t.zExtent;
			n && (e = e ? [Math.min(e[0], n[0]), Math.max(e[1], n[1])] : [n[0], n[1]]);
		}
		return e;
	});
	#Ue = /* @__PURE__ */ N(() => Ey("r", this.extents, this.props.rDomain));
	get rDomain() {
		return I(this.#Ue);
	}
	set rDomain(e) {
		F(this.#Ue, e);
	}
	#We(e) {
		let t = X_(this.data).map(e);
		return t.length > 0 && typeof t[0] == "number" ? Ml(t) : ju(t);
	}
	#Ge(e) {
		if (!Array.isArray(e)) return e;
		let t = new Set(this.seriesState.series.map((e) => e.key));
		if (t.size === 0) return e;
		let n = new Set(this.seriesState.visibleSeries.map((e) => e.key));
		return e.filter((e) => !t.has(e) || n.has(e));
	}
	#Ke = /* @__PURE__ */ N(() => {
		if (this.props.x1Domain) return this.#Ge(this.props.x1Domain);
		if (this.x1) return this.#We(this.x1);
		if (this.seriesLayout === "group" && this.valueAxis === "y") return this.seriesState.visibleSeries.map((e) => e.key);
	});
	get x1Domain() {
		return I(this.#Ke);
	}
	set x1Domain(e) {
		F(this.#Ke, e);
	}
	#qe = /* @__PURE__ */ N(() => {
		if (this.props.y1Domain) return this.#Ge(this.props.y1Domain);
		if (this.y1) return this.#We(this.y1);
		if (this.seriesLayout === "group" && this.valueAxis === "x") return this.seriesState.visibleSeries.map((e) => e.key);
	});
	get y1Domain() {
		return I(this.#qe);
	}
	set y1Domain(e) {
		F(this.#qe, e);
	}
	#Je = /* @__PURE__ */ N(() => {
		if (this.props.cDomain) return this.props.cDomain;
		let e = X_(I(this.#v)).map(this.c);
		return e.length > 0 && typeof e[0] == "number" ? Ml(e) : ju(e);
	});
	get cDomain() {
		return I(this.#Je);
	}
	set cDomain(e) {
		F(this.#Je, e);
	}
	#Ye = /* @__PURE__ */ N(() => jt(this.props.xPadding));
	get snappedPadding() {
		return I(this.#Ye);
	}
	set snappedPadding(e) {
		F(this.#Ye, e);
	}
	#Xe = /* @__PURE__ */ N(() => {
		let e = this.isometricFloor;
		return !e || !this.box.width || !this.box.height ? 1 : Math.max(e.width / this.box.width, e.height / this.box.height);
	});
	get floorScale() {
		return I(this.#Xe);
	}
	set floorScale(e) {
		F(this.#Xe, e);
	}
	#Ze = /* @__PURE__ */ N(() => zC(this.snappedPadding, this.floorScale));
	#Qe = /* @__PURE__ */ N(() => zC(this.props.yPadding, this.floorScale));
	#$e = /* @__PURE__ */ N(() => jt(this.extents));
	get snappedExtents() {
		return I(this.#$e);
	}
	set snappedExtents(e) {
		F(this.#$e, e);
	}
	#et = /* @__PURE__ */ N(() => Oy("x", {
		scale: this._xScaleProp,
		domain: this.xDomain,
		padding: I(this.#Ze),
		nice: this.xNice,
		reverse: this.props.xReverse ?? !1,
		percentRange: this.props.percentRange ?? !1,
		range: this._xScaleRange,
		height: this.height,
		width: this.width,
		extents: this.snappedExtents
	}));
	get xScale() {
		return I(this.#et);
	}
	set xScale(e) {
		F(this.#et, e);
	}
	#tt = /* @__PURE__ */ N(() => Ky(this.x, this.xScale));
	get xGet() {
		return I(this.#tt);
	}
	set xGet(e) {
		F(this.#tt, e);
	}
	#nt = /* @__PURE__ */ N(() => Oy("y", {
		scale: this._yScaleProp,
		domain: this.yDomain,
		padding: I(this.#Qe),
		nice: this.yNice,
		reverse: this.yReverse,
		percentRange: this.props.percentRange ?? !1,
		range: this._yScaleRange,
		height: this.height,
		width: this.width,
		extents: this.filteredExtents
	}));
	get yScale() {
		return I(this.#nt);
	}
	set yScale(e) {
		F(this.#nt, e);
	}
	#rt = /* @__PURE__ */ N(() => Ky(this.y, this.yScale));
	get yGet() {
		return I(this.#rt);
	}
	set yGet(e) {
		F(this.#rt, e);
	}
	#it = /* @__PURE__ */ N(() => Oy("x", {
		scale: this._xScaleProp,
		domain: this._baseXDomain,
		padding: I(this.#Ze),
		nice: this.xNice,
		reverse: this.props.xReverse ?? !1,
		percentRange: this.props.percentRange ?? !1,
		range: this.xRangeProp,
		height: this.height,
		width: this.width,
		extents: this.snappedExtents
	}));
	get baseXScale() {
		return I(this.#it);
	}
	set baseXScale(e) {
		F(this.#it, e);
	}
	#at = /* @__PURE__ */ N(() => Oy("y", {
		scale: this._yScaleProp,
		domain: this._baseYDomain,
		padding: I(this.#Qe),
		nice: this.yNice,
		reverse: this.yReverse,
		percentRange: this.props.percentRange ?? !1,
		range: this.yRangeProp,
		height: this.height,
		width: this.width,
		extents: this.filteredExtents
	}));
	get baseYScale() {
		return I(this.#at);
	}
	set baseYScale(e) {
		F(this.#at, e);
	}
	#ot = /* @__PURE__ */ N(() => Oy("z", {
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
		return I(this.#ot);
	}
	set zScale(e) {
		F(this.#ot, e);
	}
	#st = /* @__PURE__ */ N(() => Ky(this.z, this.zScale));
	get zGet() {
		return I(this.#st);
	}
	set zGet(e) {
		F(this.#st, e);
	}
	#ct = /* @__PURE__ */ N(() => this.valueAxis === "z" ? this.stackAccessorsFor({ stacksImplicitly: !0 })?.value ?? null : null);
	heightOf(e, t) {
		if (Array.isArray(t)) return t;
		if (t != null) return [0, V1(t, e, this.zScale, 0)];
		let n = I(this.#ct)?.(e) ?? this.z(e), r = (e) => Number(this.zScale(Number(e) || 0)) || 0;
		return Array.isArray(n) ? [r(n[0]), r(n[1])] : [0, r(n)];
	}
	#lt = /* @__PURE__ */ N(() => Oy("r", {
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
		return I(this.#lt);
	}
	set rScale(e) {
		F(this.#lt, e);
	}
	#ut = /* @__PURE__ */ N(() => Ky(this.r, this.rScale));
	get rGet() {
		return I(this.#ut);
	}
	set rGet(e) {
		F(this.#ut, e);
	}
	#dt = /* @__PURE__ */ N(() => {
		if (this.props.x1Range) return f1(this.props.x1Scale ?? p1(this.props.x1Domain, this.flatData, this.props.x1), this.x1Domain, this.props.x1Range, {
			xScale: this.xScale,
			width: this.width,
			height: this.height
		});
		if (this.seriesLayout === "group" && this.valueAxis === "y" && this.x1Domain) {
			let e = this.props.groupPadding ?? 0;
			return f1(Pg().padding(e), this.x1Domain, ({ xScale: e }) => [0, e.bandwidth()], {
				xScale: this.xScale,
				width: this.width,
				height: this.height
			});
		}
		return null;
	});
	get x1Scale() {
		return I(this.#dt);
	}
	set x1Scale(e) {
		F(this.#dt, e);
	}
	#ft = /* @__PURE__ */ N(() => this.x1 ? Ky(this.x1, this.x1Scale) : null);
	get x1Get() {
		return I(this.#ft);
	}
	set x1Get(e) {
		F(this.#ft, e);
	}
	#pt = /* @__PURE__ */ N(() => {
		if (this.props.y1Range) return f1(this.props.y1Scale ?? p1(this.props.y1Domain, this.flatData, this.props.y1), this.y1Domain, this.props.y1Range, {
			yScale: this.yScale,
			width: this.width,
			height: this.height
		});
		if (this.seriesLayout === "group" && this.valueAxis === "x" && this.y1Domain) {
			let e = this.props.groupPadding ?? 0;
			return f1(Pg().padding(e), this.y1Domain, ({ yScale: e }) => [0, e.bandwidth()], {
				yScale: this.yScale,
				width: this.width,
				height: this.height
			});
		}
		return null;
	});
	get y1Scale() {
		return I(this.#pt);
	}
	set y1Scale(e) {
		F(this.#pt, e);
	}
	#mt = /* @__PURE__ */ N(() => this.y1 ? Ky(this.y1, this.y1Scale) : null);
	get y1Get() {
		return I(this.#mt);
	}
	set y1Get(e) {
		F(this.#mt, e);
	}
	#ht = /* @__PURE__ */ N(() => this.props.cScale || this.props.cRange ? f1(this.props.cScale ?? Ng(), this.cDomain, this.props.cRange, {
		width: this.width,
		height: this.height
	}) : this.seriesState?.cScale ?? null);
	get cScale() {
		return I(this.#ht);
	}
	set cScale(e) {
		F(this.#ht, e);
	}
	#gt = /* @__PURE__ */ N(() => (e) => this.cScale?.(this.c(e)));
	get cGet() {
		return I(this.#gt);
	}
	set cGet(e) {
		F(this.#gt, e);
	}
	#_t = /* @__PURE__ */ N(() => this.xScale.domain());
	get xDomainPossiblyNice() {
		return I(this.#_t);
	}
	set xDomainPossiblyNice(e) {
		F(this.#_t, e);
	}
	#vt = /* @__PURE__ */ N(() => this.yScale.domain());
	get yDomainPossiblyNice() {
		return I(this.#vt);
	}
	set yDomainPossiblyNice(e) {
		F(this.#vt, e);
	}
	#yt = /* @__PURE__ */ N(() => this.zScale.domain());
	get zDomainPossiblyNice() {
		return I(this.#yt);
	}
	set zDomainPossiblyNice(e) {
		F(this.#yt, e);
	}
	#bt = /* @__PURE__ */ N(() => this.rScale.domain());
	get rDomainPossiblyNice() {
		return I(this.#bt);
	}
	set rDomainPossiblyNice(e) {
		F(this.#bt, e);
	}
	#xt = /* @__PURE__ */ N(() => I(this.#Ne)?.mode === "domain" && (I(this.#Ne).axis === "x" || I(this.#Ne).axis === "both") && i1(this._xScaleProp) ? l1(this.baseXScale) : l1(this.xScale));
	get xRange() {
		return I(this.#xt);
	}
	set xRange(e) {
		F(this.#xt, e);
	}
	#St = /* @__PURE__ */ N(() => I(this.#Ne)?.mode === "domain" && (I(this.#Ne).axis === "y" || I(this.#Ne).axis === "both") && i1(this._yScaleProp) ? l1(this.baseYScale) : l1(this.yScale));
	get yRange() {
		return I(this.#St);
	}
	set yRange(e) {
		F(this.#St, e);
	}
	#Ct = /* @__PURE__ */ N(() => l1(this.zScale));
	get zRange() {
		return I(this.#Ct);
	}
	set zRange(e) {
		F(this.#Ct, e);
	}
	#wt = /* @__PURE__ */ N(() => l1(this.rScale));
	get rRange() {
		return I(this.#wt);
	}
	set rRange(e) {
		F(this.#wt, e);
	}
	#Tt = /* @__PURE__ */ N(() => this.width / this.height);
	get aspectRatio() {
		return I(this.#Tt);
	}
	set aspectRatio(e) {
		F(this.#Tt, e);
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
		return this.props.valueAxis ?? (this.props.yScale && i1(this.props.yScale) ? "x" : (this.props.xScale && i1(this.props.xScale), "y"));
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
			F(this.#a, {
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
	X(), hm(), uu(), n1(), JC = class {
		ctx;
		#e = /* @__PURE__ */ P(Wi([null, null]));
		get x() {
			return I(this.#e);
		}
		set x(e) {
			F(this.#e, e, !0);
		}
		#t = /* @__PURE__ */ P(Wi([null, null]));
		get y() {
			return I(this.#t);
		}
		set y(e) {
			F(this.#t, e, !0);
		}
		#n = /* @__PURE__ */ P();
		get active() {
			return I(this.#n);
		}
		set active(e) {
			F(this.#n, e, !0);
		}
		#r = /* @__PURE__ */ P("x");
		get axis() {
			return I(this.#r);
		}
		set axis(e) {
			F(this.#r, e, !0);
		}
		#i = /* @__PURE__ */ P(0);
		get handleSize() {
			return I(this.#i);
		}
		set handleSize(e) {
			F(this.#i, e, !0);
		}
		#a = /* @__PURE__ */ P();
		get minExtent() {
			return I(this.#a);
		}
		set minExtent(e) {
			F(this.#a, e, !0);
		}
		#o = /* @__PURE__ */ P();
		get maxExtent() {
			return I(this.#o);
		}
		set maxExtent(e) {
			F(this.#o, e, !0);
		}
		#s = /* @__PURE__ */ P();
		get constrain() {
			return I(this.#s);
		}
		set constrain(e) {
			F(this.#s, e, !0);
		}
		#c = /* @__PURE__ */ P(!0);
		get constrainToDomain() {
			return I(this.#c);
		}
		set constrainToDomain(e) {
			F(this.#c, e, !0);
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
			this.x = WC(n) ? [qC(GC(e.x, t.x, n), this.xDomainMin, this.xDomainMax, n), qC(KC(e.x, t.x, n), this.xDomainMin, this.xDomainMax, n)] : [Yp(ql([e.x, t.x]), this.xDomainMin, this.xDomainMax), Yp(Kl([e.x, t.x]), this.xDomainMin, this.xDomainMax)], this.y = WC(r) ? [qC(GC(e.y, t.y, r), this.yDomainMin, this.yDomainMax, r), qC(KC(e.y, t.y, r), this.yDomainMin, this.yDomainMax, r)] : [Yp(ql([e.y, t.y]), this.yDomainMin, this.yDomainMax), Yp(Kl([e.y, t.y]), this.yDomainMin, this.yDomainMax)], this._applyConstraints({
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
				let n = Yp(t.x - e.value.x, this.xDomainMin - +e.x[0], this.xDomainMax - +e.x[1]);
				this.x = [qv(e.x[0], n), qv(e.x[1], n)];
			}
			if (WC(r)) {
				let n = r.indexOf(e.value.y), i = r.indexOf(t.y), a = r.indexOf(e.y[0]), o = r.indexOf(e.y[1]), s = Math.max(-a, Math.min(r.length - 1 - o, i - n));
				this.y = [r[a + s], r[o + s]];
			} else {
				let n = Yp(t.y - e.value.y, this.yDomainMin - +e.y[0], this.yDomainMax - +e.y[1]);
				this.y = [qv(e.y[0], n), qv(e.y[1], n)];
			}
			this._applyConstraints({
				x: null,
				y: null
			});
		}
		adjustEdge(e, t, n) {
			let r = this.ctx?.baseXScale.domain() ?? [], i = this.ctx?.baseYScale.domain() ?? [], a = WC(r), o = WC(i), s = (e) => a ? qC(e, this.xDomainMin, this.xDomainMax, r) : Yp(e, this.xDomainMin, this.xDomainMax), c = (e) => o ? qC(e, this.yDomainMin, this.yDomainMax, i) : Yp(e, this.yDomainMin, this.yDomainMax), l = (e, t) => a ? r.indexOf(e) < r.indexOf(t) : e < +t, u = (e, t) => a ? r.indexOf(e) > r.indexOf(t) : e > +t, d = (e, t) => o ? i.indexOf(e) < i.indexOf(t) : e < +t, f = (e, t) => o ? i.indexOf(e) > i.indexOf(t) : e > +t;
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
				o != null && +l < +o && (u = qv(u, +o - l), l = o), s != null && +u > +s && (l = qv(l, +s - u), u = s), l = Yp(l, o, s), u = Yp(u, o, s);
			}
			return [l, u];
		}
		_clampToDomain(e, t) {
			if (t[0] == null || t[1] == null) return t;
			let n = (e === "x" ? this.ctx?.baseXScale : this.ctx?.baseYScale)?.domain() ?? [], r = e === "x" ? this.xDomainMin : this.yDomainMin, i = e === "x" ? this.xDomainMax : this.yDomainMax;
			return WC(n) ? [qC(t[0], r, i, n), qC(t[1], r, i, n)] : [Yp(t[0], r, i), Yp(t[1], r, i)];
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
			Q_(this.x[0], n[0]) && Q_(this.x[1], n[1]) || (this.x = n), Q_(this.y[0], r[0]) && Q_(this.y[1], r[1]) || (this.y = r);
			let i = e != null && e[0] != null && e[1] != null && (!Q_(e[0], this.xDomainMin) || !Q_(e[1], this.xDomainMax)), a = t != null && t[0] != null && t[1] != null && (!Q_(t[0], this.yDomainMin) || !Q_(t[1], this.yDomainMax)), o = this.axis === "x" ? i : this.axis === "y" ? a : i || a;
			this.active !== o && (this.active = o);
		}
	};
}));
// node_modules/layerchart/dist/states/transform.svelte.js
function XC(e) {
	return e === "domain" ? "scale" : "none";
}
var ZC, QC, $C = t((() => {
	X(), $o(), J_(), hm(), k0(), ZC = {
		x: 0,
		y: 0
	}, QC = class {
		ctx;
		#e = /* @__PURE__ */ P("none");
		get mode() {
			return I(this.#e);
		}
		set mode(e) {
			F(this.#e, e, !0);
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
		#t = /* @__PURE__ */ P("translate");
		get drag() {
			return I(this.#t);
		}
		set drag(e) {
			F(this.#t, e, !0);
		}
		#n = /* @__PURE__ */ P(null);
		get initialRotation() {
			return I(this.#n);
		}
		set initialRotation(e) {
			F(this.#n, e, !0);
		}
		#r = /* @__PURE__ */ P(!1);
		get pointerDown() {
			return I(this.#r);
		}
		set pointerDown(e) {
			F(this.#r, e, !0);
		}
		#i = /* @__PURE__ */ P(!1);
		get dragging() {
			return I(this.#i);
		}
		set dragging(e) {
			F(this.#i, e, !0);
		}
		#a = /* @__PURE__ */ P(!1);
		get pinching() {
			return I(this.#a);
		}
		set pinching(e) {
			F(this.#a, e, !0);
		}
		#o = /* @__PURE__ */ P("none");
		get scrollMode() {
			return I(this.#o);
		}
		set scrollMode(e) {
			F(this.#o, e, !0);
		}
		#s = /* @__PURE__ */ P(Wi({
			x: 0,
			y: 0
		}));
		get startPoint() {
			return I(this.#s);
		}
		set startPoint(e) {
			F(this.#s, e, !0);
		}
		#c = /* @__PURE__ */ P(Wi({
			x: 0,
			y: 0
		}));
		get startTranslate() {
			return I(this.#c);
		}
		set startTranslate(e) {
			F(this.#c, e, !0);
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
			let r = W_(t.motion);
			this._translate = z_(this.initialTranslate, r), this._scale = z_(this.initialScale, r), this._rotation = z_(this.initialRotation ?? {
				x: 0,
				y: 0
			}, r), this._translating = B_(), this._scaling = B_(), cr(() => {
				let e = this._scale.current, t = this._translate.current;
				this._rotation.current, Ei(() => {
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
			if (e.preventDefault(), this._pointers.set(e.pointerId, Wp(e)), this.pinch && this._pointers.size >= 2) {
				this._startPinch();
				return;
			}
			this.pointerDown = !0, this.dragging = !1, this._suppressClick = !1, this.startPoint = Wp(e), this.startTranslate = this._translate.current, this.startRotation = this._rotation.current, this._pointerSamples = [];
			let t = this._isKeyHeld(e, this.dragSwitchKey) ? this.drag === "rotate" ? "translate" : "rotate" : this.drag;
			this._dragging = t === "rotate" && this.initialRotation ? "rotate" : "translate", this.ondragstart?.();
		}
		onPointerMove(e) {
			let t = this._pointers.has(e.pointerId) ? Wp(e) : null;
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
			let t = Wp(e);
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
			let t = this.startPoint = Wp(e), n = e.ctrlKey, r = this._instantMotion(this._scale);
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
	A(t, !0);
	let n = Y(t, "state", 15), r = Y(t, "onwheel", 3, () => {}), i = Y(t, "onpointerdown", 3, () => {}), a = Y(t, "onpointermove", 3, () => {}), o = Y(t, "ontouchmove", 3, () => {}), s = Y(t, "onpointerup", 3, () => {}), c = Y(t, "onpointercancel", 3, () => {}), l = Y(t, "ondblclick", 3, () => {}), u = Y(t, "onclickcapture", 3, () => {}), d = Y(t, "ref", 15), f = /* @__PURE__ */ q(t, nw), p = {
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
	}, m = /* @__PURE__ */ P(void 0);
	ur(() => {
		d(I(m));
	});
	let h = x1(), g = new QC(h, p);
	ur(() => {
		let e = t.initialTranslate ?? {
			x: 0,
			y: 0
		}, n = t.initialScale ?? 1, r = t.mode ?? "none", i = r !== g.mode;
		g.mode = r;
		let a = e.x !== g.initialTranslate.x || e.y !== g.initialTranslate.y || n !== g.initialScale;
		g.initialTranslate = e, g.initialScale = n, i ? (g.reset({ instant: !0 }), t.scrollMode === void 0 && (g.scrollMode = XC(r))) : a && g.reset();
	}), ur(() => {
		let e = t.initialRotation ?? null, n = g.initialRotation;
		(e?.x !== n?.x || e?.y !== n?.y) && (g.initialRotation = e, g.resetRotation({ instant: !0 }));
	}), ur(() => {
		g.processRotate = t.processRotate, g.pivotRotate = t.pivotRotate;
	}), ur(() => {
		t.drag !== void 0 && (g.drag = t.drag);
	}), ur(() => {
		g.dragSwitchKey = t.dragSwitchKey ?? "shift";
	}), ur(() => {
		t.scrollMode !== void 0 && (g.scrollMode = t.scrollMode);
	}), ur(() => {
		g.processTranslate = t.processTranslate;
	}), ur(() => {
		g.disablePointer = t.disablePointer ?? !1;
	}), ur(() => {
		g.constrain = t.constrain;
	}), ur(() => {
		g.scaleExtent = t.scaleExtent;
	}), ur(() => {
		g.translateExtent = t.translateExtent;
	}), ur(() => {
		g.rotationExtent = t.rotationExtent, g.rotateExtent = t.rotateExtent, g.tiltExtent = t.tiltExtent;
	}), ur(() => {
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
	}), ur(() => {
		g.pinch = t.pinch ?? !0;
	}), ur(() => {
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
	kc(w, () => ({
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
		[Nc]: { "touch-action": t.mode && t.mode !== "none" && !t.disablePointer ? "none" : void 0 }
	}), void 0, void 0, void 0, "svelte-kdqcuo"), U(ta(w), () => t.children ?? He, () => ({ transformState: g })), _e(w), tl(w, (e) => F(m, e), () => I(m)), H(e, w), j();
}
var nw, rw, iw = t((() => {
	z(), B(), $C(), X(), D1(), nw = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.state.onwheel.onpointerdown.onpointermove.ontouchmove.onpointerup.onpointercancel.ondblclick.onclickcapture.ref.children.class.mode.axis.motion.processTranslate.disablePointer.scrollMode.clickDistance.initialTranslate.initialScale.onTransform.ondragstart.ondragend.scaleExtent.translateExtent.rotationExtent.rotateExtent.tiltExtent.constrain.inertia.pinch.scrollActivationKey.initialRotation.processRotate.pivotRotate.drag.dragSwitchKey".split(".")), rw = /* @__PURE__ */ wo("<div><!></div>");
})), aw = /* @__PURE__ */ n({ default: () => ow });
function ow(e, t) {
	A(t, !0);
	let n = x1(), r = Y(t, "state", 15), i = Y(t, "axis", 3, "x"), a = Y(t, "handleSize", 3, 5), o = Y(t, "clickToReset", 3, !0), s = Y(t, "disabled", 3, !1), c = Y(t, "constrainToDomain", 3, !0), l = Y(t, "range", 19, () => ({})), u = Y(t, "handle", 19, () => ({})), d = Y(t, "classes", 19, () => ({})), f = Y(t, "onBrushEnd", 3, () => {}), p = Y(t, "onBrushStart", 3, () => {}), m = Y(t, "onChange", 3, () => {}), h = /* @__PURE__ */ P(void 0), g = new JC(n, {
		x: t.x,
		y: t.y,
		axis: i(),
		minExtent: t.minExtent,
		maxExtent: t.maxExtent,
		constrain: t.constrain,
		constrainToDomain: c()
	});
	r(g), cr(() => {
		g.handleSize = a();
	}), cr(() => {
		g.minExtent = t.minExtent, g.maxExtent = t.maxExtent, g.constrain = t.constrain, g.constrainToDomain = c();
	});
	let _ = new cm("BrushContext"), v = /* @__PURE__ */ N(() => n.layerMatrix?.() ?? null), y = /* @__PURE__ */ N(() => I(v) ? x0(I(v)) : null);
	function b(e) {
		return _1({
			state: g,
			axis: i(),
			mode: e,
			bounds: () => I(h)?.getBoundingClientRect(),
			toPlot: (e) => I(y) ? b0(I(y), e) : e,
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
	ur(() => {
		if (t.x !== void 0 || t.y !== void 0) {
			let e = t.x, n = t.y;
			Ei(() => g.syncFromExternal(e, n));
		}
	});
	var x = V(), S = L(x), C = (e) => {
		var n = V();
		U(L(n), () => t.children ?? He, () => ({ state: g })), H(e, n);
	}, w = (e) => {
		var r = uw();
		let o;
		var s = ta(r);
		let c;
		U(ta(s), () => t.children ?? He, () => ({ state: g })), _e(s);
		var f = R(s, 2), p = (e) => {
			var t = lw();
			let r;
			Ps(t, 21, () => n.facet.panels, (e) => e.key, (e, t) => {
				var n = cw();
				let r;
				var o = ta(n), s = (e) => {
					e.stopPropagation(), g.reset(), m()({ brush: g });
				};
				kc(o, (e) => ({
					...l(),
					class: e,
					ondblclick: s,
					[Nc]: {
						left: `${g.range.x ?? ""}px`,
						top: `${g.range.y ?? ""}px`,
						width: `${g.range.width ?? ""}px`,
						height: `${g.range.height ?? ""}px`
					}
				}), [() => G("lc-brush-range", d().range, l()?.class)], void 0, void 0, "svelte-1ewn9ow"), dc(o, () => b("move"));
				var c = R(o, 2), f = (e) => {
					var t = sw(), n = L(t), r = (e) => {
						e.stopPropagation(), g.y[0] && (g.y[0] = g.yDomainMin, m()({ brush: g }));
					};
					kc(n, (e) => ({
						...u(),
						"data-position": "top",
						class: e,
						ondblclick: r,
						[Nc]: {
							left: `${g.range.x ?? ""}px`,
							top: `${g.range.y ?? ""}px`,
							width: `${g.range.width ?? ""}px`,
							height: `${a() ?? ""}px`
						}
					}), [() => G("lc-brush-handle", d().handle, u()?.class)], void 0, void 0, "svelte-1ewn9ow"), dc(n, () => b("top"));
					var i = R(n, 2), o = (e) => {
						e.stopPropagation(), g.y[1] && (g.y[1] = g.yDomainMax, m()({ brush: g }));
					};
					kc(i, (e) => ({
						...u(),
						"data-position": "bottom",
						class: e,
						ondblclick: o,
						[Nc]: {
							left: `${g.range.x ?? ""}px`,
							top: `${g.range.y + g.range.height - a()}px`,
							width: `${g.range.width ?? ""}px`,
							height: `${a() ?? ""}px`
						}
					}), [() => G("lc-brush-handle", d().handle, u()?.class)], void 0, void 0, "svelte-1ewn9ow"), dc(i, () => b("bottom")), H(e, t);
				};
				W(c, (e) => {
					(i() === "both" || i() === "y") && e(f);
				});
				var p = R(c, 2), h = (e) => {
					var t = sw(), n = L(t), r = (e) => {
						e.stopPropagation(), g.x[0] && (g.x[0] = g.xDomainMin, m()({ brush: g }));
					};
					kc(n, (e) => ({
						...u(),
						"data-position": "left",
						class: e,
						ondblclick: r,
						[Nc]: {
							left: `${g.range.x ?? ""}px`,
							top: `${g.range.y ?? ""}px`,
							width: `${a() ?? ""}px`,
							height: `${g.range.height ?? ""}px`
						}
					}), [() => G("lc-brush-handle", d().handle, u()?.class)], void 0, void 0, "svelte-1ewn9ow"), dc(n, () => b("left"));
					var i = R(n, 2), o = (e) => {
						e.stopPropagation(), g.x[1] && (g.x[1] = g.xDomainMax, m()({ brush: g }));
					};
					kc(i, (e) => ({
						...u(),
						"data-position": "right",
						class: e,
						ondblclick: o,
						[Nc]: {
							left: `${g.range.x + g.range.width - a() + 1}px`,
							top: `${g.range.y ?? ""}px`,
							width: `${a() ?? ""}px`,
							height: `${g.range.height ?? ""}px`
						}
					}), [() => G("lc-brush-handle", d().handle, u()?.class)], void 0, void 0, "svelte-1ewn9ow"), dc(i, () => b("right")), H(e, t);
				};
				W(p, (e) => {
					(i() === "both" || i() === "x") && e(h);
				}), _e(n), gr(() => r = gc(n, "", r, {
					left: `${I(t).x ?? ""}px`,
					top: `${I(t).y ?? ""}px`
				})), H(e, n);
			}), _e(t), gr((e) => r = gc(t, "", r, { transform: e }), [() => I(v) ? C0(I(v)) : void 0]), H(e, t);
		};
		W(f, (e) => {
			g.active && e(p);
		}), _e(r), tl(r, (e) => F(h, e), () => I(h)), dc(r, () => b("create")), gr((e, t) => {
			pc(r, 1, e, "svelte-1ewn9ow"), o = gc(r, "", o, {
				top: `${n.padding.top ?? ""}px`,
				left: `${n.padding.left ?? ""}px`,
				width: `${n.box.width ?? ""}px`,
				height: `${n.box.height ?? ""}px`
			}), pc(s, 1, t, "svelte-1ewn9ow"), c = gc(s, "", c, {
				top: `-${n.padding.top ?? 0 ?? ""}px`,
				left: `-${n.padding.left ?? 0 ?? ""}px`,
				width: `${n.containerWidth ?? ""}px`,
				height: `${n.containerHeight ?? ""}px`
			});
		}, [() => bs(G("lc-brush-context")), () => bs(G("lc-brush-container"))]), oo("dblclick", r, (e) => {
			g.selectAll(), e.stopPropagation();
		}), H(e, r);
	};
	W(S, (e) => {
		s() ? e(C) : e(w, -1);
	}), H(e, x), j();
}
var sw, cw, lw, uw, dw = t((() => {
	z(), B(), YC(), X(), $o(), y1(), ys(), k0(), hm(), D1(), sw = /* @__PURE__ */ wo("<div></div> <div></div>", 1), cw = /* @__PURE__ */ wo("<div class=\"lc-brush-panel svelte-1ewn9ow\"><div></div> <!> <!></div>"), lw = /* @__PURE__ */ wo("<div class=\"lc-brush-plot svelte-1ewn9ow\"></div>"), uw = /* @__PURE__ */ wo("<div><div><!></div> <!></div>"), so(["dblclick"]);
}));
z(), B(), X(), $o(), N1(), D1(), g1(), n1(), YC();
var fw = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"ChartChildren",
	"ref",
	"context"
]), pw = /* @__PURE__ */ wo("<div><!></div>");
function mw(e, t) {
	A(t, !0);
	let n = (e) => {
		var n = V(), r = L(n), i = (e) => {
			var n = V();
			K(L(n), () => t.ChartChildren, (e, t) => {
				t(e, J({
					get children() {
						return I(f);
					},
					get tooltipContext() {
						return I(m);
					}
				}, () => I(E)));
			}), H(e, n);
		}, a = (e) => {
			var t = V();
			U(L(t), () => I(f) ?? He, () => ({ context: O })), H(e, t);
		};
		W(r, (e) => {
			t.ChartChildren ? e(i) : e(a, -1);
		}), H(e, n);
	}, r = (e) => {
		var t = V(), r = L(t), i = (e) => {
			var t = V();
			K(L(t), () => I(Ce), (e, t) => {
				t(e, J(() => I(xe), {
					get state() {
						return O.brushState;
					},
					set state(e) {
						O.brushState = e;
					},
					children: (e, t) => {
						{
							let t = /* @__PURE__ */ N(() => e1(I(m)));
							lS(e, J({ get onclick() {
								return I(w);
							} }, () => I(t), {
								get state() {
									return O.tooltipState;
								},
								set state(e) {
									O.tooltipState = e;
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
			}), H(e, t);
		}, a = (e) => {
			{
				let t = /* @__PURE__ */ N(() => e1(I(m)));
				lS(e, J({ get onclick() {
					return I(w);
				} }, () => I(t), {
					get state() {
						return O.tooltipState;
					},
					set state(e) {
						O.tooltipState = e;
					},
					children: (e, t) => {
						n(e);
					},
					$$slots: { default: !0 }
				}));
			}
		};
		W(r, (e) => {
			I(y) && I(Ce) ? e(i) : e(a, -1);
		}), H(e, t);
	}, i = Y(t, "ref", 15), a = Y(t, "context", 15), o = /* @__PURE__ */ q(t, fw), s = /* @__PURE__ */ N(() => Oe(t.ssr, !1)), c = /* @__PURE__ */ N(() => Oe(t.pointerEvents, !0)), l = /* @__PURE__ */ N(() => t.width), u = /* @__PURE__ */ N(() => t.height), d = /* @__PURE__ */ N(() => Oe(t.position, "relative")), f = /* @__PURE__ */ N(() => t.children), p = /* @__PURE__ */ N(() => t.geo), m = /* @__PURE__ */ N(() => t.tooltipContext), h = /* @__PURE__ */ N(() => t.transform), g = /* @__PURE__ */ N(() => t.onTransform), _ = /* @__PURE__ */ N(() => t.ondragend), v = /* @__PURE__ */ N(() => t.ondragstart), y = /* @__PURE__ */ N(() => t.brush), b = /* @__PURE__ */ N(() => t.group), x = /* @__PURE__ */ N(() => t.groupOptions), S = /* @__PURE__ */ N(() => Oe(t.debug, !1)), C = /* @__PURE__ */ N(() => Oe(t.clip, !1)), w = /* @__PURE__ */ N(() => t.onTooltipClick), T = /* @__PURE__ */ N(() => t.class), E = /* @__PURE__ */ N(() => ke(o, [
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
	])), D = f2(), O = new HC(o, D), k = /* @__PURE__ */ P(void 0);
	ur(() => {
		i(I(k)), O.containerRef = I(k);
	}), a(O), S1(O), k1(O.geoState);
	let ee = $S(), te = /* @__PURE__ */ N(() => I(b) ?? ee), ne = YS(O, () => I(te), () => I(x));
	cr(() => {
		D.debug = I(S);
	});
	let re = /* @__PURE__ */ N(() => {
		if (I(h)?.mode !== "projection") return {
			rotation: !1,
			scale: !1,
			translate: !1
		};
		let e = !1;
		I(p)?.projection && (e = (I(p).projection().clipAngle?.() ?? 0) > 0);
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
			...I(h)?.apply
		};
		return I(h)?.apply?.rotation === !0 && I(h)?.apply?.translate == null && (t.translate = !1), I(h)?.apply?.translate === !0 && I(h)?.apply?.rotation == null && (t.rotation = !1), t;
	});
	ur(() => {
		O.geoState && (O.geoState.transformApply = I(re));
	});
	let ie = /* @__PURE__ */ N(() => {
		if (I(h)?.mode !== "projection" || !(I(re).translate || I(re).scale)) return;
		let e = O.geoState.untransformedProjection;
		if (!e) return;
		let t = e.translate();
		return {
			translate: {
				x: t[0],
				y: t[1]
			},
			scale: e.scale()
		};
	}), ae = /* @__PURE__ */ N(() => {
		if (I(Se)) return Ei(() => O._initialTransform);
	}), oe = /* @__PURE__ */ N(() => {
		if (!O.viewTransform) return null;
		let { rotate: e, tilt: t } = O.viewAngles;
		return {
			x: e,
			y: t
		};
	});
	function se(e, t, n, r) {
		if (!O.isometric) {
			let i = O._viewTurnRate ?? 360 / Math.max(O.containerHeight, 1);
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
	let ce = /* @__PURE__ */ N(() => {
		let [[e, t], [n, r]] = le([[-1e400, 0], [1e400, 90]]);
		return [[e, Math.max(0, t)], [n, Math.min(O.isometric ? 89 : 180, r)]];
	});
	function le(e) {
		let [[t, n], [r, i]] = I(h)?.rotationExtent ?? e, [a, o] = I(h)?.rotateExtent ?? [t, r], [s, c] = I(h)?.tiltExtent ?? [n, i];
		return [[a, s], [o, c]];
	}
	let ue = /* @__PURE__ */ N(() => O.isometric ? (e, t, n, r) => O.isometricPivot(e, t, n, r) : void 0), de = /* @__PURE__ */ N(() => I(h)?.mode === "projection" ? {
		translate: I(re).translate ? I(ie)?.translate : I(re).rotation && I(p)?.rotate ? {
			x: I(p).rotate.yaw,
			y: I(p).rotate.pitch
		} : void 0,
		scale: I(re).scale ? I(ie)?.scale : void 0
	} : {
		translate: I(ae)?.translate,
		scale: I(ae)?.scale
	}), fe = /* @__PURE__ */ N(() => {
		if (I(re).rotation && O.geoState?.projection) return (e, t, n, r) => {
			let i = O.geoState.projection.scale() ?? 0;
			return {
				x: e + 75 / i * n,
				y: t + 75 / i * r * -1
			};
		};
	}), pe = /* @__PURE__ */ N(() => {
		let e = I(h)?.domainExtent;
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
			}, o = I(h)?.axis ?? "both";
			if (e.x && (o === "x" || o === "both") && O.width > 0) {
				if (e.x.minRange != null && O._baseXDomain.length >= 2) {
					let t = O._baseXDomain[0], r = O._baseXDomain[1], i = t instanceof Date, a = i ? t.getTime() : t, o = i ? r.getTime() : r, s = Math.abs(o - a);
					if (s > 0) {
						let t = s / e.x.minRange;
						n = Math.min(n, t);
					}
				}
				r = {
					...r,
					x: a(r.x, n, O.width, O._baseXDomain, e.x)
				};
			}
			if (e.y && (o === "y" || o === "both") && O.height > 0) {
				if (e.y.minRange != null && O._baseYDomain.length >= 2) {
					let t = O._baseYDomain[0], r = O._baseYDomain[1], i = t instanceof Date, a = i ? t.getTime() : t, o = i ? r.getTime() : r, s = Math.abs(o - a);
					if (s > 0) {
						let t = s / e.y.minRange;
						n = Math.min(n, t);
					}
				}
				r = {
					...r,
					y: a(r.y, n, O.height, O._baseYDomain, e.y)
				};
			}
			return {
				scale: n,
				translate: r
			};
		};
	}), me = /* @__PURE__ */ N(() => I(h)?.mode === "domain" && ((I(h).axis ?? "both") !== "y" && i1(O._xScaleProp) || (I(h).axis ?? "both") !== "x" && i1(O._yScaleProp))), he = /* @__PURE__ */ N(() => {
		if (I(h)?.mode === "projection" && I(h)?.scaleExtent && I(ie)) {
			let e = I(ie).scale;
			return [I(h).scaleExtent[0] * e, I(h).scaleExtent[1] * e];
		}
		if (!I(me)) return I(h)?.scaleExtent;
		let e = I(h)?.scaleExtent;
		return [Math.max(1, e?.[0] ?? 1), e?.[1] ?? 1e400];
	}), ge = /* @__PURE__ */ N(() => {
		if (I(h)?.mode === "projection" && I(re).rotation) {
			if (!I(h).rotationExtent && !I(h).rotateExtent && !I(h).tiltExtent) return I(h).translateExtent;
			let [[e, t], [n, r]] = I(h).translateExtent ?? [[-1e400, -1e400], [1e400, 1e400]], [[i, a], [o, s]] = le([[-1e400, -1e400], [1e400, 1e400]]);
			return [[Math.max(e, i), Math.max(t, a)], [Math.min(n, o), Math.min(r, s)]];
		}
		if (!(I(h)?.mode === "projection" && I(h)?.translateExtent)) return I(h)?.translateExtent;
	}), ve = /* @__PURE__ */ N(() => {
		if (I(h)?.mode !== "projection" || !I(h)?.translateExtent || !I(ie) || I(re).rotation) return;
		let e = I(ie).scale, t = I(ie).translate, [[n, r], [i, a]] = I(h).translateExtent;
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
	}), ye = /* @__PURE__ */ N(() => {
		if (!I(me)) return;
		let e = (I(h).axis ?? "both") !== "y" && i1(O._xScaleProp), t = (I(h).axis ?? "both") !== "x" && i1(O._yScaleProp);
		return (n) => {
			let { scale: r, translate: i } = n, a = i.x, o = i.y;
			return e && (a = Math.max(O.width * (1 - r), Math.min(0, a))), t && (o = Math.max(O.height * (1 - r), Math.min(0, o))), {
				scale: r,
				translate: {
					x: a,
					y: o
				}
			};
		};
	}), be = /* @__PURE__ */ N(() => {
		let e = I(h)?.constrain, t = [
			I(ye),
			I(pe),
			I(ve),
			e
		].filter(Boolean);
		if (t.length !== 0) return t.length === 1 ? t[0] : (e) => t.reduce((e, t) => ({
			...e,
			...t(e)
		}), e);
	}), xe = /* @__PURE__ */ N(() => {
		if (!I(y)) return { disabled: !0 };
		let e = typeof I(y) == "object" ? I(y) : {}, t = e.onChange, n = e.onBrushEnd, r = "zoomOnBrush" in e && e.zoomOnBrush, i = I(h)?.mode === "domain" || r, a = I(te)?.brushOptions != null;
		return !i && !a ? e : {
			...e,
			onChange: (e) => {
				ne.publishBrush(e.brush), t?.(e);
			},
			onBrushEnd: (t) => {
				if (!i) n?.(t);
				else {
					if (t.brush.active) {
						if (I(h)?.mode === "domain") O.zoomToBrush(t.brush, e.axis ?? "x");
						else if (r) {
							let n = e.axis ?? "x";
							(n === "x" || n === "both") && (O.brushXDomain = UC(t.brush.x, O._baseXDomain)), (n === "y" || n === "both") && (O.brushYDomain = UC(t.brush.y, O._baseYDomain)), ne.publishDomain(O.brushXDomain, O.brushYDomain);
						}
						n?.(t), t.brush.reset();
					} else I(h)?.mode === "domain" ? O.transform.reset() : r && (O.brushXDomain = void 0, O.brushYDomain = void 0, ne.publishDomain(void 0, void 0)), n?.(t);
					ne.publishBrush(t.brush);
				}
			}
		};
	}), Se = /* @__PURE__ */ P(void 0), Ce = /* @__PURE__ */ P(void 0);
	cr(() => {
		I(h) && !I(Se) && Promise.resolve().then(() => (iw(), ew)).then((e) => F(Se, e.default, !0));
	}), cr(() => {
		I(y) && !I(Ce) && Promise.resolve().then(() => (dw(), aw)).then((e) => F(Ce, e.default, !0));
	});
	let we = /* @__PURE__ */ N(() => typeof window < "u" && (I(l) == null || I(u) == null));
	cr(() => {
		I(we) && I(k) && (O._containerWidth = I(k).clientWidth, O._containerHeight = I(k).clientHeight, O.isMeasured = !0);
	});
	var Te = V(), Ee = L(Te), De = (e) => {
		var t = pw();
		kc(t, () => ({
			class: ["lc-root-container", I(T)],
			...I(E),
			[Nc]: {
				position: I(d),
				top: I(d) === "absolute" ? 0 : null,
				right: I(d) === "absolute" ? 0 : null,
				bottom: I(d) === "absolute" ? 0 : null,
				left: I(d) === "absolute" ? 0 : null,
				"pointer-events": I(c) === !1 ? "none" : null,
				overflow: I(C) ? "hidden" : null,
				width: I(l) ? `${I(l)}px` : "100%",
				height: I(u) ? `${I(u)}px` : "100%"
			}
		}), void 0, void 0, void 0, "svelte-1r8f065");
		var n = ta(t), i = (e) => {
			var t = V(), n = L(t), i = (e) => {
				let t = /* @__PURE__ */ N(() => {
					let { domainExtent: e, constrain: t, apply: n, scaleExtent: r, translateExtent: i, rotationExtent: a, rotateExtent: o, tiltExtent: s, ...c } = I(h);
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
				var n = V(), i = L(n);
				{
					let e = /* @__PURE__ */ N(() => I(h).mode ?? "none"), n = /* @__PURE__ */ N(() => I(y) === !0 || typeof I(y) == "object" && !I(y).disabled || I(h).disablePointer);
					K(i, () => I(Se), (i, a) => {
						a(i, J({
							get mode() {
								return I(e);
							},
							get initialTranslate() {
								return I(de).translate;
							},
							get initialScale() {
								return I(de).scale;
							},
							get initialRotation() {
								return I(oe);
							},
							processRotate: se,
							get pivotRotate() {
								return I(ue);
							},
							get processTranslate() {
								return I(fe);
							}
						}, () => I(t).transformProps, {
							get scaleExtent() {
								return I(he);
							},
							get translateExtent() {
								return I(ge);
							},
							get rotationExtent() {
								return I(ce);
							},
							get constrain() {
								return I(be);
							},
							get disablePointer() {
								return I(n);
							},
							get ondragstart() {
								return I(v);
							},
							get onTransform() {
								return I(g);
							},
							get ondragend() {
								return I(_);
							},
							get state() {
								return O.transformState;
							},
							set state(e) {
								O.transformState = e;
							},
							children: (e, t) => {
								r(e);
							},
							$$slots: { default: !0 }
						}));
					});
				}
				H(e, n);
			}, a = (e) => {
				r(e);
			};
			W(n, (e) => {
				I(h) && I(Se) ? e(i) : e(a, -1);
			}), H(e, t);
		};
		W(n, (e) => {
			(!I(we) || O.isMeasured) && e(i);
		}), _e(t), tl(t, (e) => F(k, e), () => I(k)), Xc(t, "clientWidth", (e) => O._containerWidth = e), Xc(t, "clientHeight", (e) => O._containerHeight = e), H(e, t);
	};
	W(Ee, (e) => {
		(I(s) === !0 || typeof window < "u") && e(De);
	}), H(e, Te), j();
}
// node_modules/layerchart/dist/utils/occlusion.js
function hw(e, t, n = {}) {
	let { priority: r, padding: i = 0 } = n, a = r ? [...e].sort(um(r, "desc")) : e, o = [], s = [];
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
	hm();
}));
// node_modules/layerchart/dist/utils/fonts.svelte.js
function _w() {
	return typeof document < "u" && document.fonts && yw(), vw;
}
var vw, yw, bw = t((() => {
	X(), w_(), Ty(), vw = 0, yw = Ao((e) => {
		let t = document.fonts, n = () => {
			my(), vw++, e();
		};
		return t.addEventListener("loadingdone", n), () => t.removeEventListener("loadingdone", n);
	});
}));
wd(), hm(), Up(), g1();
function xw(e, t = { multiline: !1 }) {
	let { multiline: n = !1, placement: r = "bottom" } = t;
	return function(t, i) {
		let a = "";
		if (+e >= +new $p({ duration: { years: 1 } })) a = tm(t, "year");
		else if (+e >= +new $p({ duration: { days: 28 } })) {
			let e = i === 0 || +vd.floor(t) == +t;
			a = n ? [tm(t, "month", { variant: "short" }), e && tm(t, "year")] : tm(t, "month", { variant: "short" }) + (e ? ` '${tm(t, "year", { variant: "short" })}` : "");
		} else if (+e >= +new $p({ duration: { days: 1 } })) {
			let r = i === 0 || t.getDate() <= e.days;
			a = n ? [tm(t, "custom", { custom: Q.DayOfMonth_numeric }), r && tm(t, "month", { variant: "short" })] : tm(t, "day", { variant: "short" });
		} else if (+e >= +new $p({ duration: { hours: 1 } })) {
			let e = i === 0 || +$u.floor(t) == +t;
			a = n ? [tm(t, "custom", { custom: Q.Hour_numeric }), e && tm(t, "day", { variant: "short" })] : e ? tm(t, "day", { variant: "short" }) : tm(t, "custom", { custom: Q.Hour_numeric });
		} else if (+e >= +new $p({ duration: { minutes: 1 } })) {
			let e = i === 0 || +$u.floor(t) == +t;
			a = n ? [tm(t, "time", { variant: "short" }), e && tm(t, "day", { variant: "short" })] : tm(t, "time", { variant: "short" });
		} else if (+e >= +new $p({ duration: { seconds: 1 } })) {
			let e = i === 0 || +$u.floor(t) == +t;
			a = [tm(t, "time"), n && e && tm(t, "day", { variant: "short" })];
		} else if (+e >= +new $p({ duration: { milliseconds: 1 } })) {
			let e = i === 0 || +$u.floor(t) == +t;
			a = [tm(t, "custom", { custom: [
				Q.Hour_2Digit,
				Q.Minute_2Digit,
				Q.Second_2Digit,
				Q.MiliSecond_3,
				Q.Hour_woAMPM
			] }), n && e && tm(t, "day", { variant: "short" })];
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
	if (wu(t) && "interval" in t) return t.interval === null || !("ticks" in e) || typeof e.ticks != "function" ? [] : e.ticks(t.interval);
	if (i1(e)) {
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
	let r = n.utc ?? !1, i = wu(t) ? t.type : t, a = r ? yd : vd, o = r ? ed : $u, s = r ? Qu : Zu, c = r ? Xu : Yu, l = Ju, u = Bu, d = (e) => (t) => +e.floor(t) == +t;
	return i === "integer" ? e.filter(Number.isInteger) : i === "year" || i === Z.CalendarYear ? e.filter(d(a)) : i === "month" || i === Z.Month || i === Z.MonthYear ? e.filter((e) => (r ? e.getUTCDate() : e.getDate()) < 7) : i === "day" || i === Z.Day ? e.filter(d(o)) : i === "hour" || i === Z.Hour ? e.filter(d(s)) : i === "minute" || i === Z.Minute ? e.filter(d(c)) : i === "second" || i === Z.Second ? e.filter(d(l)) : i === "millisecond" || i === Z.Millisecond ? e.filter(d(u)) : e;
}
function ww(e) {
	let { scale: t, ticks: n, count: r, formatType: i, multiline: a, placement: o } = e;
	if (i) {
		if (o1(t)) {
			let e = wu(i) ? i : { type: i };
			return (t) => tm(t, {
				...e,
				options: {
					...e.options,
					utc: !0
				}
			});
		}
		return (e) => tm(e, i);
	}
	if (a1(t) && r) {
		let e;
		if (wu(n) && "interval" in n && n.interval != null) {
			let t = n.interval.floor(/* @__PURE__ */ new Date()), r = n.interval.ceil(/* @__PURE__ */ new Date());
			e = xw(new $p({
				start: t,
				end: r
			}), {
				multiline: a,
				placement: o
			});
		} else {
			let [n, i] = Sd(t.domain()[0], t.domain()[1], r);
			e = xw(new $p({
				start: n,
				end: i
			}), {
				multiline: a,
				placement: o
			});
		}
		return o1(t) ? (t, n) => e(kp(t), n) : e;
	}
	return t.tickFormat ? t.tickFormat(r) : (e) => `${e}`;
}
X(), uu(), O5(), hm(), ys(), g1(), gw(), Ty(), bw(), D1(), m0(), c0();
var Tw = class {
	#e = () => ({});
	#t = /* @__PURE__ */ N(() => this.#e());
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
		}[I(this.#t).placement];
		return n ? this.ctx.isometric.viewportAnchors(t, n) : void 0;
	}
	#a = /* @__PURE__ */ N(() => {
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
		return I(this.#a);
	}
	set back(e) {
		F(this.#a, e);
	}
	#o = /* @__PURE__ */ N(() => {
		if (I(this.#t).placement === "back" && !this.back) return !1;
		let e = this.#n?.();
		if (!e || I(this.#t).facetAll) return !0;
		switch (I(this.#t).placement) {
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
		return I(this.#o);
	}
	set visible(e) {
		F(this.#o, e);
	}
	constructor(e) {
		this.#e = e, this.ctx.registerComponent({
			name: "Axis",
			kind: "composite-mark"
		});
		let t = Symbol("Axis");
		ur(() => {
			this.ctx._reportAutoPadding(t, this.autoPaddingOverflow);
		}), ur(() => () => this.ctx._reportAutoPadding(t, null));
	}
	#s = /* @__PURE__ */ N(() => {
		let e = I(this.#t).placement;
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
		}, i = I(this.#f);
		for (let e of this.tickItems) {
			let a = this.#N(e.tickLabelProps, i);
			r.left = Math.max(r.left, -a.x), r.top = Math.max(r.top, -a.y), r.right = Math.max(r.right, a.x + a.width - t), r.bottom = Math.max(r.bottom, a.y + a.height - n);
		}
		let a = this.resolvedLabelProps;
		if (a.value) {
			let { labelPlacement: t = "middle" } = I(this.#t), n = _y(String(a.value), 0, 0, {
				style: I(this.#p),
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
		return I(this.#s);
	}
	set autoPaddingOverflow(e) {
		F(this.#s, e);
	}
	#c = /* @__PURE__ */ N(() => G("lc-axis-tick-label", I(this.#t).classes?.tickLabel, I(this.#t).tickLabelProps?.class));
	#l = /* @__PURE__ */ N(() => I(this.#t).tickLabelProps?.fontSize);
	#u = /* @__PURE__ */ N(() => G("lc-axis-label", I(this.#t).classes?.label, I(this.#t).labelProps?.class));
	#d = /* @__PURE__ */ N(() => I(this.#t).labelProps?.fontSize);
	#f = /* @__PURE__ */ N(() => (_w(), this.ctx.containerWidth, hy(this.ctx.containerRef, I(this.#c), I(this.#l))));
	#p = /* @__PURE__ */ N(() => (_w(), this.ctx.containerWidth, hy(this.ctx.containerRef, I(this.#u), I(this.#d))));
	#m = /* @__PURE__ */ N(() => {
		let e = I(this.#t).placement;
		return e === "back" ? "back" : e === "angle" ? "angle" : e === "radius" ? "radius" : ["top", "bottom"].includes(e) ? "horizontal" : "vertical";
	});
	get orientation() {
		return I(this.#m);
	}
	set orientation(e) {
		F(this.#m, e);
	}
	#h = /* @__PURE__ */ N(() => {
		let e = I(this.#t).scale ?? (this.orientation === "back" ? this.ctx.zScale : ["horizontal", "angle"].includes(this.orientation) ? this.ctx.xScale : this.ctx.yScale), t = I(this.#t).domain;
		return t && e ? e.copy().domain(t) : e;
	});
	get scale() {
		return I(this.#h);
	}
	set scale(e) {
		F(this.#h, e);
	}
	#g = /* @__PURE__ */ N(() => this.orientation === "back" ? null : ["horizontal", "angle"].includes(this.orientation) ? this.ctx.xInterval : this.ctx.yInterval);
	get interval() {
		return I(this.#g);
	}
	set interval(e) {
		F(this.#g, e);
	}
	#_ = /* @__PURE__ */ N(() => {
		let e = I(this.#t).placement;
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
		return I(this.#_);
	}
	set defaultTickSpacing(e) {
		F(this.#_, e);
	}
	#v = /* @__PURE__ */ N(() => {
		let e = I(this.#t).tickSpacing;
		return e === void 0 ? i1(this.scale) && this.interval == null ? null : this.defaultTickSpacing : e;
	});
	get tickSpacing() {
		return I(this.#v);
	}
	set tickSpacing(e) {
		F(this.#v, e);
	}
	#y = /* @__PURE__ */ N(() => {
		let e = I(this.#t).format;
		if (e !== void 0) return e;
		if (this.ctx.series.stackLayout === "stackExpand" && (this.ctx.valueAxis === "x" && ["horizontal", "angle"].includes(this.orientation) || this.ctx.valueAxis === "y" && ["vertical", "radius"].includes(this.orientation))) return "percentRound";
	});
	get resolvedFormat() {
		return I(this.#y);
	}
	set resolvedFormat(e) {
		F(this.#y, e);
	}
	#b = /* @__PURE__ */ N(() => Ml(this.ctx.xRange));
	get xRangeMinMax() {
		return I(this.#b);
	}
	set xRangeMinMax(e) {
		F(this.#b, e);
	}
	#x = /* @__PURE__ */ N(() => Ml(this.ctx.yRange));
	get yRangeMinMax() {
		return I(this.#x);
	}
	set yRangeMinMax(e) {
		F(this.#x, e);
	}
	#S = /* @__PURE__ */ N(() => {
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
		return I(this.#S);
	}
	set ctxSize(e) {
		F(this.#S, e);
	}
	#C = /* @__PURE__ */ N(() => {
		if (!this.ctxSize) return this.ctxSize;
		let e = this.ctx.transformState;
		return e?.mode === "domain" && i1(this.scale) && e.scale > 1 ? this.ctxSize * e.scale : this.ctxSize;
	});
	get effectiveSize() {
		return I(this.#C);
	}
	set effectiveSize(e) {
		F(this.#C, e);
	}
	#w = /* @__PURE__ */ N(() => {
		let e = I(this.#t).ticks;
		if (typeof e == "number") return e;
		if (this.tickSpacing && this.effectiveSize) return Math.round(this.effectiveSize / this.tickSpacing);
	});
	get tickCount() {
		return I(this.#w);
	}
	set tickCount(e) {
		F(this.#w, e);
	}
	#T = /* @__PURE__ */ N(() => {
		let e = I(this.#t).ticks;
		if (typeof e == "number") return e;
		if (this.defaultTickSpacing && this.effectiveSize) return Math.round(this.effectiveSize / this.defaultTickSpacing);
	});
	get formatCount() {
		return I(this.#T);
	}
	set formatCount(e) {
		F(this.#T, e);
	}
	#E = /* @__PURE__ */ N(() => {
		let e = I(this.#t).ticks, t = Sw(this.scale, e, this.tickCount);
		if (this.interval != null) {
			let e = t[t.length - 1], n = this.scale.domain()[1];
			e != null && +e >= +n && t.pop();
		}
		return t = Cw(t, this.resolvedFormat, { utc: o1(this.scale) }), ju(t);
	});
	get tickVals() {
		return I(this.#E);
	}
	set tickVals(e) {
		F(this.#E, e);
	}
	#D = /* @__PURE__ */ N(() => ww({
		scale: this.scale,
		ticks: I(this.#t).ticks,
		count: this.formatCount,
		formatType: this.resolvedFormat,
		multiline: I(this.#t).tickMultiline ?? !1,
		placement: I(this.#t).placement
	}));
	get tickFormat() {
		return I(this.#D);
	}
	set tickFormat(e) {
		F(this.#D, e);
	}
	getCoords(e) {
		let t = I(this.#t).placement, n = this.scale;
		switch (t) {
			case "top":
			case "bottom": return {
				x: n(e) + (i1(n) ? n.bandwidth() / 2 : this.ctx.xInterval ? (n(this.ctx.xInterval.offset(e)) - n(e)) / 2 : 0),
				y: t === "top" ? this.yRangeMinMax[0] : this.yRangeMinMax[1]
			};
			case "left":
			case "right": return {
				x: t === "left" ? this.xRangeMinMax[0] : this.xRangeMinMax[1],
				y: n(e) + (i1(n) ? n.bandwidth() / 2 : this.ctx.yInterval ? (n(this.ctx.yInterval.offset(e)) - n(e)) / 2 : 0)
			};
			case "angle": return {
				x: n(e),
				y: this.yRangeMinMax[1]
			};
			case "radius": return {
				x: this.xRangeMinMax[0],
				y: n(e) + (i1(n) ? n.bandwidth() / 2 : 0)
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
		let { placement: t, tickLength: n = 4 } = I(this.#t);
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
	#O = /* @__PURE__ */ N(() => {
		let { placement: e, labelPlacement: t = "middle" } = I(this.#t);
		return e === "left" || this.orientation === "horizontal" && t === "start" ? -this.ctx.padding.left : e === "right" || this.orientation === "horizontal" && t === "end" ? this.ctx.width + this.ctx.padding.right : this.ctx.width / 2;
	});
	get resolvedLabelX() {
		return I(this.#O);
	}
	set resolvedLabelX(e) {
		F(this.#O, e);
	}
	#k = /* @__PURE__ */ N(() => {
		let { placement: e, labelPlacement: t = "middle" } = I(this.#t);
		return e === "top" || this.orientation === "vertical" && t === "start" ? -this.ctx.padding.top : this.orientation === "vertical" && t === "middle" ? this.ctx.height / 2 : e === "bottom" || t === "end" ? this.ctx.height + this.ctx.padding.bottom : "0";
	});
	get resolvedLabelY() {
		return I(this.#k);
	}
	set resolvedLabelY(e) {
		F(this.#k, e);
	}
	#A = /* @__PURE__ */ N(() => {
		let { placement: e, labelPlacement: t = "middle" } = I(this.#t);
		return t === "middle" ? "middle" : e === "right" || this.orientation === "horizontal" && t === "end" ? "end" : "start";
	});
	get resolvedLabelTextAnchor() {
		return I(this.#A);
	}
	set resolvedLabelTextAnchor(e) {
		F(this.#A, e);
	}
	#j = /* @__PURE__ */ N(() => {
		let { placement: e, labelPlacement: t = "middle" } = I(this.#t);
		return e === "top" || this.orientation === "vertical" && t === "start" || e === "left" && t === "middle" ? "start" : "end";
	});
	get resolvedLabelVerticalAnchor() {
		return I(this.#j);
	}
	set resolvedLabelVerticalAnchor(e) {
		F(this.#j, e);
	}
	#M = /* @__PURE__ */ N(() => {
		let { label: e = "", labelPlacement: t = "middle", labelProps: n, stroke: r, fill: i, classes: a = {} } = I(this.#t), o = this.#i(n?.viewport);
		return this.back && I(this.#t).placement === "back" ? {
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
			class: G("lc-axis-label", a.label, n?.class)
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
			class: G("lc-axis-label", a.label, n?.class)
		};
	});
	get resolvedLabelProps() {
		return I(this.#M);
	}
	set resolvedLabelProps(e) {
		F(this.#M, e);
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
		let t = I(this.#t).tickOcclusion;
		if (!t || e.length <= 1) return e;
		let { padding: n = 4, priority: r = "end" } = t === !0 ? {} : t, i = new Map(e.map((e, t) => [e, t])), a = e.length - 1;
		function o(t) {
			let n = i.get(t);
			return r === "start" ? -n : r === "start-end" && (n === 0 || n === a) ? e.length : n;
		}
		let s = I(this.#f);
		return hw(e, (e) => this.#N(e.tickLabelProps, s), {
			priority: o,
			padding: n
		}).sort((e, t) => i.get(e) - i.get(t));
	}
	#F = /* @__PURE__ */ N(() => {
		let { motion: e, stroke: t, fill: n, tickLabelProps: r } = I(this.#t), i = this.tickVals.map((i, a) => {
			let o = this.getCoords(i), [s, c] = Ex(o.x, o.y), [l, u] = Ex(o.x, o.y + (I(this.#t).tickLength ?? 4)), d = {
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
				class: I(this.#c)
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
		return I(this.#F);
	}
	set tickItems(e) {
		F(this.#F, e);
	}
};
z(), B(), X(), ys(), cv();
var Ew = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.Group.Line.Text.Rule.placement.label.labelPlacement.labelProps.rule.grid.ticks.tickSpacing.tickOcclusion.tickMultiline.tickLength.tickMarks.format.tickLabelProps.stroke.fill.motion.transitionIn.transitionInParams.scale.domain.classes.class.tickLabel.facetAll".split(".")), Dw = /* @__PURE__ */ wo("<!> <!> <!>", 1);
function Ow(e, t) {
	A(t, !0);
	let n = Y(t, "label", 3, ""), r = Y(t, "labelPlacement", 3, "middle"), i = Y(t, "rule", 3, !1), a = Y(t, "grid", 3, !1), o = Y(t, "tickOcclusion", 3, !1), s = Y(t, "tickMultiline", 3, !1), c = Y(t, "tickLength", 3, 4), l = Y(t, "tickMarks", 3, !0), u = Y(t, "classes", 19, () => ({})), d = /* @__PURE__ */ q(t, Ew), f = new Tw(() => ({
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
	var p = V(), m = L(p), h = (e) => {
		var r = V(), o = L(r);
		{
			let e = /* @__PURE__ */ N(() => G("lc-axis", `placement-${t.placement}`, u().root, t.class));
			K(o, () => t.Group, (r, o) => {
				o(r, J(() => d, {
					get "data-placement"() {
						return t.placement;
					},
					get class() {
						return I(e);
					},
					children: (e, r) => {
						var o = Dw(), s = L(o), d = (e) => {
							var n = V(), r = L(n), a = (e) => {
								var n = V(), r = L(n);
								{
									let e = /* @__PURE__ */ N(() => sv(i(), "lc-axis-rule", u().rule ?? ""));
									K(r, () => t.Line, (n, r) => {
										r(n, J({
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
										}, () => I(e)));
									});
								}
								H(e, n);
							};
							W(r, (e) => {
								f.back && e(a);
							}), H(e, n);
						}, p = (e) => {
							var n = V(), r = L(n);
							{
								let e = /* @__PURE__ */ N(() => t.placement === "left" ? "$left" : t.placement === "right" ? "$right" : t.placement === "angle"), n = /* @__PURE__ */ N(() => t.placement === "top" ? "$top" : t.placement === "bottom" ? "$bottom" : t.placement === "radius"), a = /* @__PURE__ */ N(() => sv(i(), "lc-axis-rule", u().rule ?? ""));
								K(r, () => t.Rule, (r, i) => {
									i(r, J({
										get x() {
											return I(e);
										},
										get y() {
											return I(n);
										},
										get stroke() {
											return t.stroke;
										},
										get motion() {
											return t.motion;
										}
									}, () => I(a)));
								});
							}
							H(e, n);
						};
						W(s, (e) => {
							i() !== !1 && t.placement === "back" ? e(d) : i() !== !1 && e(p, 1);
						});
						var m = R(s, 2), h = (e) => {
							var t = V();
							U(L(t), n, () => ({ props: f.resolvedLabelProps })), H(e, t);
						}, g = (e) => {
							var n = V();
							K(L(n), () => t.Text, (e, t) => {
								t(e, J(() => f.resolvedLabelProps));
							}), H(e, n);
						};
						W(m, (e) => {
							typeof n() == "function" ? e(h) : n() && e(g, 1);
						}), Ps(R(m, 2), 19, () => f.tickItems, (e) => e.key, (e, n, r) => {
							var i = V();
							K(L(i), () => t.Group, (e, i) => {
								i(e, {
									get transitionIn() {
										return t.transitionIn;
									},
									get transitionInParams() {
										return t.transitionInParams;
									},
									class: "lc-axis-tick-group",
									children: (e, i) => {
										var o = Dw(), s = L(o), d = (e) => {
											var r = V(), i = L(r);
											{
												let e = /* @__PURE__ */ N(() => f.orientation === "horizontal" || f.orientation === "angle" ? I(n).tick : !1), r = /* @__PURE__ */ N(() => f.orientation === "vertical" || f.orientation === "radius" ? I(n).tick : !1), o = /* @__PURE__ */ N(() => sv(a(), "lc-axis-grid", u().rule ?? ""));
												K(i, () => t.Rule, (n, i) => {
													i(n, J({
														get x() {
															return I(e);
														},
														get y() {
															return I(r);
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return t.motion;
														}
													}, () => I(o)));
												});
											}
											H(e, r);
										};
										W(s, (e) => {
											a() !== !1 && f.orientation !== "back" && e(d);
										});
										var p = R(s, 2), m = (e) => {
											let r = /* @__PURE__ */ N(() => G("lc-axis-tick", u().tick));
											var i = V(), a = L(i), o = (e) => {
												var i = V(), a = L(i);
												{
													let e = /* @__PURE__ */ N(() => I(n).tickCoordsY + (t.placement === "top" ? -c() : c()));
													K(a, () => t.Line, (i, a) => {
														a(i, {
															get x1() {
																return I(n).tickCoordsX;
															},
															get y1() {
																return I(n).tickCoordsY;
															},
															get x2() {
																return I(n).tickCoordsX;
															},
															get y2() {
																return I(e);
															},
															get stroke() {
																return t.stroke;
															},
															get motion() {
																return t.motion;
															},
															get class() {
																return I(r);
															}
														});
													});
												}
												H(e, i);
											}, s = (e) => {
												var i = V(), a = L(i);
												{
													let e = /* @__PURE__ */ N(() => I(n).tickCoordsX + (t.placement === "left" ? -c() : c()));
													K(a, () => t.Line, (i, a) => {
														a(i, {
															get x1() {
																return I(n).tickCoordsX;
															},
															get y1() {
																return I(n).tickCoordsY;
															},
															get x2() {
																return I(e);
															},
															get y2() {
																return I(n).tickCoordsY;
															},
															get stroke() {
																return t.stroke;
															},
															get motion() {
																return t.motion;
															},
															get class() {
																return I(r);
															}
														});
													});
												}
												H(e, i);
											}, l = (e) => {
												var i = V(), a = L(i);
												{
													let e = /* @__PURE__ */ N(() => I(n).tickCoordsX + f.back.left.x * c()), i = /* @__PURE__ */ N(() => I(n).tickCoordsY + f.back.left.y * c());
													K(a, () => t.Line, (a, o) => {
														o(a, {
															get x1() {
																return I(n).tickCoordsX;
															},
															get y1() {
																return I(n).tickCoordsY;
															},
															get x2() {
																return I(e);
															},
															get y2() {
																return I(i);
															},
															get stroke() {
																return t.stroke;
															},
															get motion() {
																return t.motion;
															},
															get class() {
																return I(r);
															}
														});
													});
												}
												H(e, i);
											}, d = (e) => {
												var i = V();
												K(L(i), () => t.Line, (e, i) => {
													i(e, {
														get x1() {
															return I(n).radialTickCoordsX;
														},
														get y1() {
															return I(n).radialTickCoordsY;
														},
														get x2() {
															return I(n).radialTickMarkCoordsX;
														},
														get y2() {
															return I(n).radialTickMarkCoordsY;
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return t.motion;
														},
														get class() {
															return I(r);
														}
													});
												}), H(e, i);
											};
											W(a, (e) => {
												f.orientation === "horizontal" ? e(o) : f.orientation === "vertical" ? e(s, 1) : f.orientation === "back" && f.back ? e(l, 2) : f.orientation === "angle" && e(d, 3);
											}), H(e, i);
										};
										W(p, (e) => {
											l() && e(m);
										});
										var h = R(p, 2), g = (e) => {
											var i = V();
											U(L(i), () => t.tickLabel, () => ({
												props: I(n).tickLabelProps,
												index: I(r)
											})), H(e, i);
										}, _ = (e) => {
											var r = V();
											K(L(r), () => t.Text, (e, t) => {
												t(e, J(() => I(n).tickLabelProps));
											}), H(e, r);
										};
										W(h, (e) => {
											t.tickLabel ? e(g) : e(_, -1);
										}), H(e, o);
									},
									$$slots: { default: !0 }
								});
							}), H(e, i);
						}), H(e, o);
					},
					$$slots: { default: !0 }
				}));
			});
		}
		H(e, r);
	};
	W(m, (e) => {
		f.visible && e(h);
	}), H(e, p), j();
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
	X(), $o(), X1(), y0(), J_(), D1(), m0(), c0(), N1(), Aw = (e, t) => t, jw = class {
		#e = () => ({});
		#t = /* @__PURE__ */ N(() => this.#e());
		chartCtx = x1();
		markData = i0();
		geo = O1();
		#n = /* @__PURE__ */ N(() => B1(I(this.#t).x1, I(this.#t).y1, I(this.#t).x2, I(this.#t).y2));
		get dataMode() {
			return I(this.#n);
		}
		set dataMode(e) {
			F(this.#n, e);
		}
		#r = /* @__PURE__ */ N(() => this.dataMode ? this.markData(I(this.#t).data) : []);
		#i = /* @__PURE__ */ N(() => {
			if (!this.dataMode) return [];
			let e = I(this.#t).key ?? Aw;
			return I(this.#r).map((t, n) => {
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
			return I(this.#i);
		}
		set resolvedItems(e) {
			F(this.#i, e);
		}
		#a = l0();
		#o = /* @__PURE__ */ N(() => I(this.#t).z1 == null && I(this.#t).z2 == null || !this.#a() ? null : this.chartCtx.isometricLift);
		#s(e, t) {
			return e == null ? 0 : this.dataMode ? V1(e, t, this.chartCtx.zScale, 0) : typeof e == "number" ? e : 0;
		}
		#c(e) {
			let t = this.#l(e), n = I(this.#o);
			if (!n) return t;
			let r = this.#s(I(this.#t).z1, e), i = this.#s(I(this.#t).z2, e);
			return {
				x1: t.x1 + n.x * r,
				y1: t.y1 + n.y * r,
				x2: t.x2 + n.x * i,
				y2: t.y2 + n.y * i
			};
		}
		#l(e) {
			let t = I(this.#t);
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
		#u = /* @__PURE__ */ N(() => g0(I(this.#t).dashArray));
		get dashArrayResolved() {
			return I(this.#u);
		}
		set dashArrayResolved(e) {
			F(this.#u, e);
		}
		#d = /* @__PURE__ */ N(() => this.dashArrayResolved ? this.dashArrayResolved.join(" ") : void 0);
		get dashArrayAttr() {
			return I(this.#d);
		}
		set dashArrayAttr(e) {
			F(this.#d, e);
		}
		#f = null;
		#p;
		#m;
		#h;
		#g;
		get motionX1() {
			return this.#p.current + (I(this.#o)?.x ?? 0) * this.#s(I(this.#t).z1);
		}
		get motionY1() {
			return this.#m.current + (I(this.#o)?.y ?? 0) * this.#s(I(this.#t).z1);
		}
		get motionX2() {
			return this.#h.current + (I(this.#o)?.x ?? 0) * this.#s(I(this.#t).z2);
		}
		get motionY2() {
			return this.#g.current + (I(this.#o)?.y ?? 0) * this.#s(I(this.#t).z2);
		}
		#_ = /* @__PURE__ */ N(() => typeof I(this.#t).fill == "string" ? I(this.#t).fill : void 0);
		get staticFill() {
			return I(this.#_);
		}
		set staticFill(e) {
			F(this.#_, e);
		}
		#v = /* @__PURE__ */ N(() => typeof I(this.#t).fillOpacity == "number" ? I(this.#t).fillOpacity : void 0);
		get staticFillOpacity() {
			return I(this.#v);
		}
		set staticFillOpacity(e) {
			F(this.#v, e);
		}
		#y = /* @__PURE__ */ N(() => typeof I(this.#t).stroke == "string" ? I(this.#t).stroke : void 0);
		get staticStroke() {
			return I(this.#y);
		}
		set staticStroke(e) {
			F(this.#y, e);
		}
		#b = /* @__PURE__ */ N(() => typeof I(this.#t).strokeWidth == "number" ? I(this.#t).strokeWidth : void 0);
		get staticStrokeWidth() {
			return I(this.#b);
		}
		set staticStrokeWidth(e) {
			F(this.#b, e);
		}
		#x = /* @__PURE__ */ N(() => typeof I(this.#t).opacity == "number" ? I(this.#t).opacity : void 0);
		get staticOpacity() {
			return I(this.#x);
		}
		set staticOpacity(e) {
			F(this.#x, e);
		}
		#S = /* @__PURE__ */ N(() => typeof I(this.#t).class == "string" ? I(this.#t).class : void 0);
		get staticClassName() {
			return I(this.#S);
		}
		set staticClassName(e) {
			F(this.#S, e);
		}
		#C = /* @__PURE__ */ N(() => typeof I(this.#t).strokeWidth == "number" ? `${I(this.#t).strokeWidth}px` : "1px");
		get staticHeight() {
			return I(this.#C);
		}
		set staticHeight(e) {
			F(this.#C, e);
		}
		constructor(e) {
			this.#e = e;
			let t = e(), n = t.initialX1 ?? (typeof t.x1 == "number" ? t.x1 : 0), r = t.initialY1 ?? (typeof t.y1 == "number" ? t.y1 : 0), i = t.initialX2 ?? (typeof t.x2 == "number" ? t.x2 : 0), a = t.initialY2 ?? (typeof t.y2 == "number" ? t.y2 : 0);
			if (this.#p = R_(n, () => typeof I(this.#t).x1 == "number" ? I(this.#t).x1 : 0, t.motion), this.#m = R_(r, () => typeof I(this.#t).y1 == "number" ? I(this.#t).y1 : 0, t.motion), this.#h = R_(i, () => typeof I(this.#t).x2 == "number" ? I(this.#t).x2 : 0, t.motion), this.#g = R_(a, () => typeof I(this.#t).y2 == "number" ? I(this.#t).y2 : 0, t.motion), this.#f = V_(t.motion), this.#f) {
				let e = this.#f;
				cr(() => {
					if (!this.dataMode) return;
					let t = I(this.#t).key ?? Aw, n = /* @__PURE__ */ new Set();
					for (let r = 0; r < I(this.#r).length; r++) {
						let i = I(this.#r)[r], a = t(i, r);
						n.add(a);
						let o = this.#c(i);
						Ei(() => e.update(a, o));
					}
					Ei(() => e.cleanup(n));
				});
			}
		}
	};
}));
// node_modules/layerchart/dist/components/Line/Line.svg.svelte
function Nw(e, t) {
	let n = Oo();
	A(t, !0);
	let r = /* @__PURE__ */ q(t, Pw), i = new jw(() => ({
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
	})), a = /* @__PURE__ */ N(() => t.markerStart || t.marker ? dv("marker-start", n) : ""), o = /* @__PURE__ */ N(() => t.markerMid || t.marker ? dv("marker-mid", n) : ""), s = /* @__PURE__ */ N(() => t.markerEnd || t.marker ? dv("marker-end", n) : "");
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
	var c = V(), l = L(c), u = (e) => {
		var n = Iw(), c = L(n);
		{
			let e = /* @__PURE__ */ N(() => t.markerStart ?? t.marker);
			W5(c, {
				get id() {
					return I(a);
				},
				get marker() {
					return I(e);
				}
			});
		}
		var l = R(c);
		{
			let e = /* @__PURE__ */ N(() => t.markerMid ?? t.marker);
			W5(l, {
				get id() {
					return I(o);
				},
				get marker() {
					return I(e);
				}
			});
		}
		var u = R(l);
		{
			let e = /* @__PURE__ */ N(() => t.markerEnd ?? t.marker);
			W5(u, {
				get id() {
					return I(s);
				},
				get marker() {
					return I(e);
				}
			});
		}
		Ps(R(u), 17, () => i.resolvedItems, (e) => e.key, (e, n) => {
			let c = /* @__PURE__ */ N(() => q1(t.fill, I(n).d, i.chartCtx.cScale)), l = /* @__PURE__ */ N(() => q1(t.stroke, I(n).d, i.chartCtx.cScale)), u = /* @__PURE__ */ N(() => Y1(t.fillOpacity, I(n).d)), d = /* @__PURE__ */ N(() => Y1(t.strokeWidth, I(n).d)), f = /* @__PURE__ */ N(() => Y1(t.opacity, I(n).d)), p = /* @__PURE__ */ N(() => Y1(t.class, I(n).d));
			var m = Fw();
			kc(m, (e) => ({
				...r,
				x1: I(n).x1,
				y1: I(n).y1,
				x2: I(n).x2,
				y2: I(n).y2,
				fill: I(c),
				stroke: I(l),
				"fill-opacity": I(u),
				"stroke-width": I(d),
				opacity: I(f),
				"marker-start": I(a) ? `url(#${I(a)})` : void 0,
				"marker-mid": I(o) ? `url(#${I(o)})` : void 0,
				"marker-end": I(s) ? `url(#${I(s)})` : void 0,
				"stroke-dasharray": i.dashArrayAttr,
				class: e
			}), [() => G("lc-line", I(p))]), H(e, m);
		}), H(e, n);
	}, d = (e) => {
		var n = Lw(), c = L(n);
		kc(c, (e) => ({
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
			"marker-start": I(a) ? `url(#${I(a)})` : void 0,
			"marker-mid": I(o) ? `url(#${I(o)})` : void 0,
			"marker-end": I(s) ? `url(#${I(s)})` : void 0,
			"stroke-dasharray": i.dashArrayAttr,
			class: e
		}), [() => G("lc-line", i.staticClassName)]);
		var l = R(c);
		{
			let e = /* @__PURE__ */ N(() => t.markerStart ?? t.marker);
			W5(l, {
				get id() {
					return I(a);
				},
				get marker() {
					return I(e);
				}
			});
		}
		var u = R(l);
		{
			let e = /* @__PURE__ */ N(() => t.markerMid ?? t.marker);
			W5(u, {
				get id() {
					return I(o);
				},
				get marker() {
					return I(e);
				}
			});
		}
		var d = R(u);
		{
			let e = /* @__PURE__ */ N(() => t.markerEnd ?? t.marker);
			W5(d, {
				get id() {
					return I(s);
				},
				get marker() {
					return I(e);
				}
			});
		}
		H(e, n);
	};
	W(l, (e) => {
		i.dataMode ? e(u) : e(d, -1);
	}), H(e, c), j();
}
var Pw, Fw, Iw, Lw, Rw = t((() => {
	z(), B(), X(), ys(), G5(), X1(), Mw(), Pw = /* @__PURE__ */ new Set([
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
	]), Fw = /* @__PURE__ */ Eo("<line></line>"), Iw = /* @__PURE__ */ Eo("<!><!><!><!>", 1), Lw = /* @__PURE__ */ Eo("<line></line><!><!><!>", 1);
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
	X(), $o(), X1(), J_(), hm(), Ty(), D1(), c0(), N1(), m0(), k0(), Gw = (e, t) => t, Kw = class {
		#e = () => ({});
		#t = /* @__PURE__ */ N(() => this.#e());
		chartCtx = x1();
		markData = i0();
		geo = O1();
		#n = l0();
		#r = /* @__PURE__ */ N(() => I(this.#t).viewport ? w0(this.#n()) : null);
		get viewportMatrix() {
			return I(this.#r);
		}
		set viewportMatrix(e) {
			F(this.#r, e);
		}
		viewportTransform(e, t) {
			let n = this.viewportMatrix;
			return !n || typeof e != "number" || typeof t != "number" ? "" : `translate(${e},${t}) ${C0(n)} translate(${-e},${-t})`;
		}
		#i = /* @__PURE__ */ N(() => E0(this.chartCtx, this.#n, I(this.#t).z, this.dataMode));
		#a(e) {
			return this.chartCtx.heightOf(e, I(this.#t).z)[1];
		}
		#o = /* @__PURE__ */ P();
		get pathRef() {
			return I(this.#o);
		}
		set pathRef(e) {
			F(this.#o, e, !0);
		}
		#s = /* @__PURE__ */ N(() => I(this.#t).data != null || Bw(I(this.#t).x) || Bw(I(this.#t).y));
		get dataMode() {
			return I(this.#s);
		}
		set dataMode(e) {
			F(this.#s, e);
		}
		#c = /* @__PURE__ */ N(() => this.dataMode ? this.markData(I(this.#t).data) : []);
		#l = /* @__PURE__ */ N(() => {
			if (!this.dataMode) return [];
			let e = I(this.#t).key ?? Gw;
			return I(this.#c).map((t, n) => {
				let r = e(t, n), i = this.resolveTextPosition(t), a = this.#u?.get(r), o = I(this.#i) ? this.#a(t) : 0;
				return {
					d: t,
					key: r,
					x: (a?.x ?? i.x) + (I(this.#i)?.x ?? 0) * o,
					y: (a?.y ?? i.y) + (I(this.#i)?.y ?? 0) * o
				};
			});
		});
		get resolvedItems() {
			return I(this.#l);
		}
		set resolvedItems(e) {
			F(this.#l, e);
		}
		resolveTextPosition(e) {
			let t = I(this.#t);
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
			let t = I(this.#t).value;
			if (typeof t == "function") {
				let n = t(e);
				return n == null ? "" : String(n);
			}
			if (typeof t == "string") {
				let n = fu(e, t);
				return n == null ? "" : String(n);
			}
			return t == null ? "" : String(t);
		}
		#u = null;
		#d;
		#f;
		#p;
		#m(e, t) {
			let n = I(this.#i), r = I(this.#t).z;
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
		#h = /* @__PURE__ */ N(() => I(this.#t).path ? Vw(this.pathRef) : I(this.#t).width);
		get resolvedWidth() {
			return I(this.#h);
		}
		set resolvedWidth(e) {
			F(this.#h, e);
		}
		#g = /* @__PURE__ */ N(() => ({
			maxChars: void 0,
			position: "end",
			maxWidth: this.resolvedWidth
		}));
		#_ = /* @__PURE__ */ N(() => {
			let e = I(this.#t).truncate;
			return typeof e == "boolean" ? e ? I(this.#g) : !1 : {
				...I(this.#g),
				...e ?? {}
			};
		});
		get truncateConfig() {
			return I(this.#_);
		}
		set truncateConfig(e) {
			F(this.#_, e);
		}
		#v = /* @__PURE__ */ N(() => {
			let e = I(this.#t).value, t = I(this.#t).motion, n = I(this.#t).format;
			if (typeof e == "function" || e == null) return "";
			if (typeof e == "number" && t) {
				let e = this.#p.current;
				return n ? tm(e, n) : String(e);
			}
			return (n ? tm(e, n) : e.toString()).replace(/\\n/g, "\n");
		});
		get rawText() {
			return I(this.#v);
		}
		set rawText(e) {
			F(this.#v, e);
		}
		#y = /* @__PURE__ */ N(() => {
			let e = this.truncateConfig;
			return !e || e === !0 ? this.rawText : yy(this.rawText, e);
		});
		get textValue() {
			return I(this.#y);
		}
		set textValue(e) {
			F(this.#y, e);
		}
		#b = /* @__PURE__ */ N(() => xy("\xA0", void 0) || 0);
		#x = /* @__PURE__ */ N(() => {
			let e = I(this.#t), t = e.width, n = e.scaleToFit ?? !1;
			return this.textValue.split("\n").flatMap((e) => {
				let r = e.split(/(?:(?! +)\s+)/);
				return t == null ? [{ words: r }] : r.reduce((e, r) => {
					let i = e[e.length - 1], a = xy(r, void 0) || 0;
					if (i && (t == null || n || (i.width || 0) + a + I(this.#b) < t)) i.words.push(r), i.width = i.width || 0, i.width += a + I(this.#b);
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
			return I(this.#x);
		}
		set wordsByLines(e) {
			F(this.#x, e);
		}
		#S = /* @__PURE__ */ N(() => this.wordsByLines.length);
		get lineCount() {
			return I(this.#S);
		}
		set lineCount(e) {
			F(this.#S, e);
		}
		#C = /* @__PURE__ */ N(() => {
			let e = I(this.#t), t = e.verticalAnchor ?? "end", n = e.lineHeight ?? "1em", r = Uw(e.capHeight, e.fontSize);
			return t === "start" ? Hw(r) : t === "middle" ? (this.lineCount - 1) / 2 * -Hw(n) + Hw(r) / 2 : (this.lineCount - 1) * -Hw(n);
		});
		get startDy() {
			return I(this.#C);
		}
		set startDy(e) {
			F(this.#C, e);
		}
		#w = /* @__PURE__ */ N(() => {
			let e = I(this.#t), t = e.verticalAnchor ?? "end", n = Uw(e.capHeight, e.fontSize);
			return t === "start" ? Hw(n) : t === "middle" ? Hw(n) / 2 : 0;
		});
		get dataModeStartDy() {
			return I(this.#w);
		}
		set dataModeStartDy(e) {
			F(this.#w, e);
		}
		#T = /* @__PURE__ */ N(() => {
			let e = I(this.#t), { x: t, y: n } = this.#m(e.x, e.y), r = e.width;
			if ((e.scaleToFit ?? !1) && this.lineCount > 0 && typeof t == "number" && typeof n == "number" && typeof r == "number") {
				let e = r / (this.wordsByLines[0].width || 1), i = e;
				return `matrix(${e}, 0, 0, ${i}, ${t - e * t}, ${n - i * n})`;
			}
			return "";
		});
		get scaleTransform() {
			return I(this.#T);
		}
		set scaleTransform(e) {
			F(this.#T, e);
		}
		#E = /* @__PURE__ */ N(() => {
			let e = I(this.#t), { x: t, y: n } = this.#m(e.x, e.y);
			return e.rotate ? `rotate(${e.rotate}, ${t}, ${n})` : "";
		});
		get rotateTransform() {
			return I(this.#E);
		}
		set rotateTransform(e) {
			F(this.#E, e);
		}
		#D = /* @__PURE__ */ N(() => I(this.#t).transform ?? `${this.scaleTransform} ${this.rotateTransform}`);
		get transform() {
			return I(this.#D);
		}
		set transform(e) {
			F(this.#D, e);
		}
		#O = /* @__PURE__ */ N(() => typeof I(this.#t).fill == "string" ? I(this.#t).fill : void 0);
		get staticFill() {
			return I(this.#O);
		}
		set staticFill(e) {
			F(this.#O, e);
		}
		#k = /* @__PURE__ */ N(() => typeof I(this.#t).fillOpacity == "number" ? I(this.#t).fillOpacity : void 0);
		get staticFillOpacity() {
			return I(this.#k);
		}
		set staticFillOpacity(e) {
			F(this.#k, e);
		}
		#A = /* @__PURE__ */ N(() => typeof I(this.#t).stroke == "string" ? I(this.#t).stroke : void 0);
		get staticStroke() {
			return I(this.#A);
		}
		set staticStroke(e) {
			F(this.#A, e);
		}
		#j = /* @__PURE__ */ N(() => typeof I(this.#t).strokeWidth == "number" ? I(this.#t).strokeWidth : void 0);
		get staticStrokeWidth() {
			return I(this.#j);
		}
		set staticStrokeWidth(e) {
			F(this.#j, e);
		}
		#M = /* @__PURE__ */ N(() => typeof I(this.#t).opacity == "number" ? I(this.#t).opacity : void 0);
		get staticOpacity() {
			return I(this.#M);
		}
		set staticOpacity(e) {
			F(this.#M, e);
		}
		#N = /* @__PURE__ */ N(() => typeof I(this.#t).class == "string" ? I(this.#t).class : void 0);
		get staticClassName() {
			return I(this.#N);
		}
		set staticClassName(e) {
			F(this.#N, e);
		}
		constructor(e) {
			this.#e = e;
			let t = e(), n = t.initialX ?? (typeof t.x == "function" ? 0 : t.x ?? 0), r = t.initialY ?? (typeof t.y == "function" ? 0 : t.y ?? 0);
			if (this.#d = R_(n, () => {
				let e = I(this.#t).x;
				return typeof e == "number" || typeof e == "string" ? e : 0;
			}, t.motion), this.#f = R_(r, () => {
				let e = I(this.#t).y;
				return typeof e == "number" || typeof e == "string" ? e : 0;
			}, t.motion), this.#p = R_(typeof t.value == "number" ? t.value : 0, () => typeof I(this.#t).value == "number" ? I(this.#t).value : 0, typeof t.value == "number" && t.motion && typeof t.motion == "object" && "type" in t.motion ? t.motion : void 0), this.#u = V_(t.motion), this.#u) {
				let e = this.#u;
				cr(() => {
					if (!this.dataMode) return;
					let t = I(this.#t).key ?? Gw, n = /* @__PURE__ */ new Set();
					for (let r = 0; r < I(this.#c).length; r++) {
						let i = I(this.#c)[r], a = t(i, r);
						n.add(a);
						let o = this.resolveTextPosition(i);
						Ei(() => e.update(a, o));
					}
					Ei(() => e.cleanup(n));
				});
			}
		}
	};
}));
// node_modules/layerchart/dist/components/Text/Text.svg.svelte
function Jw(e, t) {
	let n = Oo();
	A(t, !0);
	let r = Y(t, "svgRef", 15), i = Y(t, "ref", 15), a = Y(t, "pathId", 19, () => dv("text-path", n)), o = /* @__PURE__ */ q(t, Yw), s = new Kw(() => ({
		rotate: t.rotate,
		dx: t.dx,
		dy: t.dy,
		fontSize: t.fontSize,
		viewport: t.viewport,
		z: t.z,
		...o
	})), c = /* @__PURE__ */ P(void 0), l = /* @__PURE__ */ P(void 0);
	ur(() => {
		i(I(c));
	}), ur(() => {
		r(I(l));
	}), s.chartCtx.registerComponent({
		name: "Text",
		kind: "mark",
		markInfo: () => Ww(o, s.dataMode)
	});
	var u = V(), d = L(u), f = (e) => {
		var n = V();
		Ps(L(n), 17, () => s.resolvedItems, (e) => e.key, (e, n) => {
			let r = /* @__PURE__ */ N(() => s.resolveTextValue(I(n).d)), i = /* @__PURE__ */ N(() => q1(t.fill, I(n).d, s.chartCtx.cScale)), a = /* @__PURE__ */ N(() => q1(t.stroke, I(n).d, s.chartCtx.cScale)), c = /* @__PURE__ */ N(() => Y1(t.fillOpacity, I(n).d)), l = /* @__PURE__ */ N(() => Y1(t.strokeWidth, I(n).d)), u = /* @__PURE__ */ N(() => Y1(t.opacity, I(n).d)), d = /* @__PURE__ */ N(() => Y1(t.class, I(n).d)), f = /* @__PURE__ */ N(() => t.rotate ? `rotate(${t.rotate}, ${I(n).x}, ${I(n).y})` : "");
			var p = Xw();
			kc(p, () => ({
				x: t.dx ?? 0,
				y: t.dy ?? 0,
				...t.svgProps,
				class: ["lc-text-svg", t.svgProps?.class]
			}));
			var m = ta(p);
			kc(m, (e) => ({
				...o,
				x: I(n).x,
				y: I(n).y,
				transform: e,
				"text-anchor": t.textAnchor ?? "start",
				"dominant-baseline": t.dominantBaseline ?? "auto",
				"font-size": t.fontSize,
				fill: I(i),
				"fill-opacity": I(c),
				stroke: I(a),
				"stroke-width": I(l),
				opacity: I(u),
				class: ["lc-text", I(d)]
			}), [() => [s.viewportTransform(I(n).x, I(n).y), t.transform ?? I(f)].filter(Boolean).join(" ") || void 0]);
			var h = ta(m), g = na(h, !0);
			_e(m), _e(p), gr(() => {
				Dc(h, "x", I(n).x), Dc(h, "dy", s.dataModeStartDy), Io(g, I(r));
			}), H(e, p);
		}), H(e, n);
	}, p = (e) => {
		var n = nT();
		kc(n, () => ({
			x: t.dx ?? 0,
			y: t.dy ?? 0,
			...t.svgProps,
			class: ["lc-text-svg", t.svgProps?.class]
		}));
		var r = ta(n), i = (e) => {
			var n = Qw(), r = L(n);
			hs(ta(r), () => t.path, (e) => {
				var n = Zw();
				tl(n, (e) => s.pathRef = e, () => s?.pathRef), gr(() => {
					Dc(n, "id", a()), Dc(n, "d", t.path);
				}), H(e, n);
			}), _e(r);
			var i = R(r);
			kc(i, () => ({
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
			var l = ta(i), u = na(l, !0);
			_e(i), tl(i, (e) => F(c, e), () => I(c)), gr((e) => {
				gc(l, `text-anchor: ${t.textAnchor ?? "start" ?? ""};`), Dc(l, "dominant-baseline", t.dominantBaseline ?? "auto"), Dc(l, "href", `#${a() ?? ""}`), Dc(l, "startOffset", t.startOffset ?? "0%"), Io(u, e);
			}, [() => s.wordsByLines.map((e) => e.words.join(" ")).join()]), H(e, n);
		}, u = (e) => {
			var n = tT();
			kc(n, (e) => ({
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
			var r = ta(n), i = (e) => {
				var n = V();
				Ps(L(n), 17, () => t.segments, Os, (e, t, n) => {
					var r = $w(), i = na(r, !0);
					gr(() => {
						Dc(r, "dy", n === 0 ? s.startDy : 0), pc(r, 0, bs(["lc-text-tspan", I(t).class])), Io(i, I(t).value);
					}), H(e, r);
				}), H(e, n);
			}, a = (e) => {
				var n = V();
				Ps(L(n), 17, () => s.wordsByLines, Os, (e, n, r) => {
					var i = eT(), a = na(i, !0);
					gr((e, t) => {
						Dc(i, "x", s.motionX), Dc(i, "dy", e), Io(a, t);
					}, [() => r === 0 ? s.startDy : Hw(t.lineHeight ?? "1em"), () => I(n).words.join(" ")]), H(e, i);
				}), H(e, n);
			};
			W(r, (e) => {
				t.segments ? e(i) : e(a, -1);
			}), _e(n), tl(n, (e) => F(c, e), () => I(c)), H(e, n);
		};
		W(r, (e) => {
			t.path ? e(i) : e(u, -1);
		}), _e(n), tl(n, (e) => F(l, e), () => I(l)), H(e, n);
	};
	W(d, (e) => {
		s.dataMode ? e(f) : e(p, -1);
	}), H(e, u), j();
}
var Yw, Xw, Zw, Qw, $w, eT, tT, nT, rT = t((() => {
	z(), B(), X(), X1(), qw(), Yw = /* @__PURE__ */ new Set([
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
	]), Xw = /* @__PURE__ */ Eo("<svg><text><tspan class=\"lc-text-tspan\"> </tspan></text></svg>"), Zw = /* @__PURE__ */ Eo("<path></path>"), Qw = /* @__PURE__ */ Eo("<defs><!></defs><text><textPath class=\"lc-text-path\"> </textPath></text>", 1), $w = /* @__PURE__ */ Eo("<tspan> </tspan>"), eT = /* @__PURE__ */ Eo("<tspan class=\"lc-text-tspan\"> </tspan>"), tT = /* @__PURE__ */ Eo("<text><!></text>"), nT = /* @__PURE__ */ Eo("<svg><!></svg>");
}));
X(), uu(), n1(), g1(), D1(), c0();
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
	#t = /* @__PURE__ */ N(() => this.markData(this.#e().data));
	get data() {
		return I(this.#t);
	}
	set data(e) {
		F(this.#t, e);
	}
	#n = /* @__PURE__ */ N(() => {
		let e = this.#e().x;
		return typeof e == "number" || e instanceof Date || e === !0 || e === "$left" || e === "$right" || i1(this.ctx.xScale) && this.ctx.xDomain.includes(e);
	});
	get singleX() {
		return I(this.#n);
	}
	set singleX(e) {
		F(this.#n, e);
	}
	#r = /* @__PURE__ */ N(() => {
		let e = this.#e().y;
		return typeof e == "number" || e instanceof Date || e === !0 || e === "$bottom" || e === "$top" || i1(this.ctx.yScale) && this.ctx.yDomain.includes(e);
	});
	get singleY() {
		return I(this.#r);
	}
	set singleY(e) {
		F(this.#r, e);
	}
	#i = /* @__PURE__ */ N(() => Ml(this.ctx.xRange));
	get xRangeMinMax() {
		return I(this.#i);
	}
	set xRangeMinMax(e) {
		F(this.#i, e);
	}
	#a = /* @__PURE__ */ N(() => Ml(this.ctx.yRange));
	get yRangeMinMax() {
		return I(this.#a);
	}
	set yRangeMinMax(e) {
		F(this.#a, e);
	}
	#o = /* @__PURE__ */ N(() => {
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
			let e = t === !1 ? this.ctx.x : Y_(t), s = n === !1 ? this.ctx.y : Y_(n), c = i1(this.ctx.xScale) ? this.ctx.xScale.bandwidth() / 2 : 0, l = i1(this.ctx.yScale) ? this.ctx.yScale.bandwidth() / 2 : 0;
			for (let t of this.data) {
				let n = e(t), u = s(t), d = Array.isArray(n) ? n[0] : c1(this.ctx.xScale) ? 0 : n, f = Array.isArray(n) ? n[1] : n, p = Array.isArray(u) ? u[0] : c1(this.ctx.yScale) ? 0 : u, m = Array.isArray(u) ? u[1] : u;
				o.push({
					x1: this.ctx.xScale(d) + c + r,
					y1: this.ctx.yScale(p) + l + i,
					x2: this.ctx.xScale(f) + c + r,
					y2: this.ctx.yScale(m) + l + i,
					axis: Array.isArray(u) || i1(this.ctx.xScale) ? "x" : "y",
					stroke: a ?? this.ctx.config.c ? this.ctx.cGet(t) : null
				});
			}
		}
		return o.filter((e) => e.x1 >= this.xRangeMinMax[0] && e.x2 <= this.xRangeMinMax[1] && e.y1 >= this.yRangeMinMax[0] && e.y2 <= this.yRangeMinMax[1]);
	});
	get lines() {
		return I(this.#o);
	}
	set lines(e) {
		F(this.#o, e);
	}
};
z(), B(), X(), O5(), ys();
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
	A(t, !0);
	let n = Y(t, "x", 3, !1), r = Y(t, "xOffset", 3, 0), i = Y(t, "y", 3, !1), a = Y(t, "yOffset", 3, 0), o = /* @__PURE__ */ q(t, aT), s = new iT(() => ({
		data: t.data,
		x: n(),
		xOffset: r(),
		y: i(),
		yOffset: a(),
		stroke: t.stroke
	}));
	var c = V();
	K(L(c), () => t.Group, (e, n) => {
		n(e, {
			class: "lc-rule-g",
			get seriesKey() {
				return t.seriesKey;
			},
			children: (e, n) => {
				var r = V();
				Ps(L(r), 17, () => s.lines, Os, (e, n) => {
					let r = /* @__PURE__ */ N(() => I(n).stroke ?? t.stroke);
					var i = V(), a = L(i), c = (e) => {
						var i = V(), a = L(i), s = (e) => {
							let i = /* @__PURE__ */ N(() => {
								let [e, t] = Ex(I(n).x1, I(n).y1);
								return {
									x1: e,
									y1: t
								};
							}), a = /* @__PURE__ */ N(() => {
								let [e, t] = Ex(I(n).x2, I(n).y2);
								return {
									x2: e,
									y2: t
								};
							});
							var s = V(), c = L(s);
							{
								let e = /* @__PURE__ */ N(() => G("lc-rule-x-radial-line", t.class));
								K(c, () => t.Line, (t, n) => {
									n(t, J(() => o, {
										get x1() {
											return I(i).x1;
										},
										get y1() {
											return I(i).y1;
										},
										get x2() {
											return I(a).x2;
										},
										get y2() {
											return I(a).y2;
										},
										get stroke() {
											return I(r);
										},
										get class() {
											return I(e);
										}
									}));
								});
							}
							H(e, s);
						}, c = (e) => {
							var i = V(), a = L(i);
							{
								let e = /* @__PURE__ */ N(() => G("lc-rule-y-radial-circle", t.class));
								K(a, () => t.Circle, (t, i) => {
									i(t, {
										get r() {
											return I(n).y1;
										},
										get stroke() {
											return I(r);
										},
										get class() {
											return I(e);
										}
									});
								});
							}
							H(e, i);
						};
						W(a, (e) => {
							I(n).axis === "x" ? e(s) : I(n).axis === "y" && e(c, 1);
						}), H(e, i);
					}, l = (e) => {
						var i = V(), a = L(i);
						{
							let e = /* @__PURE__ */ N(() => G(I(n).axis === "x" ? "lc-rule-x-line" : "lc-rule-y-line", t.class));
							K(a, () => t.Line, (t, i) => {
								i(t, J(() => o, {
									get x1() {
										return I(n).x1;
									},
									get y1() {
										return I(n).y1;
									},
									get x2() {
										return I(n).x2;
									},
									get y2() {
										return I(n).y2;
									},
									get stroke() {
										return I(r);
									},
									get class() {
										return I(e);
									}
								}));
							});
						}
						H(e, i);
					};
					W(a, (e) => {
						s.ctx.radial ? e(c) : e(l, -1);
					}), H(e, i);
				}), H(e, r);
			},
			$$slots: { default: !0 }
		});
	}), H(e, c), j();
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
	X(), $o(), X1(), y0(), J_(), D1(), c0(), N1(), m0(), k0(), lT = (e, t) => t, uT = class {
		#e = () => ({});
		chartCtx = x1();
		markData = i0();
		geo = O1();
		#t = l0();
		#n = /* @__PURE__ */ N(() => E0(this.chartCtx, this.#t, this.#e().z, this.dataMode));
		#r = /* @__PURE__ */ N(() => this.#e().viewport ? w0(this.#t()) : null);
		get viewportMatrix() {
			return I(this.#r);
		}
		set viewportMatrix(e) {
			F(this.#r, e);
		}
		viewportTransform(e, t) {
			let n = this.viewportMatrix;
			return n ? `translate(${e},${t}) ${C0(n)} translate(${-e},${-t})` : "";
		}
		#i = /* @__PURE__ */ N(() => g0(this.#e().dashArray));
		get dashArrayResolved() {
			return I(this.#i);
		}
		set dashArrayResolved(e) {
			F(this.#i, e);
		}
		#a = /* @__PURE__ */ N(() => this.dashArrayResolved ? this.dashArrayResolved.join(" ") : void 0);
		get dashArrayAttr() {
			return I(this.#a);
		}
		set dashArrayAttr(e) {
			F(this.#a, e);
		}
		#o = /* @__PURE__ */ N(() => this.#e().data != null || B1(this.#e().cx, this.#e().cy, this.#e().r));
		get dataMode() {
			return I(this.#o);
		}
		set dataMode(e) {
			F(this.#o, e);
		}
		#s = /* @__PURE__ */ N(() => this.dataMode ? this.markData(this.#e().data) : []);
		#c = null;
		#l = /* @__PURE__ */ N(() => {
			if (!this.dataMode) return [];
			let e = this.#e(), t = e.key ?? lT, n = I(this.#s).map((n, r) => {
				let i = t(n, r), a = sT(n, e, this.chartCtx, this.geo), o = this.#c?.get(i);
				return {
					d: n,
					key: i,
					cx: o?.cx ?? a.cx,
					cy: o?.cy ?? a.cy,
					r: o?.r ?? a.r
				};
			}), r = this.#t(), i = I(this.#n);
			return !r || !i ? n : D0(n, ["cx", "cy"], r, i, (t) => this.chartCtx.heightOf(t.d, e.z)[1]);
		});
		get resolvedItems() {
			return I(this.#l);
		}
		set resolvedItems(e) {
			F(this.#l, e);
		}
		#u;
		#d;
		#f;
		#p = /* @__PURE__ */ N(() => typeof this.#e().fill == "string" ? this.#e().fill : void 0);
		get staticFill() {
			return I(this.#p);
		}
		set staticFill(e) {
			F(this.#p, e);
		}
		#m = /* @__PURE__ */ N(() => typeof this.#e().fillOpacity == "number" ? this.#e().fillOpacity : void 0);
		get staticFillOpacity() {
			return I(this.#m);
		}
		set staticFillOpacity(e) {
			F(this.#m, e);
		}
		#h = /* @__PURE__ */ N(() => typeof this.#e().stroke == "string" ? this.#e().stroke : void 0);
		get staticStroke() {
			return I(this.#h);
		}
		set staticStroke(e) {
			F(this.#h, e);
		}
		#g = /* @__PURE__ */ N(() => typeof this.#e().strokeWidth == "number" ? this.#e().strokeWidth : void 0);
		get staticStrokeWidth() {
			return I(this.#g);
		}
		set staticStrokeWidth(e) {
			F(this.#g, e);
		}
		#_ = /* @__PURE__ */ N(() => typeof this.#e().opacity == "number" ? this.#e().opacity : void 0);
		get staticOpacity() {
			return I(this.#_);
		}
		set staticOpacity(e) {
			F(this.#_, e);
		}
		#v = /* @__PURE__ */ N(() => typeof this.#e().class == "string" ? this.#e().class : void 0);
		get staticClassName() {
			return I(this.#v);
		}
		set staticClassName(e) {
			F(this.#v, e);
		}
		constructor(e) {
			this.#e = e;
			let t = e(), n = t.initialCx ?? (typeof t.cx == "number" ? t.cx : 0), r = t.initialCy ?? (typeof t.cy == "number" ? t.cy : 0), i = t.initialR ?? (typeof t.r == "number" ? t.r : 1);
			if (this.#u = R_(n, () => typeof e().cx == "number" ? e().cx : 0, t.motion), this.#d = R_(r, () => typeof e().cy == "number" ? e().cy : 0, t.motion), this.#f = R_(i, () => typeof e().r == "number" ? e().r : 1, t.motion), this.#c = V_(t.motion), this.#c) {
				let t = this.#c;
				cr(() => {
					if (!this.dataMode) return;
					let n = e(), r = n.key ?? lT, i = /* @__PURE__ */ new Set();
					for (let e = 0; e < I(this.#s).length; e++) {
						let a = I(this.#s)[e], o = r(a, e);
						i.add(o);
						let s = sT(a, n, this.chartCtx, this.geo);
						Ei(() => t.update(o, s));
					}
					Ei(() => t.cleanup(i));
				});
			}
		}
		#y(e) {
			let t = this.#e().z;
			return I(this.#n) && typeof t == "number" ? I(this.#n)[e] * t : 0;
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
	A(t, !0);
	let n = Y(t, "ref", 15), r = /* @__PURE__ */ q(t, pT), i = new uT(() => r), a = /* @__PURE__ */ N(() => ke(r, ["z", "viewport"])), o = /* @__PURE__ */ P(void 0);
	ur(() => {
		n(I(o));
	}), i.chartCtx.registerComponent({
		name: "Circle",
		kind: "mark",
		markInfo: () => cT(I(a), i.dataMode)
	});
	var s = V(), c = L(s), l = (e) => {
		var t = V();
		Ps(L(t), 17, () => i.resolvedItems, (e) => e.key, (e, t) => {
			let n = /* @__PURE__ */ N(() => q1(I(a).fill, I(t).d, i.chartCtx.cScale)), r = /* @__PURE__ */ N(() => q1(I(a).stroke, I(t).d, i.chartCtx.cScale)), o = /* @__PURE__ */ N(() => Y1(I(a).fillOpacity, I(t).d)), s = /* @__PURE__ */ N(() => Y1(I(a).strokeWidth, I(t).d)), c = /* @__PURE__ */ N(() => Y1(I(a).opacity, I(t).d)), l = /* @__PURE__ */ N(() => Y1(I(a).class, I(t).d));
			var u = mT();
			kc(u, (e, l) => ({
				...I(a),
				cx: I(t).cx,
				cy: I(t).cy,
				r: I(t).r,
				transform: e,
				fill: I(n),
				"fill-opacity": I(o),
				stroke: I(r),
				"stroke-width": I(s),
				opacity: I(c),
				"stroke-dasharray": i.dashArrayAttr,
				class: l
			}), [() => i.viewportTransform(I(t).cx, I(t).cy) || void 0, () => G("lc-circle", I(l))]), H(e, u);
		}), H(e, t);
	}, u = (e) => {
		var t = mT();
		kc(t, (e, t) => ({
			...I(a),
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
		}), [() => i.viewportTransform(i.motionCx, i.motionCy) || void 0, () => G("lc-circle", i.staticClassName)]), tl(t, (e) => F(o, e), () => I(o)), H(e, t);
	};
	W(c, (e) => {
		i.dataMode ? e(l) : e(u, -1);
	}), H(e, s), j();
}
var pT, mT, hT = t((() => {
	z(), B(), X(), ys(), X1(), dT(), pT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref"
	]), mT = /* @__PURE__ */ Eo("<circle></circle>");
}));
z(), B(), X(), I0(), Rw(), hT();
var gT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function _T(e, t) {
	let n = /* @__PURE__ */ q(t, gT);
	oT(e, J({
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
z(), B(), X(), I0(), Rw(), rT();
var vT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function yT(e, t) {
	let n = /* @__PURE__ */ q(t, vT);
	Ow(e, J({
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
	A(t, !0);
	let n = /* @__PURE__ */ q(t, xT), r = new jw(() => n);
	function i(e, n, i, a, o, s, c) {
		return e ? _u({ styles: { strokeWidth: o ?? r.staticStrokeWidth } }, e) : {
			styles: {
				fill: n ?? t.fill,
				fillOpacity: a ?? r.staticFillOpacity,
				stroke: i ?? t.stroke,
				strokeWidth: o ?? r.staticStrokeWidth,
				opacity: s ?? r.staticOpacity
			},
			classes: G("lc-line", c ?? r.staticClassName),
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
	}), j();
}
var xT, ST = t((() => {
	z(), B(), X(), ys(), hm(), q7(), X1(), Y7(), Mw(), xT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Text/Text.canvas.svelte
function CT(e, t) {
	A(t, !0);
	let n = /* @__PURE__ */ q(t, wT), r = new Kw(() => n);
	function i(e, n, i, a, o, s, c) {
		return e ? _u({ styles: { strokeWidth: o ?? r.staticStrokeWidth } }, e) : {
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
			classes: G("lc-text", c ?? r.staticClassName),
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
	}), j();
}
var wT, TT = t((() => {
	z(), B(), X(), ys(), hm(), q7(), X1(), Y7(), qw(), wT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Circle/Circle.canvas.svelte
function ET(e, t) {
	A(t, !0);
	let n = /* @__PURE__ */ q(t, DT), r = new uT(() => n);
	function i(e, n, i, a, o, s, c) {
		return e ? _u({ styles: { strokeWidth: o ?? r.staticStrokeWidth } }, e) : {
			styles: {
				fill: n ?? t.fill,
				fillOpacity: a ?? r.staticFillOpacity,
				stroke: i ?? t.stroke,
				strokeWidth: o ?? r.staticStrokeWidth,
				opacity: s ?? r.staticOpacity
			},
			classes: G("lc-circle", c ?? r.staticClassName),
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
	}), j();
}
var DT, OT = t((() => {
	z(), B(), X(), ys(), hm(), q7(), X1(), Y7(), dT(), DT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
z(), B(), X(), z0(), ST(), OT();
var kT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function AT(e, t) {
	let n = /* @__PURE__ */ q(t, kT);
	oT(e, J({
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
z(), B(), X(), z0(), ST(), TT();
var jT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function MT(e, t) {
	let n = /* @__PURE__ */ q(t, jT);
	Ow(e, J({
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
	A(t, !0);
	let n = /* @__PURE__ */ q(t, PT), r = new jw(() => n);
	r.chartCtx.registerComponent({
		name: "Line",
		kind: "mark",
		markInfo: () => kw(n, r.dataMode)
	});
	var i = V(), a = L(i), o = (e) => {
		var n = V();
		Ps(L(n), 17, () => r.resolvedItems, (e) => e.key, (e, n) => {
			let i = /* @__PURE__ */ N(() => q1(t.stroke, I(n).d, r.chartCtx.cScale)), a = /* @__PURE__ */ N(() => Y1(t.strokeWidth, I(n).d)), o = /* @__PURE__ */ N(() => Y1(t.opacity, I(n).d)), s = /* @__PURE__ */ N(() => Y1(t.class, I(n).d)), c = /* @__PURE__ */ N(() => Gv({
				x: I(n).x1,
				y: I(n).y1
			}, {
				x: I(n).x2,
				y: I(n).y2
			}));
			var l = FT();
			let u;
			gr((e, s) => {
				pc(l, 1, e), u = gc(l, t.style, u, {
					position: "absolute",
					left: `${I(n).x1 ?? ""}px`,
					top: `${I(n).y1 ?? ""}px`,
					width: `${I(c).length ?? ""}px`,
					height: `${I(a) ?? 1 ?? ""}px`,
					transform: `translateY(-50%) rotate(${I(c).angle ?? ""}deg)`,
					"transform-origin": "0 50%",
					opacity: I(o),
					background: s,
					"background-color": r.dashArrayResolved ? void 0 : I(i)
				});
			}, [() => bs(G("lc-line", I(s))), () => r.dashArrayResolved ? _0(r.dashArrayResolved, I(i) ?? "var(--stroke-color)") : void 0]), H(e, l);
		}), H(e, n);
	}, s = (e) => {
		let n = /* @__PURE__ */ N(() => Gv({
			x: r.motionX1,
			y: r.motionY1
		}, {
			x: r.motionX2,
			y: r.motionY2
		}));
		var i = FT();
		let a;
		gr((e, o) => {
			pc(i, 1, e), a = gc(i, t.style, a, {
				position: "absolute",
				left: `${r.motionX1 ?? ""}px`,
				top: `${r.motionY1 ?? ""}px`,
				width: `${I(n).length ?? ""}px`,
				height: r.staticHeight,
				transform: `translateY(-50%) rotate(${I(n).angle ?? ""}deg)`,
				"transform-origin": "0 50%",
				opacity: r.staticOpacity,
				background: o,
				"background-color": r.dashArrayResolved ? void 0 : r.staticStroke
			});
		}, [() => bs(G("lc-line", r.staticClassName)), () => r.dashArrayResolved ? _0(r.dashArrayResolved, r.staticStroke ?? "var(--stroke-color)") : void 0]), H(e, i);
	};
	W(a, (e) => {
		r.dataMode ? e(o) : e(s, -1);
	}), H(e, i), j();
}
var PT, FT, IT = t((() => {
	z(), B(), X(), ys(), X1(), y0(), Mw(), PT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]), FT = /* @__PURE__ */ wo("<div></div>");
}));
// node_modules/layerchart/dist/components/Text/Text.html.svelte
function LT(e, t) {
	A(t, !0);
	let n = /* @__PURE__ */ q(t, RT), r = new Kw(() => n), i = /* @__PURE__ */ N(() => r.viewportMatrix ? C0(r.viewportMatrix) : "");
	r.chartCtx.registerComponent({
		name: "Text",
		kind: "mark",
		markInfo: () => Ww(n, r.dataMode)
	});
	var a = V(), o = L(a), s = (e) => {
		var n = V();
		Ps(L(n), 17, () => r.resolvedItems, (e) => e.key, (e, n) => {
			let a = /* @__PURE__ */ N(() => r.resolveTextValue(I(n).d)), o = /* @__PURE__ */ N(() => q1(t.fill, I(n).d, r.chartCtx.cScale)), s = /* @__PURE__ */ N(() => Y1(t.fillOpacity, I(n).d)), c = /* @__PURE__ */ N(() => Y1(t.opacity, I(n).d)), l = /* @__PURE__ */ N(() => Y1(t.class, I(n).d)), u = /* @__PURE__ */ N(() => t.textAnchor ?? "start"), d = /* @__PURE__ */ N(() => t.verticalAnchor ?? "end"), f = /* @__PURE__ */ N(() => I(u) === "middle" ? "-50%" : I(u) === "end" ? "-100%" : "0%"), p = /* @__PURE__ */ N(() => I(d) === "middle" ? "-50%" : I(d) === "end" ? "-100%" : "0%");
			var m = zT();
			let h;
			var g = na(m, !0);
			gr((e, n) => {
				pc(m, 1, bs(["lc-text", I(l)])), h = gc(m, "", h, {
					position: "absolute",
					left: e,
					top: n,
					transform: `translate(${I(f) ?? ""}, ${I(p) ?? ""}) ${I(i) ?? ""} rotate(${t.rotate ?? 0 ?? ""}deg)`,
					"transform-origin": `${I(d) === "middle" ? "center" : I(d) === "end" ? "bottom" : "top"}
      ${I(u) === "middle" ? "center" : I(u) === "end" ? "right" : "left"}`,
					"white-space": "pre-wrap",
					"line-height": t.lineHeight ?? "1em",
					"font-size": typeof t.fontSize == "number" ? `${t.fontSize}px` : t.fontSize,
					color: I(o),
					opacity: I(c) ?? I(s)
				}), Io(g, I(a));
			}, [() => `${Hw(t.dx ?? 0) + I(n).x}px`, () => `${Hw(t.dy ?? 0) + I(n).y}px`]), H(e, m);
		}), H(e, n);
	}, c = (e) => {
		let n = /* @__PURE__ */ N(() => t.textAnchor ?? "start"), a = /* @__PURE__ */ N(() => t.verticalAnchor ?? "end"), o = /* @__PURE__ */ N(() => I(n) === "middle" ? "-50%" : I(n) === "end" ? "-100%" : "0%"), s = /* @__PURE__ */ N(() => I(a) === "middle" ? "-50%" : I(a) === "end" ? "-100%" : "0%");
		var c = VT();
		let l;
		var u = ta(c), d = (e) => {
			var n = V();
			Ps(L(n), 17, () => t.segments, Os, (e, t) => {
				var n = BT(), r = na(n, !0);
				gr(() => {
					pc(n, 1, bs(I(t).class)), Io(r, I(t).value);
				}), H(e, n);
			}), H(e, n);
		}, f = (e) => {
			var t = Do();
			gr(() => Io(t, r.textValue)), H(e, t);
		};
		W(u, (e) => {
			t.segments ? e(d) : e(f, -1);
		}), _e(c), gr(() => {
			pc(c, 1, bs(["lc-text", r.staticClassName])), l = gc(c, "", l, {
				position: "absolute",
				left: `${(typeof t.dx == "number" ? t.dx : 0) + (typeof r.motionX == "number" ? r.motionX : 0)}px`,
				top: `${(typeof t.dy == "number" ? t.dy : 0) + (typeof r.motionY == "number" ? r.motionY : 0)}px`,
				transform: `translate(${I(o) ?? ""}, ${I(s) ?? ""}) ${I(i) ?? ""} rotate(${t.rotate ?? 0 ?? ""}deg)`,
				"transform-origin": `${I(a) === "middle" ? "center" : I(a) === "end" ? "bottom" : "top"}
    ${I(n) === "middle" ? "center" : I(n) === "end" ? "right" : "left"}`,
				"white-space": "pre-wrap",
				"line-height": t.lineHeight ?? "1em",
				"font-size": typeof t.fontSize == "number" ? `${t.fontSize}px` : t.fontSize,
				color: r.staticFill,
				opacity: r.staticOpacity ?? r.staticFillOpacity
			});
		}), H(e, c);
	};
	W(o, (e) => {
		r.dataMode ? e(s) : e(c, -1);
	}), H(e, a), j();
}
var RT, zT, BT, VT, HT = t((() => {
	z(), B(), X(), X1(), k0(), qw(), RT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]), zT = /* @__PURE__ */ wo("<div> </div>"), BT = /* @__PURE__ */ wo("<span> </span>"), VT = /* @__PURE__ */ wo("<div><!></div>");
}));
// node_modules/layerchart/dist/components/Circle/Circle.html.svelte
function UT(e, t) {
	A(t, !0);
	let n = /* @__PURE__ */ q(t, WT), r = new uT(() => n), i = /* @__PURE__ */ N(() => ke(n, ["z", "viewport"])), a = /* @__PURE__ */ N(() => r.viewportMatrix ? C0(r.viewportMatrix) : ""), o = /* @__PURE__ */ N(() => typeof I(i).strokeWidth == "number" ? `${I(i).strokeWidth}px` : typeof I(i).stroke == "string" ? "1px" : void 0);
	r.chartCtx.registerComponent({
		name: "Circle",
		kind: "mark",
		markInfo: () => cT(I(i), r.dataMode)
	});
	var s = V(), c = L(s), l = (e) => {
		var t = V();
		Ps(L(t), 17, () => r.resolvedItems, (e) => e.key, (e, t) => {
			let n = /* @__PURE__ */ N(() => q1(I(i).fill, I(t).d, r.chartCtx.cScale)), o = /* @__PURE__ */ N(() => q1(I(i).stroke, I(t).d, r.chartCtx.cScale)), s = /* @__PURE__ */ N(() => Y1(I(i).strokeWidth, I(t).d)), c = /* @__PURE__ */ N(() => Y1(I(i).opacity, I(t).d)), l = /* @__PURE__ */ N(() => Y1(I(i).class, I(t).d)), u = /* @__PURE__ */ N(() => I(s) == null ? I(o) == null ? void 0 : "1px" : `${I(s)}px`);
			var d = GT();
			kc(d, (e) => ({
				...I(i),
				class: e,
				[Nc]: {
					position: "absolute",
					left: `${I(t).cx ?? ""}px`,
					top: `${I(t).cy ?? ""}px`,
					width: `${I(t).r * 2}px`,
					height: `${I(t).r * 2}px`,
					"border-radius": "50%",
					background: I(n),
					"background-origin": "border-box",
					opacity: I(c),
					"border-width": I(u),
					"border-color": I(o),
					"border-style": r.dashArrayResolved ? "dashed" : "solid",
					transform: `translate(-50%, -50%) ${I(a) ?? ""}`
				}
			}), [() => G("lc-circle", I(l))]), H(e, d);
		}), H(e, t);
	}, u = (e) => {
		var n = KT();
		kc(n, (e) => ({
			...I(i),
			class: e,
			[Nc]: {
				position: "absolute",
				left: `${r.motionCx ?? ""}px`,
				top: `${r.motionCy ?? ""}px`,
				width: `${r.motionR * 2}px`,
				height: `${r.motionR * 2}px`,
				"border-radius": "50%",
				background: r.staticFill,
				"background-origin": "border-box",
				opacity: r.staticOpacity,
				"border-width": I(o),
				"border-color": r.staticStroke,
				"border-style": r.dashArrayResolved ? "dashed" : "solid",
				transform: `translate(-50%, -50%) ${I(a) ?? ""}`
			}
		}), [() => G("lc-circle", r.staticClassName)]), U(ta(n), () => t.children ?? He), _e(n), H(e, n);
	};
	W(c, (e) => {
		r.dataMode ? e(l) : e(u, -1);
	}), H(e, s), j();
}
var WT, GT, KT, qT = t((() => {
	z(), B(), X(), ys(), k0(), X1(), dT(), WT = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"children"
	]), GT = /* @__PURE__ */ wo("<div></div>"), KT = /* @__PURE__ */ wo("<div><!></div>");
}));
z(), B(), X(), U0(), IT(), qT();
var JT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function YT(e, t) {
	let n = /* @__PURE__ */ q(t, JT);
	oT(e, J({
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
z(), B(), X(), U0(), IT(), HT();
var XT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function ZT(e, t) {
	let n = /* @__PURE__ */ q(t, XT);
	Ow(e, J({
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
z(), B(), X(), R1();
var QT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function $T(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, QT);
	var i = V(), a = L(i), o = (e) => {
		yT(e, J(() => r));
	}, s = (e) => {
		MT(e, J(() => r));
	}, c = (e) => {
		ZT(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
z(), B(), X(), K0(), D1(), c0(), n1();
var eE = /* @__PURE__ */ wo("<!> <!>", 1);
function tE(e, t) {
	A(t, !0);
	let n = x1(), r = n0(), i = /* @__PURE__ */ N(() => {
		let e = r?.();
		return e == null || e.column === 0 && e.row === 0;
	});
	r0(void 0);
	let a = /* @__PURE__ */ N(() => n.props.facet?.axis ?? !0), o = /* @__PURE__ */ N(() => e1(I(a)));
	var s = V(), c = L(s), l = (e) => {
		var t = eE(), r = L(t), i = (e) => {
			$T(e, J({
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
			}, () => I(o)));
		};
		W(r, (e) => {
			n.facet.xScale && n.facet.xDomain.length > 1 && e(i);
		});
		var a = R(r, 2), s = (e) => {
			{
				let t = /* @__PURE__ */ N(() => n.plot.width - n.facet.width);
				W0(e, {
					get x() {
						return I(t);
					},
					children: (e, t) => {
						$T(e, J({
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
						}, () => I(o)));
					},
					$$slots: { default: !0 }
				});
			}
		};
		W(a, (e) => {
			n.facet.yScale && n.facet.yDomain.length > 1 && e(s);
		}), H(e, t);
	};
	W(c, (e) => {
		n.facet.enabled && I(a) !== !1 && I(i) && e(l);
	}), H(e, s), j();
}
// node_modules/layerchart/dist/components/AnnotationLine/AnnotationLine.base.svelte
function nE(e, t) {
	A(t, !0);
	let n = Y(t, "labelPlacement", 3, "top-right"), r = Y(t, "labelXOffset", 3, 0), i = Y(t, "labelYOffset", 3, 0), a = x1(), o = /* @__PURE__ */ N(() => t.x != null || t.x1 != null && t.x2 != null && t.x1 === t.x2), s = /* @__PURE__ */ N(() => {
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
	}), c = /* @__PURE__ */ N(() => ({
		x1: I(s).x1 == null ? I(s).x == null ? a.xRange[0] : a.xScale(I(s).x) : a.xScale(I(s).x1),
		y1: I(s).y1 == null ? I(s).y != null && I(s).x == null ? a.yScale(I(s).y) : a.yRange[0] : a.yScale(I(s).y1),
		x2: I(s).x2 == null ? I(s).x == null ? a.xRange[1] : a.xScale(I(s).x) : a.xScale(I(s).x2),
		y2: I(s).y2 == null ? I(s).y == null ? a.yRange[1] : a.yScale(I(s).y) : a.yScale(I(s).y2)
	})), l = /* @__PURE__ */ N(() => !I(o) && I(c).x1 !== I(c).x2 && I(c).y1 !== I(c).y2), u = /* @__PURE__ */ N(() => {
		let e = Math.atan2(I(c).y2 - I(c).y1, I(c).x2 - I(c).x1) * (180 / Math.PI);
		return e > 90 ? e -= 180 : e < -90 && (e += 180), e;
	}), d = /* @__PURE__ */ N(() => {
		let e = n().includes("left"), t = n().includes("right"), a = n().includes("top"), s = n().includes("bottom");
		if (I(o)) return {
			x: I(c).x1 + (e ? -r() : r()),
			y: (a ? I(c).y2 : s ? I(c).y1 : (I(c).y1 - I(c).y2) / 2) + ([
				"top",
				"bottom-left",
				"bottom-right"
			].includes(n()) ? -i() : i()),
			dy: -2,
			textAnchor: e ? "end" : t ? "start" : "middle",
			verticalAnchor: n() === "top" ? "end" : n() === "bottom" || a ? "start" : s ? "end" : "middle"
		};
		let d = e ? I(c).x1 : t ? I(c).x2 : (I(c).x1 + I(c).x2) / 2, f = e ? I(c).y1 : t ? I(c).y2 : (I(c).y1 + I(c).y2) / 2, p = n() === "left" ? "end" : n() === "right" || e ? "start" : t ? "end" : "middle", m = a ? "end" : s ? "start" : "middle";
		if (I(l)) {
			let e = [
				"left",
				"top-right",
				"bottom-right"
			].includes(n()) ? -1 : 1, t = a ? 1 : -1, o = e * r(), s = t * i() + 2, c = I(u) * Math.PI / 180, l = Math.cos(c), h = Math.sin(c);
			return {
				x: d,
				y: f,
				rotate: I(u),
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
	}), f = /* @__PURE__ */ N(() => ({
		...I(c),
		...t.props?.line,
		class: G("lc-annotation-line", t.props?.line?.class)
	})), p = /* @__PURE__ */ N(() => ({
		...I(d),
		...t.props?.label,
		class: G("lc-annotation-line-label", t.props?.label?.class)
	}));
	var m = rE(), h = L(m), g = (e) => {
		var n = V();
		U(L(n), () => t.line, () => ({ props: I(f) })), H(e, n);
	}, _ = (e) => {
		var n = V();
		K(L(n), () => t.Line, (e, t) => {
			t(e, J(() => I(f)));
		}), H(e, n);
	};
	W(h, (e) => {
		t.line ? e(g) : e(_, -1);
	});
	var v = R(h, 2), y = (e) => {
		var n = V();
		U(L(n), () => t.label, () => ({ props: I(p) })), H(e, n);
	}, b = (e) => {
		var n = V();
		K(L(n), () => t.Text, (e, n) => {
			n(e, J({ get value() {
				return t.label;
			} }, () => I(p)));
		}), H(e, n);
	};
	W(v, (e) => {
		typeof t.label == "function" ? e(y) : t.label && e(b, 1);
	}), H(e, m), j();
}
var rE, iE = t((() => {
	z(), B(), X(), D1(), ys(), rE = /* @__PURE__ */ wo("<!> <!>", 1);
}));
// node_modules/layerchart/dist/components/AnnotationLine/AnnotationLine.svg.svelte
function aE(e, t) {
	let n = /* @__PURE__ */ q(t, oE);
	nE(e, J({
		get Line() {
			return Nw;
		},
		get Text() {
			return Jw;
		}
	}, () => n));
}
var oE, sE = t((() => {
	z(), B(), X(), iE(), Rw(), rT(), oE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationLine/AnnotationLine.canvas.svelte
function cE(e, t) {
	let n = /* @__PURE__ */ q(t, lE);
	nE(e, J({
		get Line() {
			return bT;
		},
		get Text() {
			return CT;
		}
	}, () => n));
}
var lE, uE = t((() => {
	z(), B(), X(), iE(), ST(), TT(), lE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationLine/AnnotationLine.html.svelte
function dE(e, t) {
	let n = /* @__PURE__ */ q(t, fE);
	nE(e, J({
		get Line() {
			return NT;
		},
		get Text() {
			return LT;
		}
	}, () => n));
}
var fE, pE = t((() => {
	z(), B(), X(), iE(), IT(), HT(), fE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationLine/AnnotationLine.svelte
function mE(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, hE);
	var i = V(), a = L(i), o = (e) => {
		aE(e, J(() => r));
	}, s = (e) => {
		cE(e, J(() => r));
	}, c = (e) => {
		dE(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
var hE, gE = t((() => {
	z(), B(), X(), R1(), sE(), uE(), pE(), hE = /* @__PURE__ */ new Set([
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
	let _ = Math.hypot(h, g) || 1, v = h < 0 ? -1 : 1, y = g < 0 ? -1 : 1, b = p ? a ?? t : t + r * h / _ + s * v, x = p ? o ?? n : n + r * g / _ + c * y, S = d ? u : 0, C = b - t, w = x - n, T = Math.hypot(C, w) || 1, E = S * C / T, D = S * w / T, O = f == null ? g > 0 ? m / 2 : g < 0 ? -m / 2 : 0 : 0;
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
			x: b + E,
			y: x + D + O,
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
	A(t, !0);
	let n = Y(t, "r", 3, 4), r = Y(t, "labelPlacement", 3, "center"), i = Y(t, "labelXOffset", 3, 0), a = Y(t, "labelYOffset", 3, 0), o = Y(t, "fontSize", 3, 12), s = Y(t, "labelGap", 3, 2), c = x1(), l = O1(), u = /* @__PURE__ */ N(() => c.valueAxis === "x" ? c.stackedValue(t.seriesKey, t.y, t.x) : t.x), d = /* @__PURE__ */ N(() => c.valueAxis === "y" ? c.stackedValue(t.seriesKey, t.x, t.y) : t.y), f = /* @__PURE__ */ N(() => {
		if (l.projection && typeof t.x == "number" && typeof t.y == "number") {
			let [e, n] = l.projection([t.x, t.y]) ?? [0, 0];
			return {
				x: e,
				y: n
			};
		}
		return {
			x: I(u) ? c.xScale(I(u)) + (i1(c.xScale) ? c.xScale.bandwidth() / 2 : 0) : 0,
			y: I(d) ? c.yScale(I(d)) + (i1(c.yScale) ? c.yScale.bandwidth() / 2 : 0) : c.height
		};
	}), p = /* @__PURE__ */ N(() => _E({
		x: I(f).x,
		y: I(f).y,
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
	})), m = /* @__PURE__ */ N(() => ({
		...I(p).text,
		fontSize: o()
	})), h = /* @__PURE__ */ N(() => {
		if (!t.link) return null;
		let e = I(p).anchor;
		if (r() === "smart") {
			let t = e.x - I(f).x, r = e.y - I(f).y, i = Math.hypot(t, r);
			return i <= n() ? null : {
				source: {
					x: I(f).x + n() * t / i,
					y: I(f).y + n() * r / i
				},
				target: {
					x: e.x,
					y: e.y
				}
			};
		}
		let { x: i, y: a } = I(p).direction;
		if (i === 0 && a === 0) return null;
		let o = Math.hypot(i, a);
		return {
			source: {
				x: I(f).x + n() * i / o,
				y: I(f).y + n() * a / o
			},
			target: {
				x: e.x,
				y: e.y
			}
		};
	}), g = /* @__PURE__ */ N(() => typeof t.link == "object" ? t.link : {}), _ = /* @__PURE__ */ N(() => t.z == null ? void 0 : Number(c.zScale(t.z)) || 0);
	function v(e) {
		t.details && (e.stopPropagation(), c.tooltip.show(e, { annotation: {
			label: typeof t.label == "string" ? t.label : void 0,
			details: t.details
		} }));
	}
	function y(e) {
		t.details && (e.stopPropagation(), c.tooltip.hide());
	}
	let b = /* @__PURE__ */ N(() => ({
		cx: I(f).x,
		cy: I(f).y,
		z: I(_),
		r: n(),
		onpointermove: v,
		onmousemove: v,
		ontouchmove: v,
		onpointerleave: y,
		onmouseleave: y,
		ontouchend: y,
		...t.props?.circle,
		class: G("lc-annotation-point", t.link && "lc-annotation-point-ring", t.props?.circle?.class)
	})), x = /* @__PURE__ */ N(() => ({
		...I(m),
		z: I(_),
		...t.props?.label,
		class: G("lc-annotation-point-label", t.props?.label?.class)
	}));
	var S = xE(), C = L(S), w = (e) => {
		var n = V();
		U(L(n), () => t.circle, () => ({ props: I(b) })), H(e, n);
	}, T = (e) => {
		var n = V();
		K(L(n), () => t.Circle, (e, t) => {
			t(e, J(() => I(b)));
		}), H(e, n);
	};
	W(C, (e) => {
		t.circle ? e(w) : e(T, -1);
	});
	var E = R(C, 2), D = (e) => {
		var n = V(), r = L(n);
		{
			let e = /* @__PURE__ */ N(() => G("lc-annotation-point-link", typeof I(g).class == "string" ? I(g).class : void 0));
			K(r, () => t.Link, (t, n) => {
				n(t, J({
					get x1() {
						return I(h).source.x;
					},
					get y1() {
						return I(h).source.y;
					},
					get x2() {
						return I(h).target.x;
					},
					get y2() {
						return I(h).target.y;
					},
					get z1() {
						return I(_);
					},
					get z2() {
						return I(_);
					},
					type: "straight"
				}, () => I(g), { get class() {
					return I(e);
				} }));
			});
		}
		H(e, n);
	};
	W(E, (e) => {
		I(h) && t.Link && e(D);
	});
	var O = R(E, 2), k = (e) => {
		var n = V();
		U(L(n), () => t.label, () => ({ props: I(x) })), H(e, n);
	}, ee = (e) => {
		var n = V();
		K(L(n), () => t.Text, (e, n) => {
			n(e, J({ get value() {
				return t.label;
			} }, () => I(x)));
		}), H(e, n);
	};
	W(O, (e) => {
		typeof t.label == "function" ? e(k) : t.label && e(ee, 1);
	}), H(e, S), j();
}
var xE, SE = t((() => {
	z(), B(), X(), D1(), N1(), g1(), yE(), qw(), ys(), xE = /* @__PURE__ */ wo("<!> <!> <!>", 1);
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
	let S = Math.abs(s - a) || 1, C = Math.max(0, Math.min(r, x, S)), w = y / x, T = b / x, E = Math.sign(s - a) || 1;
	return `M${f},${p}L${_ - C * w},${v - C * T}L${_ + E * C * u},${v + E * C * d}L${m},${h}`;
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
	X(), O5(), zE = {
		x: 0,
		y: 0
	};
}));
// node_modules/layerchart/dist/components/Link/Link.base.svelte
function VE(e, t) {
	A(t, !0);
	let n = x1(), r = i0(), i = l0(), a = Y(t, "sankey", 3, !1), o = Y(t, "type", 3, "d3"), s = Y(t, "radius", 3, 20), c = Y(t, "bend", 3, 22.5), l = Y(t, "pathRef", 15), u = /* @__PURE__ */ q(t, HE), d = /* @__PURE__ */ N(() => t.radial ?? n.radial ?? !1), f = /* @__PURE__ */ N(() => t.orientation ? t.orientation : a() ? "horizontal" : "vertical"), p = /* @__PURE__ */ N(() => t.curve ? t.curve : I(f) === "horizontal" ? Dx : Ox), m = /* @__PURE__ */ N(() => o() === "d3" ? t.sweep ?? "none" : t.sweep && t.sweep !== "none" ? t.sweep : I(f) === "vertical" ? "horizontal-vertical" : "vertical-horizontal"), h = /* @__PURE__ */ N(() => RE(t.x1) || RE(t.y1) || RE(t.x2) || RE(t.y2)), g = /* @__PURE__ */ N(() => !I(h) && (typeof t.x1 == "number" || typeof t.y1 == "number" || typeof t.x2 == "number" || typeof t.y2 == "number")), _ = /* @__PURE__ */ N(() => t.source ? t.source : a() ? (e) => ({
		node: e.source,
		y: e.y0,
		isSource: !0
	}) : (e) => e.source), v = /* @__PURE__ */ N(() => t.target ? t.target : a() ? (e) => ({
		node: e.target,
		y: e.y1,
		isSource: !1
	}) : (e) => e.target), y = /* @__PURE__ */ N(() => t.x ? t.x : a() ? (e) => e.isSource ? e.node.x1 : e.node.x0 : I(d) ? (e) => e.x : (e) => I(f) === "horizontal" ? e.y : e.x), b = /* @__PURE__ */ N(() => t.y ? t.y : a() || I(d) ? (e) => e.y : (e) => I(f) === "horizontal" ? e.x : e.y), x = /* @__PURE__ */ N(() => Y_(t.x1)), S = /* @__PURE__ */ N(() => Y_(t.y1)), C = /* @__PURE__ */ N(() => Y_(t.x2)), w = /* @__PURE__ */ N(() => Y_(t.y2)), T = (e) => {
		let r = I(x)(e), i = I(S)(e), a = I(C)(e), o = I(w)(e), s = typeof t.x1 == "string" || typeof t.x1 == "function" ? n.xScale : null, c = typeof t.y1 == "string" || typeof t.y1 == "function" ? n.yScale : null, l = s && r != null ? s(r) : typeof r == "number" ? r : 0, u = c && i != null ? c(i) : typeof i == "number" ? i : 0, d = s && a != null ? s(a) : typeof a == "number" ? a : 0, f = c && o != null ? c(o) : typeof o == "number" ? o : 0;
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
	}, E = /* @__PURE__ */ N(() => {
		if (I(g)) return {
			x: typeof t.x1 == "number" ? t.x1 : 0,
			y: typeof t.y1 == "number" ? t.y1 : 0
		};
		if (!t.data) return zE;
		try {
			let e = I(_)(t.data);
			if (e == null) return zE;
			let n = I(y)(e), r = I(b)(e);
			return {
				x: Number.isFinite(n) ? n : 0,
				y: Number.isFinite(r) ? r : 0
			};
		} catch (e) {
			return console.error("Error accessing source coordinates:", e, "Data:", t.data), zE;
		}
	}), D = /* @__PURE__ */ N(() => {
		if (I(g)) return {
			x: typeof t.x2 == "number" ? t.x2 : 100,
			y: typeof t.y2 == "number" ? t.y2 : 100
		};
		if (!t.data) return zE;
		try {
			let e = I(v)(t.data);
			if (e == null) return zE;
			let n = I(y)(e), r = I(b)(e);
			return {
				x: Number.isFinite(n) ? n : 0,
				y: Number.isFinite(r) ? r : 0
			};
		} catch (e) {
			return console.error("Error accessing target coordinates:", e, "Data:", t.data), zE;
		}
	}), O = /* @__PURE__ */ N(() => t.z1 == null && t.z2 == null || I(d) || !i() ? null : n.isometricLift);
	function k(e, t, r) {
		if (!I(O) || t == null) return e;
		let i = typeof t == "number" ? t : V1(t, r, n.zScale, 0);
		return {
			x: e.x + I(O).x * i,
			y: e.y + I(O).y * i
		};
	}
	function ee(e, n) {
		return t.pathData ? t.pathData : I(d) ? o() === "d3" ? PE({
			source: e,
			target: n,
			curve: I(p)
		}) : NE({
			source: e,
			target: n,
			type: o(),
			radius: s(),
			bend: c()
		}) : o() === "d3" ? jE({
			source: e,
			target: n,
			sweep: I(m),
			curve: I(p),
			orientation: I(f)
		}) : AE({
			source: e,
			target: n,
			sweep: I(m),
			type: o(),
			radius: s(),
			bend: c()
		});
	}
	let te = /* @__PURE__ */ N(() => I(h) ? "" : ee(k(I(E), t.z1, t.data), k(I(D), t.z2, t.data))), ne = U_(t.motion), re = R_("", () => I(te), ne ? {
		type: ne.type,
		options: {
			interpolate: d7,
			...ne.options
		}
	} : void 0), ie = () => re.current, ae = /* @__PURE__ */ N(() => I(h) ? r(t.data) : []);
	function oe(e, t) {
		return typeof e == "function" ? e(t) : e;
	}
	function se(e) {
		return oe(t.class, e);
	}
	let ce = /* @__PURE__ */ N(() => t.stroke), le = /* @__PURE__ */ N(() => t.fill), ue = /* @__PURE__ */ N(() => u["stroke-width"] ?? t.strokeWidth);
	var de = V(), fe = L(de), pe = (e) => {
		var r = V();
		Ps(L(r), 17, () => I(ae), Os, (e, r) => {
			let i = /* @__PURE__ */ N(() => T(I(r))), a = /* @__PURE__ */ N(() => oe(I(ce), I(r)) ?? (n.config.c ? n.cGet(I(r)) : void 0));
			var o = V(), s = L(o);
			{
				let e = /* @__PURE__ */ N(() => ee(k(I(i).source, t.z1, I(r)), k(I(i).target, t.z2, I(r)))), n = /* @__PURE__ */ N(() => oe(I(le), I(r))), o = /* @__PURE__ */ N(() => oe(I(ue), I(r))), c = /* @__PURE__ */ N(() => G("lc-link", se(I(r))));
				K(s, () => t.Path, (r, i) => {
					i(r, J({
						get pathData() {
							return I(e);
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
							return I(a);
						},
						get fill() {
							return I(n);
						},
						get "stroke-width"() {
							return I(o);
						},
						get class() {
							return I(c);
						}
					}));
				});
			}
			H(e, o);
		}), H(e, r);
	}, me = (e) => {
		var n = V(), r = L(n);
		{
			let e = /* @__PURE__ */ N(() => G("lc-link", typeof t.class == "string" ? t.class : void 0));
			K(r, () => t.Path, (n, r) => {
				r(n, J({
					pathData: ie,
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
						return I(e);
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
		H(e, n);
	};
	W(fe, (e) => {
		I(h) ? e(pe) : e(me, -1);
	}), H(e, de), j();
}
var HE, UE = t((() => {
	z(), B(), X(), O5(), LE(), D1(), c0(), m0(), X1(), n1(), ys(), J_(), m7(), BE(), HE = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.Path.x1.y1.x2.y2.z1.z2.data.sankey.source.target.x.y.orientation.curve.type.sweep.radius.bend.radial.marker.markerStart.markerMid.markerEnd.motion.pathRef.pathData.class".split("."));
}));
// node_modules/layerchart/dist/components/Link/Link.svg.svelte
function WE(e, t) {
	A(t, !0);
	let n = Y(t, "pathRef", 15), r = /* @__PURE__ */ q(t, GE);
	VE(e, J({ get Path() {
		return y7;
	} }, () => r, {
		get pathRef() {
			return n();
		},
		set pathRef(e) {
			n(e);
		}
	})), j();
}
var GE, KE = t((() => {
	z(), B(), X(), UE(), S7(), GE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"pathRef"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationPoint/AnnotationPoint.svg.svelte
function qE(e, t) {
	let n = /* @__PURE__ */ q(t, JE);
	bE(e, J({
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
	z(), B(), X(), SE(), hT(), KE(), rT(), JE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Link/Link.canvas.svelte
function XE(e, t) {
	let n = /* @__PURE__ */ q(t, ZE);
	VE(e, J({ get Path() {
		return X7;
	} }, () => n));
}
var ZE, QE = t((() => {
	z(), B(), X(), UE(), Q7(), ZE = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationPoint/AnnotationPoint.canvas.svelte
function $E(e, t) {
	let n = /* @__PURE__ */ q(t, eD);
	bE(e, J({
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
	z(), B(), X(), SE(), OT(), QE(), TT(), eD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationPoint/AnnotationPoint.html.svelte
function nD(e, t) {
	let n = /* @__PURE__ */ q(t, rD);
	bE(e, J({
		get Circle() {
			return UT;
		},
		get Text() {
			return LT;
		}
	}, () => n));
}
var rD, iD = t((() => {
	z(), B(), X(), SE(), qT(), HT(), rD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationPoint/AnnotationPoint.svelte
function aD(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, oD);
	var i = V(), a = L(i), o = (e) => {
		qE(e, J(() => r));
	}, s = (e) => {
		$E(e, J(() => r));
	}, c = (e) => {
		nD(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
var oD, sD = t((() => {
	z(), B(), X(), R1(), YE(), tD(), iD(), oD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationRange/AnnotationRange.base.svelte
function cD(e, t) {
	A(t, !0);
	let n = Y(t, "labelPlacement", 3, "center"), r = Y(t, "labelXOffset", 3, 0), i = Y(t, "labelYOffset", 3, 0), a = x1(), o = /* @__PURE__ */ N(() => {
		let e = t.x?.[0] != null, n = t.x?.[1] != null, r = e ? a.xScale(t.x[0]) : a.xRange[0], i = n ? a.xScale(t.x[1]) : a.xRange[1], o = t.y?.[0] == null ? a.yRange[0] : a.yScale(t.y[0]), s = t.y?.[1] == null ? a.yRange[1] : a.yScale(t.y[1]), c = i1(a.xScale) ? a.xScale.padding() * a.xScale.step() / 2 : 0, l = i1(a.xScale) ? a.xScale.step() : 0, u = r <= i ? e : n, d = r <= i ? n : e, f = Math.min(r, i) - (u ? c : 0), p = Math.max(r, i) + (d ? l - c : 0);
		return {
			x: f,
			y: Math.min(o, s),
			width: p - f,
			height: Math.abs(s - o)
		};
	}), s = /* @__PURE__ */ N(() => ({
		x: ((n().includes("left") ? I(o).x : n().includes("right") ? (I(o).x ?? 0) + I(o).width : (I(o).x ?? 0) + I(o).width / 2) ?? 0) + (n().includes("right") ? -r() : r()),
		y: ((n().includes("top") ? I(o).y : n().includes("bottom") ? (I(o).y ?? 0) + I(o).height : (I(o).y ?? 0) + I(o).height / 2) ?? 0) + (n().includes("bottom") ? -i() : i()),
		dy: -2,
		textAnchor: n().includes("left") ? "start" : n().includes("right") ? "end" : "middle",
		verticalAnchor: n().includes("top") ? "start" : n().includes("bottom") ? "end" : "middle"
	})), c = /* @__PURE__ */ N(() => ({
		...I(o),
		...t.props?.rect,
		fill: t.fill,
		class: G("lc-annotation-range", t.props?.rect?.class, t.class)
	})), l = /* @__PURE__ */ N(() => ({
		...I(s),
		...t.props?.label,
		class: G("lc-annotation-range-label", t.props?.label?.class)
	}));
	var u = lD(), d = L(u), f = (e) => {
		var n = V();
		U(L(n), () => t.rect, () => ({ props: I(c) })), H(e, n);
	}, p = (e) => {
		var n = V();
		K(L(n), () => t.Rect, (e, t) => {
			t(e, J(() => I(c)));
		}), H(e, n);
	};
	W(d, (e) => {
		t.rect ? e(f) : (t.fill || t.class) && e(p, 1);
	});
	var m = R(d, 2), h = (e) => {
		var n = V(), r = L(n);
		{
			let e = (e, n) => {
				let r = () => (n?.()).gradient;
				var i = V();
				K(L(i), () => t.Rect, (e, n) => {
					n(e, J(() => I(o), () => t.props?.rect, { get fill() {
						return r();
					} }));
				}), H(e, i);
			};
			K(r, () => t.LinearGradient, (n, r) => {
				r(n, J(() => t.gradient, {
					children: e,
					$$slots: { default: !0 }
				}));
			});
		}
		H(e, n);
	};
	W(m, (e) => {
		t.gradient && e(h);
	});
	var g = R(m, 2), _ = (e) => {
		var n = V(), r = L(n);
		{
			let e = (e, n) => {
				let r = () => (n?.()).pattern;
				var i = V();
				K(L(i), () => t.Rect, (e, n) => {
					n(e, J(() => I(o), () => t.props?.rect, { get fill() {
						return r();
					} }));
				}), H(e, i);
			};
			K(r, () => t.Pattern, (n, r) => {
				r(n, J(() => t.pattern, {
					children: e,
					$$slots: { default: !0 }
				}));
			});
		}
		H(e, n);
	};
	W(g, (e) => {
		t.pattern && e(_);
	});
	var v = R(g, 2), y = (e) => {
		var n = V();
		U(L(n), () => t.label, () => ({ props: I(l) })), H(e, n);
	}, b = (e) => {
		var n = V();
		K(L(n), () => t.Text, (e, n) => {
			n(e, J({ get value() {
				return t.label;
			} }, () => I(l)));
		}), H(e, n);
	};
	W(v, (e) => {
		typeof t.label == "function" ? e(y) : t.label && e(b, 1);
	}), H(e, u), j();
}
var lD, uD = t((() => {
	z(), B(), X(), D1(), g1(), ys(), lD = /* @__PURE__ */ wo("<!> <!> <!> <!>", 1);
}));
// node_modules/layerchart/dist/components/LinearGradient/LinearGradient.svg.svelte
function dD(e, t) {
	let n = Oo();
	A(t, !0);
	let r = Y(t, "id", 19, () => dv("linearGradient-", n)), i = Y(t, "stops", 19, () => ["var(--tw-gradient-from)", "var(--tw-gradient-to)"]), a = Y(t, "vertical", 3, !1), o = Y(t, "x1", 3, "0%"), s = Y(t, "y1", 3, "0%"), c = Y(t, "x2", 19, () => a() ? "0%" : "100%"), l = Y(t, "y2", 19, () => a() ? "100%" : "0%"), u = Y(t, "units", 3, "objectBoundingBox"), d = Y(t, "ref", 15), f = /* @__PURE__ */ q(t, fD), p = /* @__PURE__ */ P(void 0);
	ur(() => {
		d(I(p));
	});
	var m = mD(), h = L(m), g = ta(h);
	kc(g, (e) => ({
		id: r(),
		x1: o(),
		y1: s(),
		x2: c(),
		y2: l(),
		gradientTransform: t.rotate ? `rotate(${t.rotate})` : "",
		gradientUnits: u(),
		...e
	}), [() => sv(f, "lc-linear-gradient")]);
	var _ = ta(g), v = (e) => {
		var n = V();
		U(L(n), () => t.stopsContent ?? He), H(e, n);
	}, y = (e) => {
		var n = V();
		Ps(L(n), 17, i, Os, (e, n, r) => {
			var a = V(), o = L(a), s = (e) => {
				var r = pD();
				gr((e) => {
					Dc(r, "offset", I(n)[0]), Dc(r, "stop-color", I(n)[1]), pc(r, 0, e);
				}, [() => bs(G("lc-linear-gradient-stop", t.class))]), H(e, r);
			}, c = /* @__PURE__ */ N(() => Array.isArray(I(n))), l = (e) => {
				var a = pD();
				gr((e) => {
					Dc(a, "offset", `${r * (100 / (i().length - 1))}%`), Dc(a, "stop-color", I(n)), pc(a, 0, e);
				}, [() => bs(G("lc-linear-gradient-stop", t.class))]), H(e, a);
			};
			W(o, (e) => {
				I(c) ? e(s) : e(l, -1);
			}), H(e, a);
		}), H(e, n);
	};
	W(_, (e) => {
		t.stopsContent ? e(v) : i() && e(y, 1);
	}), _e(g), tl(g, (e) => F(p, e), () => I(p)), _e(h), U(R(h), () => t.children ?? He, () => ({
		id: r(),
		gradient: `url(#${r()})`
	})), H(e, m), j();
}
var fD, pD, mD, hD = t((() => {
	z(), B(), X(), ys(), cv(), fD = /* @__PURE__ */ new Set([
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
	]), pD = /* @__PURE__ */ Eo("<stop></stop>"), mD = /* @__PURE__ */ Eo("<defs><linearGradient><!></linearGradient></defs><!>", 1);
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
	X();
}));
// node_modules/layerchart/dist/components/Pattern/Pattern.svg.svelte
function vD(e, t) {
	let n = Oo();
	A(t, !0);
	let r = Y(t, "id", 19, () => dv("pattern-", n)), i = Y(t, "size", 3, 4), a = Y(t, "width", 19, i), o = Y(t, "height", 19, i), s = /* @__PURE__ */ q(t, yD), c = /* @__PURE__ */ N(() => gD(t.lines, t.circles, i(), a(), o(), t.rects));
	var l = wD(), u = L(l), d = ta(u);
	kc(d, (e) => ({
		id: r(),
		width: a(),
		height: o(),
		patternUnits: "userSpaceOnUse",
		...e
	}), [() => sv(s, "lc-pattern")]);
	var f = ta(d), p = (e) => {
		var n = V();
		U(L(n), () => t.patternContent ?? He), H(e, n);
	}, m = (e) => {
		var n = CD(), r = L(n), i = (e) => {
			var n = bD();
			gr(() => {
				Dc(n, "width", a()), Dc(n, "height", o()), Dc(n, "fill", t.background);
			}), H(e, n);
		};
		W(r, (e) => {
			t.background && e(i);
		});
		var s = R(r);
		Ps(s, 17, () => I(c).filter((e) => e.type === "line"), Os, (e, t) => {
			var n = xD();
			gr(() => {
				Dc(n, "d", I(t).path), Dc(n, "stroke", I(t).stroke), Dc(n, "stroke-width", I(t).strokeWidth), Dc(n, "opacity", I(t).opacity);
			}), H(e, n);
		});
		var l = R(s);
		Ps(l, 17, () => I(c).filter((e) => e.type === "circle"), Os, (e, t) => {
			var n = SD();
			gr(() => {
				Dc(n, "cx", I(t).cx), Dc(n, "cy", I(t).cy), Dc(n, "r", I(t).r), Dc(n, "fill", I(t).fill), Dc(n, "opacity", I(t).opacity);
			}), H(e, n);
		}), Ps(R(l), 17, () => I(c).filter((e) => e.type === "rect"), Os, (e, t) => {
			var n = bD();
			gr(() => {
				Dc(n, "x", I(t).x), Dc(n, "y", I(t).y), Dc(n, "width", I(t).width), Dc(n, "height", I(t).height), Dc(n, "rx", I(t).rx), Dc(n, "ry", I(t).ry), Dc(n, "fill", I(t).fill), Dc(n, "opacity", I(t).opacity);
			}), H(e, n);
		}), H(e, n);
	};
	W(f, (e) => {
		t.patternContent ? e(p) : e(m, -1);
	}), _e(d), _e(u), U(R(u), () => t.children ?? He, () => ({
		id: r(),
		pattern: `url(#${r()})`
	})), H(e, l), j();
}
var yD, bD, xD, SD, CD, wD, TD = t((() => {
	z(), B(), X(), cv(), _D(), yD = /* @__PURE__ */ new Set([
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
	]), bD = /* @__PURE__ */ Eo("<rect></rect>"), xD = /* @__PURE__ */ Eo("<path fill=\"none\"></path>"), SD = /* @__PURE__ */ Eo("<circle></circle>"), CD = /* @__PURE__ */ Eo("<!><!><!><!>", 1), wD = /* @__PURE__ */ Eo("<defs><pattern><!></pattern></defs><!>", 1);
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
	let n = /* @__PURE__ */ N(() => t?.());
	return (t) => {
		let r = ED(I(n)?.insets), i = e.xScale.domain(), a = e.yScale.domain(), o = Y_(I(n)?.x ?? e.x), s = Y_(I(n)?.y ?? e.y), c = Y_(I(n)?.x1 ?? e.x1), l = Y_(I(n)?.y1 ?? e.y1), u = (I(n)?.x1 ?? e.config.x1) != null, d = (I(n)?.y1 ?? e.config.y1) != null;
		if (i1(e.yScale)) {
			let n = OD(e.yScale(s(t)) ?? 0) + (d && e.y1Scale ? e.y1Scale(l(t)) : 0) + r.top, a = Math.max(0, e.yScale.bandwidth ? (d && e.y1Scale ? e.y1Scale.bandwidth?.() ?? 0 : e.yScale.bandwidth()) - r.bottom - r.top : 0), c = o(t), u = 0, f = 0;
			return Array.isArray(c) ? (u = ql(c), f = Kl(c)) : c == null ? (u = 0, f = 0) : c > 0 ? (u = Kl([0, i[0]]), f = c) : (u = c, f = ql([0, i[1]])), {
				x: e.xScale(u) + r.left,
				y: n,
				width: Math.max(0, e.xScale(f) - e.xScale(u) - r.left - r.right),
				height: a
			};
		}
		if (i1(e.xScale)) {
			let n = OD(e.xScale(o(t))) + (u && e.x1Scale ? e.x1Scale(c(t)) : 0) + r.left, i = Math.max(0, e.xScale.bandwidth ? (u && e.x1Scale ? e.x1Scale.bandwidth?.() ?? 0 : e.xScale.bandwidth()) - r.left - r.right : 0), l = s(t), d = 0, f = 0;
			return Array.isArray(l) ? (d = Kl(l), f = ql(l)) : l == null ? (d = 0, f = 0) : l > 0 ? (d = l, f = Kl([0, a[0]])) : (d = ql([0, a[1]]), f = l), e.yRange[0] < e.yRange[1] && ([d, f] = [f, d]), {
				x: n,
				y: e.yScale(d) + r.top,
				width: i,
				height: e.yScale(f) - e.yScale(d) - r.bottom - r.top
			};
		}
		if (e.xInterval) {
			let n = o(t), i = e.xInterval.floor(n), c = e.xInterval.offset(i), l = e.xScale(i), u = e.xScale(c), d = Math.min(l, u) + r.left, f = Math.abs(u - l) - r.left - r.right, p = s(t), m = 0, h = 0;
			return Array.isArray(p) ? (m = Kl(p), h = ql(p)) : p == null ? (m = 0, h = 0) : p > 0 ? (m = p, h = Kl([0, a[0]])) : (m = ql([0, a[1]]), h = p), {
				x: d,
				y: e.yScale(m) + r.top,
				width: f,
				height: e.yScale(h) - e.yScale(m) - r.bottom - r.top
			};
		}
		if (e.yInterval) {
			let n = s(t), a = e.yInterval.floor(n), c = e.yInterval.offset(a), l = e.yScale(a), u = e.yScale(c), d = Math.min(l, u) + r.top, f = Math.abs(u - l) - r.top - r.bottom, p = o(t), m = 0, h = 0;
			Array.isArray(p) ? (m = ql(p), h = Kl(p)) : p == null ? (m = 0, h = 0) : p > 0 ? (m = Kl([0, i[0]]), h = p) : (m = p, h = ql([0, i[1]]));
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
	X(), uu(), n1(), g1();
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
	X(), $o(), X1(), jD(), y0(), J_(), D1(), c0(), N1(), m0(), tv(), ND = (e, t) => t, PD = class {
		#e = () => ({});
		#t = /* @__PURE__ */ N(() => this.#e());
		chartCtx = x1();
		markData = i0();
		geo = O1();
		#n = l0();
		#r = /* @__PURE__ */ N(() => {
			if (!this.dataMode || !this.#n()) return !1;
			let e = this.chartCtx.isometricLift;
			return !e || e.x === 0 && e.y === 0 ? !1 : (I(this.#t).z != null || this.chartCtx.props.z != null) && I(this.#a);
		});
		get extruded() {
			return I(this.#r);
		}
		set extruded(e) {
			F(this.#r, e);
		}
		#i = "svg";
		#a = /* @__PURE__ */ N(() => {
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
			return I(this.#t).shade === !1 ? e.map((e) => ({
				...e,
				shade: 0
			})) : e;
		}
		#s = /* @__PURE__ */ N(() => {
			let e = I(this.#t).z;
			if (this.dataMode || typeof e != "number" && !Array.isArray(e)) return null;
			let t = this.#n(), n = this.chartCtx.isometricLift;
			if (!t || !n || n.x === 0 && n.y === 0 || !I(this.#a)) return null;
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
			return I(this.#s);
		}
		set pixelFaces(e) {
			F(this.#s, e);
		}
		#c = /* @__PURE__ */ N(() => {
			let e = this.#n();
			if (this.pixelFaces && e) return e.b * (this.motionX + this.motionWidth / 2) + e.d * (this.motionY + this.motionHeight / 2);
		});
		get paintDepth() {
			return I(this.#c);
		}
		set paintDepth(e) {
			F(this.#c, e);
		}
		#l(e) {
			let [t, n] = this.chartCtx.heightOf(e, I(this.#t).z);
			return {
				z0: t,
				z1: n
			};
		}
		#u = /* @__PURE__ */ N(() => B1(I(this.#t).x0, I(this.#t).y0, I(this.#t).x1, I(this.#t).y1));
		get hasEdgeProps() {
			return I(this.#u);
		}
		set hasEdgeProps(e) {
			F(this.#u, e);
		}
		#d = /* @__PURE__ */ N(() => B1(I(this.#t).x, I(this.#t).y, I(this.#t).width, I(this.#t).height) || this.hasEdgeProps);
		get dataMode() {
			return I(this.#d);
		}
		set dataMode(e) {
			F(this.#d, e);
		}
		#f = /* @__PURE__ */ N(() => this.dataMode ? this.markData(I(this.#t).data) : []);
		#p = /* @__PURE__ */ N(() => {
			if (!this.dataMode) return [];
			let e = I(this.#t).key ?? ND, t = I(this.#f).map((t, n) => {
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
			return I(this.#p);
		}
		set resolvedItems(e) {
			F(this.#p, e);
		}
		#m(e) {
			return this.extruded ? {
				...this.#h(e),
				...this.#l(e)
			} : this.#h(e);
		}
		#h(e) {
			let t = I(this.#t), n = ED(t.insets);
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
		#g = /* @__PURE__ */ N(() => g0(I(this.#t).dashArray));
		get dashArrayResolved() {
			return I(this.#g);
		}
		set dashArrayResolved(e) {
			F(this.#g, e);
		}
		#_ = /* @__PURE__ */ N(() => this.dashArrayResolved ? this.dashArrayResolved.join(" ") : void 0);
		get dashArrayAttr() {
			return I(this.#_);
		}
		set dashArrayAttr(e) {
			F(this.#_, e);
		}
		#v = /* @__PURE__ */ N(() => {
			let e = I(this.#t).corners;
			if (e === void 0) return;
			if (typeof e == "number") return e;
			let t = kD(e, 1e400, 1e400);
			return AD(t) ? t[0] : void 0;
		});
		get cornersUniformValue() {
			return I(this.#v);
		}
		set cornersUniformValue(e) {
			F(this.#v, e);
		}
		#y = /* @__PURE__ */ N(() => I(this.#t).corners !== void 0 && this.cornersUniformValue === void 0);
		get cornersNonUniform() {
			return I(this.#y);
		}
		set cornersNonUniform(e) {
			F(this.#y, e);
		}
		#b = /* @__PURE__ */ N(() => Number(I(this.#t).rx ?? I(this.#t).ry ?? this.cornersUniformValue) || 0);
		get rx() {
			return I(this.#b);
		}
		set rx(e) {
			F(this.#b, e);
		}
		#x = /* @__PURE__ */ N(() => Number(I(this.#t).ry ?? I(this.#t).rx ?? this.cornersUniformValue) || 0);
		get ry() {
			return I(this.#x);
		}
		set ry(e) {
			F(this.#x, e);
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
			let n = I(this.#t).corners;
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
		#O = /* @__PURE__ */ N(() => this.resolveCorners(this.motionWidth, this.motionHeight));
		get resolvedCorners() {
			return I(this.#O);
		}
		set resolvedCorners(e) {
			F(this.#O, e);
		}
		#k = /* @__PURE__ */ N(() => this.resolvedCorners ? this.resolvedCorners.map((e) => `${e}px`).join(" ") : void 0);
		get borderRadiusStyle() {
			return I(this.#k);
		}
		set borderRadiusStyle(e) {
			F(this.#k, e);
		}
		#A = /* @__PURE__ */ N(() => {
			if (this.resolvedCorners && this.cornersNonUniform) return h0(this.motionX, this.motionY, this.motionWidth, this.motionHeight, this.resolvedCorners);
		});
		get pixelPathData() {
			return I(this.#A);
		}
		set pixelPathData(e) {
			F(this.#A, e);
		}
		#j = /* @__PURE__ */ N(() => typeof I(this.#t).fill == "string" ? I(this.#t).fill : void 0);
		get staticFill() {
			return I(this.#j);
		}
		set staticFill(e) {
			F(this.#j, e);
		}
		#M = /* @__PURE__ */ N(() => typeof I(this.#t).fillOpacity == "number" ? I(this.#t).fillOpacity : void 0);
		get staticFillOpacity() {
			return I(this.#M);
		}
		set staticFillOpacity(e) {
			F(this.#M, e);
		}
		#N = /* @__PURE__ */ N(() => typeof I(this.#t).stroke == "string" ? I(this.#t).stroke : void 0);
		get staticStroke() {
			return I(this.#N);
		}
		set staticStroke(e) {
			F(this.#N, e);
		}
		#P = /* @__PURE__ */ N(() => typeof I(this.#t).strokeOpacity == "number" ? I(this.#t).strokeOpacity : void 0);
		get staticStrokeOpacity() {
			return I(this.#P);
		}
		set staticStrokeOpacity(e) {
			F(this.#P, e);
		}
		#F = /* @__PURE__ */ N(() => typeof I(this.#t).strokeWidth == "number" ? I(this.#t).strokeWidth : void 0);
		get staticStrokeWidth() {
			return I(this.#F);
		}
		set staticStrokeWidth(e) {
			F(this.#F, e);
		}
		#I = /* @__PURE__ */ N(() => typeof I(this.#t).opacity == "number" ? I(this.#t).opacity : void 0);
		get staticOpacity() {
			return I(this.#I);
		}
		set staticOpacity(e) {
			F(this.#I, e);
		}
		#L = /* @__PURE__ */ N(() => typeof I(this.#t).class == "string" ? I(this.#t).class : void 0);
		get staticClassName() {
			return I(this.#L);
		}
		set staticClassName(e) {
			F(this.#L, e);
		}
		#R = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
			if (typeof e.strokeWidth == "number") return `${e.strokeWidth}px`;
			if (typeof e.stroke == "string") return "1px";
		});
		get staticBorderWidth() {
			return I(this.#R);
		}
		set staticBorderWidth(e) {
			F(this.#R, e);
		}
		constructor(e, t) {
			this.#e = e, this.#i = t;
			let n = e(), r = n.initialX ?? (typeof n.x == "number" ? n.x : 0), i = n.initialY ?? (typeof n.y == "number" ? n.y : 0), a = n.initialWidth ?? (typeof n.width == "number" ? n.width : 0), o = n.initialHeight ?? (typeof n.height == "number" ? n.height : 0), s = n.motion;
			this.#C = R_(r, () => typeof I(this.#t).x == "number" ? I(this.#t).x : 0, s === void 0 ? void 0 : W_(s, "x")), this.#w = R_(i, () => typeof I(this.#t).y == "number" ? I(this.#t).y : 0, s === void 0 ? void 0 : W_(s, "y")), this.#T = R_(a, () => typeof I(this.#t).width == "number" ? I(this.#t).width : 0, s === void 0 ? void 0 : W_(s, "width")), this.#E = R_(o, () => typeof I(this.#t).height == "number" ? I(this.#t).height : 0, s === void 0 ? void 0 : W_(s, "height"));
			let c = () => {
				let e = I(this.#t).z;
				return Array.isArray(e) ? e : [0, typeof e == "number" ? e : 0];
			};
			if (this.#D = R_(c(), c, s === void 0 ? void 0 : W_(s, "z")), this.#S = V_(s), this.#S) {
				let e = this.#S;
				cr(() => {
					if (!this.dataMode) return;
					let t = I(this.#t).key ?? ND, n = /* @__PURE__ */ new Set();
					for (let r = 0; r < I(this.#f).length; r++) {
						let i = I(this.#f)[r], a = t(i, r);
						n.add(a);
						let o = this.#m(i);
						Ei(() => e.update(a, o));
					}
					Ei(() => e.cleanup(n));
				});
			}
		}
	};
}));
// node_modules/layerchart/dist/components/Rect/Rect.svg.svelte
function ID(e, t) {
	A(t, !0);
	let n = Y(t, "ref", 15), r = /* @__PURE__ */ q(t, LD), i = new PD(() => ({
		x: t.x,
		y: t.y,
		width: t.width,
		height: t.height,
		rx: t.rx,
		ry: t.ry,
		z: t.z,
		shade: t.shade,
		...r
	}), "svg"), a = /* @__PURE__ */ P(void 0);
	ur(() => {
		n(I(a));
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
	var o = V(), s = L(o), c = (e) => {
		var n = V();
		Ps(L(n), 17, () => i.resolvedItems, (e) => e.key, (e, n) => {
			let a = /* @__PURE__ */ N(() => q1(t.fill, I(n).d, i.chartCtx.cScale)), o = /* @__PURE__ */ N(() => q1(t.stroke, I(n).d, i.chartCtx.cScale)), s = /* @__PURE__ */ N(() => Y1(t.fillOpacity, I(n).d)), c = /* @__PURE__ */ N(() => Y1(t.strokeOpacity, I(n).d)), l = /* @__PURE__ */ N(() => Y1(t.strokeWidth, I(n).d)), u = /* @__PURE__ */ N(() => Y1(t.opacity, I(n).d)), d = /* @__PURE__ */ N(() => Y1(t.class, I(n).d)), f = /* @__PURE__ */ N(() => i.roundedRectPath(I(n).x, I(n).y, I(n).width, I(n).height));
			var p = V(), m = L(p), h = (e) => {
				let t = /* @__PURE__ */ N(() => i.chartCtx.isometric.RectBoxSvg);
				var f = V(), p = L(f);
				{
					let e = /* @__PURE__ */ N(() => ({
						fill: I(a),
						fillOpacity: I(s),
						stroke: I(o),
						strokeOpacity: I(c),
						strokeWidth: I(l),
						opacity: I(u),
						class: I(d)
					}));
					K(p, () => I(t), (t, a) => {
						a(t, {
							get faces() {
								return I(n).faces;
							},
							get attrs() {
								return r;
							},
							get dashArray() {
								return i.dashArrayAttr;
							},
							get style() {
								return I(e);
							}
						});
					});
				}
				H(e, f);
			}, g = (e) => {
				var t = RD();
				kc(t, (e) => ({
					...r,
					d: I(f),
					fill: I(a),
					"fill-opacity": I(s),
					stroke: I(o),
					"stroke-opacity": I(c),
					"stroke-width": I(l),
					opacity: I(u),
					"stroke-dasharray": i.dashArrayAttr,
					class: e
				}), [() => G("lc-rect", I(d))]), H(e, t);
			}, _ = (e) => {
				var t = zD();
				kc(t, (e) => ({
					...r,
					x: I(n).x,
					y: I(n).y,
					width: I(n).width,
					height: I(n).height,
					fill: I(a),
					"fill-opacity": I(s),
					stroke: I(o),
					"stroke-opacity": I(c),
					"stroke-width": I(l),
					opacity: I(u),
					rx: i.rx,
					ry: i.ry,
					"stroke-dasharray": i.dashArrayAttr,
					class: e
				}), [() => G("lc-rect", I(d))]), H(e, t);
			};
			W(m, (e) => {
				I(n).faces ? e(h) : I(f) ? e(g, 1) : e(_, -1);
			}), H(e, p);
		}), H(e, n);
	}, l = (e) => {
		let t = /* @__PURE__ */ N(() => i.chartCtx.isometric.RectBoxSvg);
		var n = V(), a = L(n);
		{
			let e = /* @__PURE__ */ N(() => ({
				fill: i.staticFill,
				fillOpacity: i.staticFillOpacity,
				stroke: i.staticStroke,
				strokeOpacity: i.staticStrokeOpacity,
				strokeWidth: i.staticStrokeWidth,
				opacity: i.staticOpacity,
				class: i.staticClassName
			}));
			K(a, () => I(t), (t, n) => {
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
						return I(e);
					}
				});
			});
		}
		H(e, n);
	}, u = (e) => {
		var t = RD();
		kc(t, (e) => ({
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
		}), [() => G("lc-rect", i.staticClassName)]), H(e, t);
	}, d = (e) => {
		var t = zD();
		kc(t, (e) => ({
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
		}), [() => G("lc-rect", i.staticClassName)]), tl(t, (e) => F(a, e), () => I(a)), H(e, t);
	};
	W(s, (e) => {
		i.dataMode ? e(c) : i.pixelFaces ? e(l, 1) : i.pixelPathData ? e(u, 2) : e(d, -1);
	}), H(e, o), j();
}
var LD, RD, zD, BD = t((() => {
	z(), B(), X(), ys(), X1(), FD(), LD = /* @__PURE__ */ new Set([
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
	]), RD = /* @__PURE__ */ Eo("<path></path>"), zD = /* @__PURE__ */ Eo("<rect></rect>");
}));
// node_modules/layerchart/dist/components/AnnotationRange/AnnotationRange.svg.svelte
function VD(e, t) {
	let n = /* @__PURE__ */ q(t, HD);
	cD(e, J({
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
	z(), B(), X(), uD(), hD(), TD(), BD(), rT(), HD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/LinearGradient/LinearGradient.canvas.svelte
function WD(e, t) {
	let n = Oo();
	A(t, !0);
	let r = Y(t, "id", 19, () => dv("linearGradient-", n)), i = Y(t, "stops", 19, () => ["var(--tw-gradient-from)", "var(--tw-gradient-to)"]), a = Y(t, "vertical", 3, !1), o = Y(t, "x1", 3, "0%"), s = Y(t, "y1", 3, "0%"), c = Y(t, "x2", 19, () => a() ? "0%" : "100%"), l = Y(t, "y2", 19, () => a() ? "100%" : "0%"), u = x1(), d = /* @__PURE__ */ P(void 0);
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
		F(d, r, !0);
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
	var p = V(), m = L(p);
	{
		let e = /* @__PURE__ */ N(() => ({
			id: r(),
			gradient: b1(I(d))
		}));
		U(m, () => t.children ?? He, () => I(e));
	}
	H(e, p), j();
}
var GD = t((() => {
	z(), B(), X(), D1(), q7();
}));
// node_modules/layerchart/dist/components/Pattern/Pattern.canvas.svelte
function KD(e, t) {
	let n = Oo();
	A(t, !0);
	let r = x1(), i = Y(t, "id", 19, () => dv("pattern-", n)), a = Y(t, "size", 3, 4), o = Y(t, "width", 19, a), s = Y(t, "height", 19, a), c = /* @__PURE__ */ N(() => gD(t.lines, t.circles, a(), o(), s(), t.rects)), l = /* @__PURE__ */ P(null);
	function u(e) {
		let n = K7(e, o(), s(), I(c), t.background);
		F(l, n, !0);
	}
	r.registerComponent({
		name: "Pattern",
		kind: "group",
		canvasRender: {
			render: u,
			deps: () => [
				o(),
				s(),
				I(c),
				t.background
			]
		}
	});
	var d = V(), f = L(d);
	{
		let e = /* @__PURE__ */ N(() => ({
			id: i(),
			pattern: b1(I(l))
		}));
		U(f, () => t.children ?? He, () => I(e));
	}
	H(e, d), j();
}
var qD = t((() => {
	z(), B(), X(), D1(), q7(), _D();
}));
// node_modules/layerchart/dist/components/Rect/Rect.canvas.svelte
function JD(e, t) {
	A(t, !0);
	let n = /* @__PURE__ */ q(t, YD), r = new PD(() => n, "canvas");
	function i(e, n, i, a, o, s, c, l) {
		return e ? _u({ styles: { strokeWidth: s ?? r.staticStrokeWidth } }, e) : {
			styles: {
				fill: n ?? t.fill,
				fillOpacity: a ?? r.staticFillOpacity,
				stroke: i ?? t.stroke,
				strokeOpacity: o ?? r.staticStrokeOpacity,
				strokeWidth: s ?? r.staticStrokeWidth,
				opacity: c ?? r.staticOpacity
			},
			classes: G("lc-rect", l ?? r.staticClassName),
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
	}), j();
}
var YD, XD = t((() => {
	z(), B(), X(), ys(), hm(), q7(), X1(), Y7(), FD(), YD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"ref"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationRange/AnnotationRange.canvas.svelte
function ZD(e, t) {
	let n = /* @__PURE__ */ q(t, QD);
	cD(e, J({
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
	z(), B(), X(), uD(), GD(), qD(), XD(), TT(), QD = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/LinearGradient/LinearGradient.html.svelte
function eO(e, t) {
	let n = Oo();
	A(t, !0);
	let r = Y(t, "id", 19, () => dv("linearGradient-", n)), i = Y(t, "stops", 19, () => ["var(--tw-gradient-from)", "var(--tw-gradient-to)"]), a = Y(t, "vertical", 3, !1);
	function o() {
		if (!i()?.length) return "";
		let e;
		e = t.rotate === void 0 ? a() ? "to bottom" : "to right" : `${(a() ? 180 : 90) + t.rotate}deg`;
		let n = i().map((e, t) => Array.isArray(e) ? `${e[1]} ${e[0]}` : `${e} ${t * (100 / (i().length - 1))}%`).join(", ");
		return `linear-gradient(${e}, ${n})`;
	}
	var s = V(), c = L(s);
	{
		let e = /* @__PURE__ */ N(() => ({
			id: r(),
			gradient: o()
		}));
		U(c, () => t.children ?? He, () => I(e));
	}
	H(e, s), j();
}
var tO = t((() => {
	z(), B(), X();
}));
// node_modules/layerchart/dist/components/Pattern/Pattern.html.svelte
function nO(e, t) {
	let n = Oo();
	A(t, !0);
	let r = Y(t, "id", 19, () => dv("pattern-", n)), i = Y(t, "size", 3, 4), a = Y(t, "width", 19, i), o = Y(t, "height", 19, i);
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
	var l = V(), u = L(l);
	{
		let e = /* @__PURE__ */ N(() => ({
			id: r(),
			pattern: c()
		}));
		U(u, () => t.children ?? He, () => I(e));
	}
	H(e, l), j();
}
var rO = t((() => {
	z(), B(), X();
}));
// node_modules/layerchart/dist/components/Rect/Rect.html.svelte
function iO(e, t) {
	A(t, !0);
	let n = Y(t, "ref", 15), r = /* @__PURE__ */ q(t, aO), i = /* @__PURE__ */ P(void 0);
	ur(() => {
		n(I(i));
	});
	let a = new PD(() => r, "html"), o = /* @__PURE__ */ N(() => {
		let { z: e, shade: t, ...n } = r;
		return n;
	});
	a.chartCtx.registerComponent({
		name: "Rect",
		kind: "mark",
		markInfo: () => MD(r, a.dataMode)
	});
	var s = V(), c = L(s), l = (e) => {
		var n = V();
		Ps(L(n), 17, () => a.resolvedItems, (e) => e.key, (e, n) => {
			let r = /* @__PURE__ */ N(() => q1(t.fill, I(n).d, a.chartCtx.cScale)), i = /* @__PURE__ */ N(() => q1(t.stroke, I(n).d, a.chartCtx.cScale)), s = /* @__PURE__ */ N(() => Y1(t.strokeWidth, I(n).d)), c = /* @__PURE__ */ N(() => Y1(t.opacity, I(n).d)), l = /* @__PURE__ */ N(() => Y1(t.class, I(n).d)), u = /* @__PURE__ */ N(() => I(s) == null ? I(i) == null ? void 0 : "1px" : `${I(s)}px`);
			var d = V(), f = L(d), p = (e) => {
				let t = /* @__PURE__ */ N(() => a.chartCtx.isometric.RectBoxHtml);
				var i = V();
				K(L(i), () => I(t), (e, t) => {
					t(e, {
						get faces() {
							return I(n).faces;
						},
						get fill() {
							return I(r);
						},
						get opacity() {
							return I(c);
						},
						get class() {
							return I(l);
						},
						get attrs() {
							return I(o);
						}
					});
				}), H(e, i);
			}, m = (e) => {
				var t = oO();
				kc(t, (e, t) => ({
					...I(o),
					class: e,
					[Nc]: {
						position: "absolute",
						left: `${I(n).x ?? ""}px`,
						top: `${I(n).y ?? ""}px`,
						width: `${I(n).width ?? ""}px`,
						height: `${I(n).height ?? ""}px`,
						background: I(r),
						"background-origin": "border-box",
						opacity: I(c),
						"border-width": I(u),
						"border-style": a.dashArrayResolved ? "dashed" : "solid",
						"border-color": I(i),
						"border-radius": t
					}
				}), [() => G("lc-rect", I(l)), () => a.borderRadius(I(n).width, I(n).height) ?? `${a.rx}px`]), H(e, t);
			};
			W(f, (e) => {
				I(n).faces ? e(p) : e(m, -1);
			}), H(e, d);
		}), H(e, n);
	}, u = (e) => {
		let t = /* @__PURE__ */ N(() => a.chartCtx.isometric.RectBoxHtml);
		var n = V();
		K(L(n), () => I(t), (e, t) => {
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
					return I(o);
				}
			});
		}), H(e, n);
	}, d = (e) => {
		var n = sO();
		kc(n, (e) => ({
			...I(o),
			class: e,
			[Nc]: {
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
		}), [() => G("lc-rect", a.staticClassName)]), U(ta(n), () => t.children ?? He), _e(n), tl(n, (e) => F(i, e), () => I(i)), H(e, n);
	};
	W(c, (e) => {
		a.dataMode ? e(l) : a.pixelFaces ? e(u, 1) : e(d, -1);
	}), H(e, s), j();
}
var aO, oO, sO, cO = t((() => {
	z(), B(), X(), ys(), X1(), FD(), aO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"children",
		"ref"
	]), oO = /* @__PURE__ */ wo("<div></div>"), sO = /* @__PURE__ */ wo("<div><!></div>");
}));
// node_modules/layerchart/dist/components/AnnotationRange/AnnotationRange.html.svelte
function lO(e, t) {
	let n = /* @__PURE__ */ q(t, uO);
	cD(e, J({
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
	z(), B(), X(), uD(), tO(), rO(), cO(), HT(), uO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/AnnotationRange/AnnotationRange.svelte
function fO(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, pO);
	var i = V(), a = L(i), o = (e) => {
		VD(e, J(() => r));
	}, s = (e) => {
		ZD(e, J(() => r));
	}, c = (e) => {
		lO(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
var pO, mO = t((() => {
	z(), B(), X(), R1(), UD(), $D(), dO(), pO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), hO = /* @__PURE__ */ n({ default: () => gO });
function gO(e, t) {
	A(t, !0);
	let n = x1(), r = /* @__PURE__ */ N(() => t.annotations.filter((e) => (e.layer === t.layer || e.layer == null && t.layer === "above") && (n.series.highlightKey == null || e.seriesKey == null || e.seriesKey === n.series.highlightKey) && n.series.visibleSeries.some((t) => e.seriesKey == null || e.seriesKey === t.key)));
	var i = V();
	Ps(L(i), 17, () => I(r), Os, (e, t) => {
		var n = V(), r = L(n), i = (e) => {
			aD(e, J(() => I(t)));
		}, a = (e) => {
			mE(e, J(() => I(t)));
		}, o = (e) => {
			fO(e, J(() => I(t)));
		};
		W(r, (e) => {
			I(t).type === "point" ? e(i) : I(t).type === "line" ? e(a, 1) : I(t).type === "range" && e(o, 2);
		}), H(e, n);
	}), H(e, i), j();
}
var _O = t((() => {
	z(), B(), X(), D1(), gE(), sD(), mO();
})), vO, yO = t((() => {
	X(), O5(), g1(), n1(), D1(), c0(), N1(), m0(), k0(), vO = class {
		#e = () => ({});
		#t = /* @__PURE__ */ N(() => this.#e());
		ctx = x1();
		markData = i0();
		geo = O1();
		#n = l0();
		#r = /* @__PURE__ */ N(() => E0(this.ctx, this.#n, I(this.#t).z, !0));
		constructor(e) {
			this.#e = e, this.ctx.registerComponent({
				name: "Points",
				kind: "mark",
				markInfo: () => {
					let e = I(this.#t);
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
		#i = /* @__PURE__ */ N(() => this.ctx.series.series.find((e) => e.key === I(this.#t).seriesKey));
		get series() {
			return I(this.#i);
		}
		set series(e) {
			F(this.#i, e);
		}
		#a = /* @__PURE__ */ N(() => this.ctx.series.valueAccessor(I(this.#t).seriesKey));
		get seriesAccessor() {
			return I(this.#a);
		}
		set seriesAccessor(e) {
			F(this.#a, e);
		}
		#o = /* @__PURE__ */ N(() => this.ctx.stackAccessorsFor({
			seriesKey: I(this.#t).seriesKey,
			ownData: I(this.#t).data != null
		}));
		get stackAccessors() {
			return I(this.#o);
		}
		set stackAccessors(e) {
			F(this.#o, e);
		}
		#s = /* @__PURE__ */ N(() => Y_(I(this.#t).x ?? (this.ctx.valueAxis === "x" ? this.seriesAccessor : void 0) ?? this.ctx.x));
		get xAccessor() {
			return I(this.#s);
		}
		set xAccessor(e) {
			F(this.#s, e);
		}
		#c = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
			return e.y ? Y_(e.y) : this.stackAccessors ? this.stackAccessors.y1 : Array.isArray(this.seriesAccessor) && this.ctx.valueAxis === "y" ? Y_(this.seriesAccessor[1]) : Y_((this.ctx.valueAxis === "y" ? this.seriesAccessor : void 0) ?? this.ctx.y);
		});
		get yAccessor() {
			return I(this.#c);
		}
		set yAccessor(e) {
			F(this.#c, e);
		}
		#l = /* @__PURE__ */ N(() => this.markData(I(this.#t).data, this.series?.data));
		get pointsData() {
			return I(this.#l);
		}
		set pointsData(e) {
			F(this.#l, e);
		}
		#u(e, t, n, r) {
			let i = I(this.#t).seriesKey;
			return typeof t == "function" ? t(e, this.ctx) : t ?? (r && i ? r(i) + (r.bandwidth?.() ?? 0) / 2 : i1(n) && !this.ctx.radial ? n.bandwidth() / 2 : 0);
		}
		#d(e, t, n, r) {
			let i = I(this.#t);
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
		#f = /* @__PURE__ */ N(() => {
			let e = this.pointsData.flatMap((e) => {
				let t = this.xAccessor(e), n = this.yAccessor(e);
				return Array.isArray(t) ? t.filter(Boolean).map((t, r) => this.#d(t, n, e, r)) : Array.isArray(n) ? n.filter(Boolean).map((n, r) => this.#d(t, n, e, r)) : t != null && n != null ? this.#d(t, n, e) : [];
			}), t = this.#n();
			if (!t || !I(this.#r)) return e;
			for (let t of e) t.z = this.ctx.heightOf(t.data, I(this.#t).z)[1];
			return e.sort((e, n) => t.b * e.x + t.d * e.y - (t.b * n.x + t.d * n.y));
		});
		get points() {
			return I(this.#f);
		}
		set points(e) {
			F(this.#f, e);
		}
	};
}));
// node_modules/layerchart/dist/components/Points/Points.base.svelte
function bO(e, t) {
	A(t, !0);
	let n = Y(t, "r", 3, 5), r = /* @__PURE__ */ q(t, xO), i = new vO(() => ({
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
	var o = V(), s = L(o), c = (e) => {
		var n = V();
		U(L(n), () => t.children, () => ({ points: i.points })), H(e, n);
	}, l = (e) => {
		var n = V();
		Ps(L(n), 17, () => i.points, Os, (e, n) => {
			var o = V(), s = L(o);
			{
				let e = /* @__PURE__ */ N(() => t.fill ?? i.series?.color ?? (i.ctx.config.c ? i.ctx.cGet(I(n).data) : null)), o = /* @__PURE__ */ N(() => t.opacity ?? a(I(n).data)), c = /* @__PURE__ */ N(() => sv(r, "lc-point"));
				K(s, () => t.Circle, (r, a) => {
					a(r, J({
						get cx() {
							return I(n).x;
						},
						get cy() {
							return I(n).y;
						},
						get r() {
							return I(n).r;
						},
						get z() {
							return I(n).z;
						},
						get fill() {
							return I(e);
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
							return I(o);
						}
					}, () => i.series?.props, () => I(c)));
				});
			}
			H(e, o);
		}), H(e, n);
	};
	W(s, (e) => {
		t.children ? e(c) : e(l, -1);
	}), H(e, o), j();
}
var xO, SO = t((() => {
	z(), B(), X(), cv(), yO(), xO = /* @__PURE__ */ new Set([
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
	let n = /* @__PURE__ */ q(t, wO);
	bO(e, J({ get Circle() {
		return fT;
	} }, () => n));
}
var wO, TO = t((() => {
	z(), B(), X(), SO(), hT(), wO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Points/Points.canvas.svelte
function EO(e, t) {
	let n = /* @__PURE__ */ q(t, DO);
	bO(e, J({ get Circle() {
		return ET;
	} }, () => n));
}
var DO, OO = t((() => {
	z(), B(), X(), SO(), OT(), DO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Points/Points.html.svelte
function kO(e, t) {
	let n = /* @__PURE__ */ q(t, AO);
	bO(e, J({ get Circle() {
		return UT;
	} }, () => n));
}
var AO, jO = t((() => {
	z(), B(), X(), SO(), qT(), AO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), MO = /* @__PURE__ */ n({ default: () => NO });
function NO(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, PO);
	var i = V(), a = L(i), o = (e) => {
		CO(e, J(() => r));
	}, s = (e) => {
		EO(e, J(() => r));
	}, c = (e) => {
		kO(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
var PO, FO = t((() => {
	z(), B(), X(), R1(), TO(), OO(), jO(), PO = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), IO, LO = t((() => {
	X(), C4(), hm(), n1(), g1(), gw(), Ty(), D1(), jD(), qw(), yE(), IO = class {
		#e = () => ({});
		ctx = x1();
		constructor(e) {
			this.#e = e, this.ctx.registerComponent({
				name: "Labels",
				kind: "composite-mark"
			});
		}
		#t = /* @__PURE__ */ N(() => DD(this.ctx, () => ({
			x: this.#e().x,
			y: this.#e().y
		})));
		get getDimensions() {
			return I(this.#t);
		}
		set getDimensions(e) {
			F(this.#t, e);
		}
		#n = /* @__PURE__ */ N(() => {
			let e = this.#e().seriesKey;
			return e ? this.ctx.series.series.find((t) => t.key === e) : void 0;
		});
		get series() {
			return I(this.#n);
		}
		set series(e) {
			F(this.#n, e);
		}
		#r = /* @__PURE__ */ N(() => this.#e().opacity ?? (this.series?.key == null || this.ctx.series.visibleSeries.length <= 1 || this.ctx.series.isHighlighted(this.series.key, !0) ? 1 : .1));
		get derivedOpacity() {
			return I(this.#r);
		}
		set derivedOpacity(e) {
			F(this.#r, e);
		}
		getTextProps(e, t, n) {
			let r = this.#e(), i = r.placement ?? "outside", a = r.offset ?? (i === "center" || i === "middle" ? 0 : 4), o = i1(this.ctx.yScale) ? e.xValue : e.yValue, s = e.edgeIndex == null ? o < 0 : e.edgeIndex === 0, c = typeof r.fill == "function" ? Y_(r.fill)(e.data) : r.fill, l = tm(r.value ? Y_(r.value)(e.data) : i1(this.ctx.yScale) ? e.xValue : e.yValue, r.format ?? (r.value ? void 0 : i1(this.ctx.yScale) ? this.ctx.xScale.tickFormat?.() : this.ctx.yScale.tickFormat?.())), u;
			if (i1(this.ctx.yScale)) {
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
				let r = (e) => i1(this.ctx.yScale) ? e.xValue : e.yValue, i = r(e), o = n > 0 ? r(t[n - 1]) : i, s = n < t.length - 1 ? r(t[n + 1]) : i, c = Math.abs(o - i) < a, l = Math.abs(i - s) < a, d = o <= i && i >= s || c && l, f = o >= i && i <= s || c && l, p = !d && !f && o < i, m = !d && !f && o >= i, h = (e.r ?? 0) + a;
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
				let c = s.cellPolygon(n), l = c ? K8(c) : [e.x, e.y], u = c ? Math.abs(G8(c)) : 0, d = t.value ? Y_(t.value)(e.data) : i1(this.ctx.yScale) ? e.xValue : e.yValue, f = String(tm(d, t.format)), p = typeof t.fill == "function" ? Y_(t.fill)(e.data) : t.fill;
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
		let o = e.value ? Y_(e.value)(n) : r, s = String(e.format ? tm(o, e.format) : o), c = typeof e.fill == "function" ? Y_(e.fill)(n) : e.fill, { width: l, height: u } = _y(s, 0, 0, {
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
	let t = e.flatMap((e) => e[0] ?? []), [n, r] = Ml(t, (e) => e[0]), [i, a] = Ml(t, (e) => e[1]);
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
		return [...Rl(t(n), e.c)].map(([t, n]) => ({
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
	uu(), hm(), n1(), l9(), ZO(), Ty(), ik = /* @__PURE__ */ new Set([
		"Feature",
		"Polygon",
		"MultiPolygon",
		"GeometryCollection"
	]);
}));
// node_modules/layerchart/dist/components/Labels/Labels.base.svelte
function ok(e, t) {
	A(t, !0);
	let n = Y(t, "placement", 3, "outside"), r = Y(t, "offset", 19, () => n() === "center" || n() === "middle" ? 0 : 4), i = Y(t, "key", 3, (e, t) => t), a = /* @__PURE__ */ q(t, sk), o = /* @__PURE__ */ N(() => typeof t.links == "object" ? t.links : {}), s = O1(), c = i0(), l = /* @__PURE__ */ new Map();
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
	})), f = /* @__PURE__ */ N(() => t.fontSize == null ? void 0 : `--labels-font-size: ${Hw(t.fontSize)}px`), p = /* @__PURE__ */ N(() => {
		if (t.layout === "shape") return _w(), d.ctx.containerWidth, hy(d.ctx.containerRef, G("lc-text", "lc-labels-text", typeof t.class == "string" ? t.class : void 0), void 0, I(f));
	});
	var m = V();
	K(L(m), () => t.Group, (e, r) => {
		r(e, {
			class: "lc-labels-g",
			get opacity() {
				return d.derivedOpacity;
			},
			get style() {
				return I(f);
			},
			children: (e, r) => {
				var f = V(), m = L(f), h = (e) => {
					var n = V();
					ls(L(n), () => Promise.resolve().then(() => (ak(), QO)), null, (e, n) => {
						var r = /* @__PURE__ */ N(() => {
							var { getShapeLabels: e } = I(n);
							return { getShapeLabels: e };
						}), o = /* @__PURE__ */ N(() => I(r).getShapeLabels);
						let u = /* @__PURE__ */ N(() => I(o)({
							ctx: d.ctx,
							projection: s.projection,
							markData: c,
							data: t.data,
							seriesKey: t.seriesKey,
							value: t.value,
							format: t.format,
							fill: t.fill,
							fontSize: Hw(t.fontSize ?? 12),
							style: I(p),
							previous: l
						}));
						var f = V();
						Ps(L(f), 19, () => I(u), (e, t) => i()(e.data, t), (e, n) => {
							var r = V(), i = L(r), o = (e) => {
								let r = /* @__PURE__ */ N(() => ({
									value: I(n).value,
									fill: I(n).fill,
									x: I(n).x,
									y: I(n).y,
									textAnchor: "middle",
									verticalAnchor: "middle"
								})), i = /* @__PURE__ */ N(() => sv(I(r), "lc-labels-text"));
								var o = V(), s = L(o), c = (e) => {
									let r = /* @__PURE__ */ N(() => ({
										x: I(n).x,
										y: I(n).y,
										r: 0,
										xValue: void 0,
										yValue: void 0,
										data: I(n).data
									}));
									var a = V();
									U(L(a), () => t.children, () => ({
										data: I(r),
										textProps: I(i)
									})), H(e, a);
								}, l = (e) => {
									var n = V(), o = L(n);
									{
										let e = /* @__PURE__ */ N(() => sv(I(r), "lc-labels-text", t.class ?? ""));
										K(o, () => t.Text, (t, n) => {
											n(t, J({ "data-layout": "shape" }, () => I(i), () => a, () => I(e)));
										});
									}
									H(e, n);
								};
								W(s, (e) => {
									t.children ? e(c) : e(l, -1);
								}), H(e, o);
							}, s = /* @__PURE__ */ N(() => Number.isFinite(I(n).x) && (I(n).fits || !t.occlude));
							W(i, (e) => {
								I(s) && e(o);
							}), H(e, r);
						}), H(e, f);
					}), H(e, n);
				}, g = (e) => {
					var r = V(), s = L(r);
					{
						let e = (e, r) => {
							let s = () => (r?.()).points;
							var c = V(), l = L(c), f = (e) => {
								let n = /* @__PURE__ */ N(() => d.getVoronoiLabels(s()));
								var r = V();
								Ps(L(r), 19, s, (e, t) => i()(e.data, t), (e, r, i) => {
									let s = /* @__PURE__ */ N(() => I(n)[I(i)]);
									var c = V(), l = L(c), d = (e) => {
										let n = /* @__PURE__ */ N(() => sv(I(s).textProps, "lc-labels-text"));
										var i = V(), c = L(i), l = (e) => {
											var i = V();
											U(L(i), () => t.children, () => ({
												data: I(r),
												textProps: I(n),
												link: I(s).link
											})), H(e, i);
										}, d = (e) => {
											var i = ck(), c = L(i), l = (e) => {
												var n = V(), r = L(n);
												{
													let e = /* @__PURE__ */ N(() => G("lc-labels-link", typeof I(o).class == "string" ? I(o).class : void 0));
													K(r, () => t.Link, (t, n) => {
														n(t, J({
															get x1() {
																return I(s).link.x1;
															},
															get y1() {
																return I(s).link.y1;
															},
															get x2() {
																return I(s).link.x2;
															},
															get y2() {
																return I(s).link.y2;
															},
															type: "straight"
														}, () => I(o), { get class() {
															return I(e);
														} }));
													});
												}
												H(e, n);
											};
											W(c, (e) => {
												I(s).link && t.Link && e(l);
											});
											var d = R(c, 2);
											{
												let e = /* @__PURE__ */ N(() => u(I(r))), i = /* @__PURE__ */ N(() => sv(I(s).textProps, "lc-labels-text", t.class ?? ""));
												K(d, () => t.Text, (t, r) => {
													r(t, J(() => I(n), () => a, { get z() {
														return I(e);
													} }, () => I(i)));
												});
											}
											H(e, i);
										};
										W(c, (e) => {
											t.children ? e(l) : e(d, -1);
										}), H(e, i);
									};
									W(l, (e) => {
										I(s).visible && e(d);
									}), H(e, c);
								}), H(e, r);
							}, p = (e) => {
								var r = V();
								Ps(L(r), 19, s, (e, t) => i()(e.data, t), (e, r, i) => {
									let o = /* @__PURE__ */ N(() => d.getTextProps(I(r), s(), I(i))), c = /* @__PURE__ */ N(() => sv(I(o), "lc-labels-text"));
									var l = V(), f = L(l), p = (e) => {
										var n = V();
										U(L(n), () => t.children, () => ({
											data: I(r),
											textProps: I(c)
										})), H(e, n);
									}, m = (e) => {
										var i = V(), s = L(i);
										{
											let e = /* @__PURE__ */ N(() => u(I(r))), i = /* @__PURE__ */ N(() => sv(I(o), "lc-labels-text", t.class ?? ""));
											K(s, () => t.Text, (t, r) => {
												r(t, J({ get "data-placement"() {
													return n();
												} }, () => I(c), () => a, { get z() {
													return I(e);
												} }, () => I(i)));
											});
										}
										H(e, i);
									};
									W(f, (e) => {
										t.children ? e(p) : e(m, -1);
									}), H(e, l);
								}), H(e, r);
							};
							W(l, (e) => {
								t.layout === "voronoi" ? e(f) : e(p, -1);
							}), H(e, c);
						};
						K(s, () => t.Points, (n, r) => {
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
					H(e, r);
				};
				W(m, (e) => {
					t.layout === "shape" ? e(h) : e(g, -1);
				}), H(e, f);
			},
			$$slots: { default: !0 }
		});
	}), H(e, m), j();
}
var sk, ck, lk = t((() => {
	z(), B(), X(), ys(), c0(), N1(), cv(), bw(), Ty(), LO(), qw(), sk = /* @__PURE__ */ new Set([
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
	]), ck = /* @__PURE__ */ wo("<!> <!>", 1);
}));
// node_modules/layerchart/dist/components/Labels/Labels.svg.svelte
function uk(e, t) {
	let n = /* @__PURE__ */ q(t, dk);
	ok(e, J({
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
	z(), B(), X(), lk(), rT(), I0(), TO(), KE(), dk = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Labels/Labels.canvas.svelte
function pk(e, t) {
	let n = /* @__PURE__ */ q(t, mk);
	ok(e, J({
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
	z(), B(), X(), lk(), TT(), z0(), OO(), QE(), mk = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Labels/Labels.html.svelte
function gk(e, t) {
	let n = /* @__PURE__ */ q(t, _k);
	ok(e, J({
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
	z(), B(), X(), lk(), HT(), U0(), jO(), _k = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), yk = /* @__PURE__ */ n({ default: () => bk });
function bk(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, xk);
	var i = V(), a = L(i), o = (e) => {
		uk(e, J(() => r));
	}, s = (e) => {
		pk(e, J(() => r));
	}, c = (e) => {
		gk(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
var xk, Sk = t((() => {
	z(), B(), X(), R1(), fk(), hk(), vk(), xk = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/ColorRamp.svelte
function Ck(e, t) {
	A(t, !0);
	let n = Y(t, "steps", 3, 10), r = Y(t, "height", 3, "20px"), i = Y(t, "width", 3, "100%"), a = Y(t, "ref", 15), o = /* @__PURE__ */ q(t, wk), s = /* @__PURE__ */ P(void 0);
	ur(() => {
		a(I(s));
	});
	let c = /* @__PURE__ */ P("");
	cr(() => {
		let e = document.createElement("canvas");
		e.width = n(), e.height = 1;
		let r = e.getContext("2d");
		for (let e = 0; e < n(); ++e) t.interpolator && (r.fillStyle = t.interpolator(e / (n() - 1))), r.fillRect(e, 0, 1, 1);
		F(c, e.toDataURL(), !0);
	});
	var l = Tk();
	kc(l, (e) => ({
		href: I(c),
		preserveAspectRatio: "none",
		height: r(),
		width: i(),
		...e
	}), [() => sv(o, "lc-color-ramp")]), tl(l, (e) => F(s, e), () => I(s)), H(e, l), j();
}
var wk, Tk, Ek = t((() => {
	z(), B(), cv(), X(), wk = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy",
		"interpolator",
		"steps",
		"height",
		"width",
		"ref"
	]), Tk = /* @__PURE__ */ Eo("<image></image>");
})), Dk = /* @__PURE__ */ n({ default: () => Ok });
function Ok(e, t) {
	A(t, !0);
	let n = Y(t, "title", 3, ""), r = Y(t, "width", 3, 320), i = Y(t, "height", 3, 10), a = Y(t, "ticks", 19, () => r() / 64), o = Y(t, "tickFontSize", 3, 10), s = Y(t, "tickLength", 3, 4), c = Y(t, "orientation", 3, "horizontal"), l = Y(t, "classes", 19, () => ({})), u = Y(t, "ref", 15), d = /* @__PURE__ */ q(t, kk), f = /* @__PURE__ */ P(void 0);
	ur(() => {
		u(I(f));
	});
	let p = x1(), m = /* @__PURE__ */ N(() => {
		if (!p.series) return !1;
		let e = p.series.series ?? [];
		return !p.cGroups && e.length > 0 && !p.series.isDefaultSeries && e.some((e) => e.color);
	}), h = /* @__PURE__ */ N(() => I(m) ? null : t.scale ?? p.cScale), g = /* @__PURE__ */ N(() => {
		if (!I(m) || !p.series) return null;
		let e = p.series.series ?? [];
		return e.length === 0 ? null : e.filter((e) => e && e.key).map((e) => {
			let t = e.label ?? e.key;
			return typeof t != "string" && (t = String(e.key)), {
				key: e.key,
				label: t,
				color: e.color ?? "currentColor"
			};
		});
	}), _ = /* @__PURE__ */ N(() => {
		if (!I(h)) return {
			xScale: void 0,
			interpolator: void 0,
			swatches: void 0,
			tickLabelOffset: 0,
			tickLine: !0,
			tickLength: s(),
			tickFormat: t.tickFormat,
			tickValues: t.tickValues
		};
		if (I(h).interpolate) {
			let e = Math.min(I(h).domain().length, I(h).range().length), n = I(h).copy().rangeRound?.(eg(Jh(0, r()), e));
			return {
				xScale: n,
				interpolator: I(h).copy().domain(eg(Jh(0, 1), e)),
				tickFormat: t.tickFormat ?? n?.tickFormat?.(),
				tickLabelOffset: 0,
				tickLine: !0,
				tickValues: t.tickValues,
				tickLength: s(),
				swatches: void 0
			};
		}
		if (I(h).interpolator) {
			let e = Object.assign(I(h).copy().interpolator(Yh(0, r())), { range() {
				return [0, r()];
			} }), n = I(h).interpolator(), i = t.tickValues;
			if (!e.ticks && i === void 0) {
				let e = Math.round(a() + 1);
				i = eu(e).map((t) => Zl(I(h).domain(), t / (e - 1)));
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
		if (I(h).invertExtent) {
			let e = I(h).thresholds ? I(h).thresholds() : I(h).quantiles ? I(h).quantiles() : I(h).domain(), n = qg().domain([-1, I(h).range().length - 1]).rangeRound([0, r()]);
			return {
				xScale: n,
				swatches: I(h).range().map((e, t) => ({
					x: n(t - 1),
					y: 0,
					width: n(t) - n(t - 1),
					height: i(),
					fill: e
				})),
				tickValues: eu(e.length),
				tickFormat: (n) => {
					let r = e[n];
					return t.tickFormat ? tm(r, t.tickFormat) : r;
				},
				tickLabelOffset: 0,
				tickLine: !0,
				tickLength: s(),
				interpolator: void 0,
				thresholds: e
			};
		}
		{
			let e = Pg().domain(I(h).domain()).rangeRound([0, r()]), n = I(h).domain().map((t) => ({
				x: e(t),
				y: 0,
				width: Math.max(0, e.bandwidth() - 1),
				height: i(),
				fill: I(h)(t)
			})), a = I(h).domain(), o = e.bandwidth() / 2;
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
	}), v = /* @__PURE__ */ N(() => !!I(h) && !I(h).interpolate && !I(h).interpolator && !I(h).invertExtent), y = /* @__PURE__ */ N(() => t.variant ?? (I(g) || I(v) ? "swatches" : "ramp")), b = /* @__PURE__ */ N(() => t.selected ?? p.series?.selectedKeys?.current ?? []), x = /* @__PURE__ */ N(() => {
		if (I(y) !== "ramp" || !I(h)) return null;
		let e = t.value;
		if (e == null) {
			let t = p.tooltip?.data;
			if (t == null) return null;
			e = p.c?.(t);
		}
		if (e == null) return null;
		if (I(h).invertExtent) {
			let t = I(h).range().indexOf(I(h)(e));
			if (t < 0) return null;
			let n = I(_).xScale?.(t - 1), r = I(_).xScale?.(t);
			return typeof n != "number" || typeof r != "number" ? null : (n + r) / 2;
		}
		let n = I(_).xScale?.(e);
		return typeof n != "number" || !Number.isFinite(n) ? null : n + I(_).tickLabelOffset;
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
			selected: I(b).length === 0 || I(b).includes(e)
		};
	}
	let C = /* @__PURE__ */ N(() => {
		if (I(g)) return I(g).map((e) => S(e.key, e.label, e.color));
		if (I(h) && I(_).thresholds) {
			let e = I(h), n = I(_).thresholds, r = e.domain(), i = !!(e.thresholds || e.quantiles), a = (e) => t.tickFormat ? tm(e, b1(t.tickFormat)) : e, o = e.range();
			return o.map((e, t) => {
				let s = t > 0 ? n[t - 1] : i ? ql(r) : void 0, c = t < o.length - 1 ? n[t] : i ? Kl(r) : void 0, l = s == null ? `< ${a(c)}` : c == null ? `≥ ${a(s)}` : `${a(s)}–${a(c)}`;
				return S(String(t), l, e);
			});
		}
		return (I(_).tickValues ?? I(_).xScale?.ticks?.(a()) ?? []).map((e) => ({
			value: e,
			label: t.tickFormat ? tm(e, b1(t.tickFormat)) : e,
			color: I(h)?.(e) ?? "",
			onclick: (t) => p.series?.selectedKeys?.toggle?.(e),
			onpointerenter: (t) => {
				p.series.highlightKey = e;
			},
			onpointerleave: (e) => {
				p.series.highlightKey = null;
			},
			selected: I(b).length === 0 || I(b).includes(e)
		}));
	});
	var w = Lk();
	kc(w, (e) => ({
		...d,
		"data-placement": t.placement,
		class: e
	}), [() => G("lc-legend-container", t.class, l().root)], void 0, void 0, "svelte-1odwfni");
	var T = ta(w), E = na(T, !0), D = R(T, 2), O = (e) => {
		var n = V(), r = L(n);
		{
			let e = /* @__PURE__ */ N(() => ({
				values: I(_).tickValues ?? I(_).xScale?.ticks?.(a()) ?? [],
				scale: I(h),
				seriesItems: I(g)
			}));
			U(r, () => t.children, () => I(e));
		}
		H(e, n);
	}, k = (e) => {
		let n = /* @__PURE__ */ N(() => 6), c = /* @__PURE__ */ N(() => i() + s() + o()), u = /* @__PURE__ */ N(() => I(_).thresholds ? I(_).tickValues : void 0), d = /* @__PURE__ */ N(() => I(c));
		var f = Pk(), p = ta(f), m = ta(p), h = (e) => {
			Ck(e, {
				get width() {
					return r();
				},
				get height() {
					return i();
				},
				get interpolator() {
					return I(_).interpolator;
				},
				class: "lc-legend-color-ramp"
			});
		}, g = (e) => {
			var t = V();
			Ps(L(t), 17, () => I(_).swatches, Os, (e, t) => {
				var n = Ak();
				kc(n, (e) => ({ ...e }), [() => sv(I(t), "lc-legend-ramp-swatch")], void 0, void 0, "svelte-1odwfni"), H(e, n);
			}), H(e, t);
		};
		W(m, (e) => {
			I(_).interpolator ? e(h) : I(_).swatches && e(g, 1);
		}), _e(p);
		var v = R(p);
		Ps(v, 21, () => t.tickValues ?? I(u) ?? I(_).xScale?.ticks?.(a()) ?? [], Os, (e, n) => {
			var r = Mk(), a = L(r);
			let d;
			var f = na(a, !0), p = R(a), m = (e) => {
				var t = jk();
				Dc(t, "y1", 0), gr((e, n, r) => {
					Dc(t, "x1", e), Dc(t, "x2", n), Dc(t, "y2", i() + s()), pc(t, 0, r, "svelte-1odwfni");
				}, [
					() => I(_).xScale?.(I(n)),
					() => I(_).xScale?.(I(n)),
					() => bs(G("lc-legend-tick-line", l().tick))
				]), H(e, t);
			};
			W(p, (e) => {
				I(_).tickLine && e(m);
			}), gr((e, t, n) => {
				Dc(a, "x", e), Dc(a, "y", I(c)), pc(a, 0, t, "svelte-1odwfni"), d = gc(a, "", d, { "font-size": o() }), Io(f, n);
			}, [
				() => I(_).xScale?.(I(n)) + I(_).tickLabelOffset,
				() => bs(G("lc-legend-tick-text", l().label)),
				() => I(u) && !t.tickValues && typeof I(_).tickFormat == "function" ? I(_).tickFormat(I(n)) : t.tickFormat ? tm(I(n), b1(t.tickFormat)) : I(n)
			]), H(e, r);
		}), _e(v);
		var y = R(v), b = (e) => {
			var t = Nk();
			gr((e) => {
				Dc(t, "d", `M${I(x) - 4},${i() + I(n) + 1} L${I(x) + 4},${i() + I(n) + 1} L${I(x) ?? ""},${i() ?? ""} Z`), pc(t, 0, e, "svelte-1odwfni");
			}, [() => bs(G("lc-legend-indicator"))]), H(e, t);
		};
		W(y, (e) => {
			I(x) != null && e(b);
		}), _e(f), gr((e) => {
			Dc(f, "width", r()), Dc(f, "height", I(d)), Dc(f, "viewBox", `0 0 ${r() ?? ""} ${I(d) ?? ""}`), pc(f, 0, e, "svelte-1odwfni");
		}, [() => bs(G("lc-legend-ramp-svg"))]), H(e, f);
	}, ee = (e) => {
		var n = Ik();
		Ps(n, 21, () => I(C), Os, (e, n) => {
			var r = Fk();
			let i;
			var a = ta(r);
			let o;
			var s = R(a, 2), c = na(s, !0);
			_e(r), gr((e, t, l, u) => {
				pc(r, 1, e, "svelte-1odwfni"), i = gc(r, "", i, { opacity: t }), pc(a, 1, l, "svelte-1odwfni"), o = gc(a, "", o, { "background-color": I(n).color }), pc(s, 1, u, "svelte-1odwfni"), Io(c, I(n).label);
			}, [
				() => bs(G("lc-legend-swatch-button", t1(l()?.item, I(n)))),
				() => I(b).length === 0 || I(b).includes(I(n).value) ? 1 : .3,
				() => bs(G("lc-legend-swatch", l().swatch)),
				() => bs(G("lc-legend-swatch-label", l().label))
			]), oo("click", r, (e) => t.onclick?.(e, I(n)) ?? I(n).onclick?.(e)), ao("pointerenter", r, (e) => t.onpointerenter?.(e, I(n)) ?? I(n).onpointerenter?.(e)), ao("pointerleave", r, (e) => t.onpointerleave?.(e, I(n)) ?? I(n).onpointerleave?.(e)), H(e, r);
		}), _e(n), gr((e) => {
			pc(n, 1, e, "svelte-1odwfni"), Dc(n, "data-orientation", c());
		}, [() => bs(G("lc-legend-swatch-group", l().items))]), H(e, n);
	};
	W(D, (e) => {
		t.children ? e(O) : I(y) === "ramp" ? e(k, 1) : I(y) === "swatches" && e(ee, 2);
	}), _e(w), tl(w, (e) => F(f, e), () => I(f)), gr((e) => {
		pc(T, 1, e, "svelte-1odwfni"), Io(E, n());
	}, [() => bs(G("lc-legend-title", l().title))]), H(e, w), j();
}
var kk, Ak, jk, Mk, Nk, Pk, Fk, Ik, Lk, Rk = t((() => {
	z(), B(), X(), s_(), og(), uu(), hm(), Ek(), ys(), D1(), cv(), n1(), kk = /* @__PURE__ */ new Set([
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
	]), Ak = /* @__PURE__ */ Eo("<rect></rect>"), jk = /* @__PURE__ */ Eo("<line></line>"), Mk = /* @__PURE__ */ Eo("<text text-anchor=\"middle\"> </text><!>", 1), Nk = /* @__PURE__ */ Eo("<path></path>"), Pk = /* @__PURE__ */ Eo("<svg><g class=\"lc-legend-ramp-g\"><!></g><g class=\"lc-legend-tick-group\"></g><!></svg>"), Fk = /* @__PURE__ */ wo("<button type=\"button\"><div></div> <div> </div></button>"), Ik = /* @__PURE__ */ wo("<div></div>"), Lk = /* @__PURE__ */ wo("<div><div> </div> <!></div>"), so(["click"]);
})), zk = /* @__PURE__ */ n({ default: () => Bk });
function Bk(e, t) {
	A(t, !0);
	let n = {
		Root: MS,
		Header: uS,
		List: bS,
		Item: hS,
		Separator: wS
	}, r = Y(t, "canHaveTotal", 3, !1), i = x1(), a = /* @__PURE__ */ N(() => i.tooltip.series.filter((e) => e.visible));
	function o(e) {
		if (i.facetBand) return i.facet.panels.find((t) => t.has(e))?.data ?? [e];
		let t = i.props.x1 == null ? i.props.y1 == null ? i.cKey(e) == null ? null : i.valueAxis === "y" ? i.x : i.y : i.y : i.x;
		if (!t) return [e];
		let n = t(e);
		return (i.facet.enabled ? i.facet.panels.find((t) => t.has(e))?.data ?? X_(i.data) : X_(i.data)).filter((e) => Q_(t(e), n));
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
		return (t.length === 1 && e === i.tooltip.data ? I(a) : I(a).map((e) => {
			let n = e.config, r = Y_(n?.value ?? (n?.data ? i.props.y ?? i.props.x : n?.key)), a = t.find((e) => r(e) != null);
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
	let c = /* @__PURE__ */ N(() => Xy(i.tooltip.mode)), l = /* @__PURE__ */ N(() => I(c) ? i.tooltip.series.find((e) => e.key === i.tooltip.data?.seriesKey) ?? i.tooltip.series[0] : null);
	function u(e) {
		if (e) return i.facetBand ? i.facet.tooltipLabel(e) : i.valueAxis === "y" ? i.x(e) : i.y(e);
	}
	function d(e) {
		if (e && !i.facetBand && i.facet.enabled) return i.facet.tooltipLabel(e);
	}
	function f(e) {
		let n = d(e);
		return n == null ? void 0 : `${n} · ${tm(u(e), t.tooltipProps?.header?.format)}`;
	}
	function p(e) {
		return e ? i.series.isHighlighted(e, !0) : void 0;
	}
	function m(e) {
		return i.cKey(e) ?? I(l)?.key ?? null;
	}
	var h = V(), g = L(h);
	{
		let e = (e, a) => {
			let o = () => (a?.()).data;
			var d = V(), h = L(d), g = (e) => {
				var r = Hk(), a = L(r), s = (e) => {
					var r = V(), i = L(r);
					{
						let e = /* @__PURE__ */ N(() => I(l).label ?? I(l).key);
						K(i, () => n.Header, (n, r) => {
							r(n, J({
								get value() {
									return I(e);
								},
								get color() {
									return I(l).color;
								}
							}, () => t.tooltipProps?.header));
						});
					}
					H(e, r);
				};
				W(a, (e) => {
					I(l) && I(l).key !== "default" && e(s);
				}), K(R(a, 2), () => n.List, (e, r) => {
					r(e, J(() => t.tooltipProps?.list, {
						children: (e, r) => {
							var a = Vk(), s = L(a);
							{
								let e = /* @__PURE__ */ N(() => typeof i.config.x == "string" ? i.config.x : "x"), r = /* @__PURE__ */ N(() => i.x(o())), a = /* @__PURE__ */ N(() => p(m(o())));
								K(s, () => n.Item, (n, s) => {
									s(n, J({
										get label() {
											return I(e);
										},
										get value() {
											return I(r);
										},
										get "data-highlighted"() {
											return I(a);
										},
										get format() {
											return tm;
										},
										onpointerenter: () => i.series.highlightKey = m(o()),
										onpointerleave: () => i.series.highlightKey = null
									}, () => t.tooltipProps?.item));
								});
							}
							var c = R(s, 2);
							{
								let e = /* @__PURE__ */ N(() => typeof i.config.y == "string" ? i.config.y : "y"), r = /* @__PURE__ */ N(() => i.y(o())), a = /* @__PURE__ */ N(() => p(m(o())));
								K(c, () => n.Item, (n, s) => {
									s(n, J({
										get label() {
											return I(e);
										},
										get value() {
											return I(r);
										},
										get "data-highlighted"() {
											return I(a);
										},
										get format() {
											return tm;
										},
										onpointerenter: () => i.series.highlightKey = m(o()),
										onpointerleave: () => i.series.highlightKey = null
									}, () => t.tooltipProps?.item));
								});
							}
							var l = R(c, 2), u = (e) => {
								var r = V(), a = L(r);
								{
									let e = /* @__PURE__ */ N(() => typeof i.config.r == "string" ? i.config.r : "r"), r = /* @__PURE__ */ N(() => i.r(o())), s = /* @__PURE__ */ N(() => p(m(o())));
									K(a, () => n.Item, (n, a) => {
										a(n, J({
											get label() {
												return I(e);
											},
											get value() {
												return I(r);
											},
											get "data-highlighted"() {
												return I(s);
											},
											get format() {
												return tm;
											},
											onpointerenter: () => i.series.highlightKey = m(o()),
											onpointerleave: () => i.series.highlightKey = null
										}, () => t.tooltipProps?.item));
									});
								}
								H(e, r);
							};
							W(l, (e) => {
								i.config.r && e(u);
							}), H(e, a);
						},
						$$slots: { default: !0 }
					}));
				}), H(e, r);
			}, _ = (e) => {
				let i = /* @__PURE__ */ N(() => f(o()));
				var a = Hk(), c = L(a), l = (e) => {
					var r = V();
					K(L(r), () => n.Header, (e, n) => {
						n(e, J(() => t.tooltipProps?.header, {
							get value() {
								return I(i);
							},
							format: void 0
						}));
					}), H(e, r);
				}, d = (e) => {
					var r = V(), i = L(r);
					{
						let e = /* @__PURE__ */ N(() => u(o()));
						K(i, () => n.Header, (n, r) => {
							r(n, J({
								get value() {
									return I(e);
								},
								get format() {
									return tm;
								}
							}, () => t.tooltipProps?.header));
						});
					}
					H(e, r);
				};
				W(c, (e) => {
					I(i) == null ? e(d, -1) : e(l);
				}), K(R(c, 2), () => n.List, (e, i) => {
					i(e, J(() => t.tooltipProps?.list, {
						children: (e, i) => {
							var a = Hk(), c = L(a);
							Ps(c, 19, () => s(o()), (e, t) => e.key ?? t, (e, r) => {
								var i = V(), a = L(i);
								{
									let e = /* @__PURE__ */ N(() => I(r).seriesKey ?? void 0);
									K(a, () => n.Item, (n, i) => {
										i(n, J({
											get seriesKey() {
												return I(e);
											},
											get label() {
												return I(r).label;
											},
											get value() {
												return I(r).value;
											},
											get color() {
												return I(r).color;
											},
											get format() {
												return tm;
											},
											valueAlign: "right"
										}, () => t.tooltipProps?.item));
									});
								}
								H(e, i);
							});
							var l = R(c, 2), u = (e) => {
								var r = Hk(), i = L(r);
								K(i, () => n.Separator, (e, n) => {
									n(e, J(() => t.tooltipProps?.separator, { children: void 0 }));
								});
								var a = R(i, 2);
								{
									let e = /* @__PURE__ */ N(() => tu(s(o()), (e) => e.value ?? 0));
									K(a, () => n.Item, (n, r) => {
										r(n, J({
											label: "total",
											get value() {
												return I(e);
											},
											format: "integer",
											valueAlign: "right"
										}, () => t.tooltipProps?.item));
									});
								}
								H(e, r);
							}, d = /* @__PURE__ */ N(() => r() && s(o()).length > 1 && !t.tooltipProps?.hideTotal);
							W(l, (e) => {
								I(d) && e(u);
							}), H(e, a);
						},
						$$slots: { default: !0 }
					}));
				}), H(e, a);
			};
			W(h, (e) => {
				I(c) ? e(g) : e(_, -1);
			}), H(e, d);
		};
		K(g, () => n.Root, (n, r) => {
			r(n, J({ get context() {
				return i;
			} }, () => t.tooltipProps?.root, {
				children: e,
				$$slots: { default: !0 }
			}));
		});
	}
	H(e, h), j();
}
var Vk, Hk, Uk = t((() => {
	z(), B(), X(), uu(), D1(), n1(), s2(), FS(), mS(), CS(), yS(), DS(), hm(), Vk = /* @__PURE__ */ wo("<!> <!> <!>", 1), Hk = /* @__PURE__ */ wo("<!> <!>", 1);
}));
z(), B(), X(), D1(), n1();
var Wk = /* @__PURE__ */ wo("<!> <!> <!> <!>", 1), Gk = /* @__PURE__ */ wo("<!> <!>", 1), Kk = /* @__PURE__ */ wo("<!> <!> <!>", 1), qk = /* @__PURE__ */ wo("<!> <!> <!> <!> <!>", 1);
function Jk(e, t) {
	A(t, !0);
	let n = x1(), r = f2(), i = Y(t, "props", 19, () => ({})), a = Y(t, "grid", 3, !0), o = Y(t, "axis", 3, !0), s = Y(t, "rule", 3, !0), c = Y(t, "points", 3, !1), l = Y(t, "labels", 3, !1), u = Y(t, "highlight", 3, !0), d = Y(t, "annotations", 19, () => []), f = /* @__PURE__ */ N(() => ({ context: n })), p = /* @__PURE__ */ N(() => r.layer);
	var m = V(), h = L(m), g = (e) => {
		var n = V();
		U(L(n), () => t.children, () => I(f)), H(e, n);
	}, _ = (e) => {
		var m = qk(), h = L(m);
		U(h, () => t.belowContext ?? He, () => I(f));
		var g = R(h, 2);
		{
			let e = (e, r) => {
				let f = () => (r?.()).facet, p = /* @__PURE__ */ N(() => ({
					context: n,
					facet: f()
				}));
				var m = qk(), h = L(m);
				tE(h, {});
				var g = R(h, 2), _ = (e) => {
					var t = V();
					U(L(t), a, () => I(p)), H(e, t);
				}, v = (e) => {
					var r = V(), o = L(r);
					{
						let e = /* @__PURE__ */ N(() => n.valueAxis === "x" || n.radial), r = /* @__PURE__ */ N(() => n.valueAxis === "y" || n.radial), s = /* @__PURE__ */ N(() => e1(a()));
						K(o, () => t.Grid, (t, n) => {
							n(t, J({
								get x() {
									return I(e);
								},
								get y() {
									return I(r);
								}
							}, () => I(s), () => i().grid));
						});
					}
					H(e, r);
				};
				W(g, (e) => {
					typeof a() == "function" ? e(_) : a() && e(v, 1);
				});
				var y = R(g, 2);
				{
					let e = /* @__PURE__ */ N(() => !n.props.brush && n.transformState?.mode !== "domain");
					K(y, () => t.ChartClipPath, (n, r) => {
						r(n, {
							get disabled() {
								return I(e);
							},
							children: (e, n) => {
								var r = Wk(), i = L(r), a = (e) => {
									var t = V();
									ls(L(t), () => Promise.resolve().then(() => (_O(), hO)), null, (e, t) => {
										var n = /* @__PURE__ */ N(() => {
											var { default: e } = I(t);
											return { ChartAnnotations: e };
										}), r = /* @__PURE__ */ N(() => I(n).ChartAnnotations), i = V();
										K(L(i), () => I(r), (e, t) => {
											t(e, {
												get annotations() {
													return d();
												},
												layer: "below"
											});
										}), H(e, i);
									}), H(e, t);
								};
								W(i, (e) => {
									d().length > 0 && e(a);
								});
								var o = R(i, 2);
								U(o, () => t.belowMarks ?? He, () => I(p));
								var s = R(o, 2);
								U(s, () => t.marks ?? He, () => I(p)), U(R(s, 2), () => t.aboveMarks ?? He, () => I(p)), H(e, r);
							},
							$$slots: { default: !0 }
						});
					});
				}
				var b = R(y, 2), x = (e) => {
					var r = Gk(), a = L(r);
					U(a, o, () => I(p));
					var c = R(a, 2), l = (e) => {
						var t = V();
						U(L(t), s, () => I(p)), H(e, t);
					}, u = (e) => {
						var r = V(), a = L(r);
						{
							let e = /* @__PURE__ */ N(() => n.valueAxis === "x" && 0), r = /* @__PURE__ */ N(() => n.valueAxis === "y" && 0), o = /* @__PURE__ */ N(() => e1(s()));
							K(a, () => t.Rule, (t, n) => {
								n(t, J({
									get x() {
										return I(e);
									},
									get y() {
										return I(r);
									}
								}, () => I(o), () => i().rule));
							});
						}
						H(e, r);
					};
					W(c, (e) => {
						typeof s() == "function" ? e(l) : s() && e(u, 1);
					}), H(e, r);
				}, S = (e) => {
					var r = Kk(), a = L(r), c = (e) => {
						var r = V(), a = L(r);
						{
							let e = /* @__PURE__ */ N(() => n.radial ? "radius" : "left"), r = /* @__PURE__ */ N(() => e1(o()));
							K(a, () => t.Axis, (t, n) => {
								n(t, J({ get placement() {
									return I(e);
								} }, () => I(r), () => i().yAxis));
							});
						}
						H(e, r);
					};
					W(a, (e) => {
						o() !== "x" && e(c);
					});
					var l = R(a, 2), u = (e) => {
						var r = V(), a = L(r);
						{
							let e = /* @__PURE__ */ N(() => n.radial ? "angle" : "bottom"), r = /* @__PURE__ */ N(() => e1(o()));
							K(a, () => t.Axis, (t, n) => {
								n(t, J({ get placement() {
									return I(e);
								} }, () => I(r), () => i().xAxis));
							});
						}
						H(e, r);
					};
					W(l, (e) => {
						o() !== "y" && e(u);
					});
					var d = R(l, 2), f = (e) => {
						var t = V();
						U(L(t), s, () => I(p)), H(e, t);
					}, m = (e) => {
						var r = V(), a = L(r);
						{
							let e = /* @__PURE__ */ N(() => n.valueAxis === "x" && 0), r = /* @__PURE__ */ N(() => n.valueAxis === "y" && 0), o = /* @__PURE__ */ N(() => e1(s()));
							K(a, () => t.Rule, (t, n) => {
								n(t, J({
									get x() {
										return I(e);
									},
									get y() {
										return I(r);
									}
								}, () => I(o), () => i().rule));
							});
						}
						H(e, r);
					};
					W(d, (e) => {
						typeof s() == "function" ? e(f) : s() && e(m, 1);
					}), H(e, r);
				};
				W(b, (e) => {
					typeof o() == "function" ? e(x) : o() && e(S, 1);
				});
				var C = R(b, 2);
				{
					let e = /* @__PURE__ */ N(() => !n.props.brush && n.transformState?.mode !== "domain");
					K(C, () => t.ChartClipPath, (r, a) => {
						a(r, {
							get disabled() {
								return I(e);
							},
							full: !0,
							children: (e, r) => {
								var a = Wk(), o = L(a), s = (e) => {
									var t = V();
									U(L(t), c, () => I(p)), H(e, t);
								}, f = (e) => {
									var t = V();
									ls(L(t), () => Promise.resolve().then(() => (FO(), MO)), null, (e, t) => {
										var r = /* @__PURE__ */ N(() => {
											var { default: e } = I(t);
											return { Points: e };
										}), a = /* @__PURE__ */ N(() => I(r).Points), o = V();
										Ps(L(o), 19, () => n.series.visibleSeries, (e) => e.key, (e, t) => {
											var n = V(), r = L(n);
											{
												let e = /* @__PURE__ */ N(() => e1(c()));
												K(r, () => I(a), (n, r) => {
													r(n, J({
														get seriesKey() {
															return I(t).key;
														},
														stroke: "var(--color-surface-100, light-dark(white, black))"
													}, () => I(e), () => i().points));
												});
											}
											H(e, n);
										}), H(e, o);
									}), H(e, t);
								};
								W(o, (e) => {
									typeof c() == "function" ? e(s) : c() && e(f, 1);
								});
								var m = R(o, 2), h = (e) => {
									var t = V();
									U(L(t), l, () => I(p)), H(e, t);
								}, g = (e) => {
									var t = V();
									ls(L(t), () => Promise.resolve().then(() => (Sk(), yk)), null, (e, t) => {
										var r = /* @__PURE__ */ N(() => {
											var { default: e } = I(t);
											return { Labels: e };
										}), a = /* @__PURE__ */ N(() => I(r).Labels);
										let o = /* @__PURE__ */ N(() => typeof l() == "object" ? l().seriesKey : void 0);
										var s = V();
										Ps(L(s), 19, () => n.series.visibleSeries.filter((e) => !I(o) || e.key === I(o)), (e) => e.key, (e, t) => {
											var n = V(), r = L(n);
											{
												let e = /* @__PURE__ */ N(() => e1(l()));
												K(r, () => I(a), (n, r) => {
													r(n, J({ get seriesKey() {
														return I(t).key;
													} }, () => I(e), () => i().labels));
												});
											}
											H(e, n);
										}), H(e, s);
									}), H(e, t);
								};
								W(m, (e) => {
									typeof l() == "function" ? e(h) : l() && e(g, 1);
								});
								var _ = R(m, 2), v = (e) => {
									var t = V();
									U(L(t), u, () => I(p)), H(e, t);
								}, y = (e) => {
									var n = V();
									K(L(n), () => t.Highlight, (e, t) => {
										t(e, J(() => typeof u() == "object" ? u() : {}, () => i().highlight));
									}), H(e, n);
								};
								W(_, (e) => {
									typeof u() == "function" ? e(v) : u() && e(y, 1);
								});
								var b = R(_, 2), x = (e) => {
									var t = V();
									ls(L(t), () => Promise.resolve().then(() => (_O(), hO)), null, (e, t) => {
										var n = /* @__PURE__ */ N(() => {
											var { default: e } = I(t);
											return { ChartAnnotations: e };
										}), r = /* @__PURE__ */ N(() => I(n).ChartAnnotations), i = V();
										K(L(i), () => I(r), (e, t) => {
											t(e, {
												get annotations() {
													return d();
												},
												layer: "above"
											});
										}), H(e, i);
									}), H(e, t);
								};
								W(b, (e) => {
									d().length > 0 && e(x);
								}), H(e, a);
							},
							$$slots: { default: !0 }
						});
					});
				}
				H(e, m);
			}, f = /* @__PURE__ */ N(() => b1(I(p) === "canvas" ? i().canvas : i().svg));
			K(g, () => t.Layer, (t, i) => {
				i(t, J({
					get type() {
						return I(p);
					},
					get center() {
						return n.radial;
					}
				}, () => I(f), {
					get debug() {
						return r.debug;
					},
					children: e,
					$$slots: { default: !0 }
				}));
			});
		}
		var _ = R(g, 2);
		U(_, () => t.aboveContext ?? He, () => I(f));
		var v = R(_, 2), y = (e) => {
			var n = V();
			U(L(n), () => t.legend, () => I(f)), H(e, n);
		}, b = (e) => {
			var n = V();
			ls(L(n), () => Promise.resolve().then(() => (Rk(), Dk)), null, (e, n) => {
				var r = /* @__PURE__ */ N(() => {
					var { default: e } = I(n);
					return { Legend: e };
				}), a = /* @__PURE__ */ N(() => I(r).Legend), o = V(), s = L(o);
				{
					let e = /* @__PURE__ */ N(() => e1(t.legend));
					K(s, () => I(a), (t, n) => {
						n(t, J({ placement: "bottom" }, () => I(e), () => i().legend));
					});
				}
				H(e, o);
			}), H(e, n);
		};
		W(v, (e) => {
			typeof t.legend == "function" ? e(y) : t.legend && e(b, 1);
		});
		var x = R(v, 2), S = (e) => {
			var n = V();
			U(L(n), () => t.tooltip, () => I(f)), H(e, n);
		}, C = (e) => {
			var t = V();
			ls(L(t), () => Promise.resolve().then(() => (Uk(), zk)), null, (e, t) => {
				var n = /* @__PURE__ */ N(() => {
					var { default: e } = I(t);
					return { DefaultTooltip: e };
				}), r = /* @__PURE__ */ N(() => I(n).DefaultTooltip), a = V();
				K(L(a), () => I(r), (e, t) => {
					t(e, {
						get tooltipProps() {
							return i().tooltip;
						},
						canHaveTotal: !0
					});
				}), H(e, a);
			}), H(e, t);
		};
		W(x, (e) => {
			typeof t.tooltip == "function" ? e(S) : t.tooltipContext && e(C, 1);
		}), H(e, m);
	};
	W(h, (e) => {
		t.children ? e(g) : e(_, -1);
	}), H(e, m), j();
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
z(), B(), X(), $o(), hm(), D1(), R1(), m0(), tv(), q7();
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
]), Qk = /* @__PURE__ */ wo("<canvas><!></canvas> <canvas></canvas> <!> ", 1);
function $k(e, t) {
	A(t, !0);
	let n = Y(t, "ref", 15), r = Y(t, "canvasContext", 15), i = Y(t, "willReadFrequently", 3, !1), a = Y(t, "debug", 3, !1), o = Y(t, "zIndex", 3, 0), s = Y(t, "pointerEvents", 3, !0), c = Y(t, "center", 3, !1), l = Y(t, "ignoreTransform", 3, !1), u = Y(t, "disableHitCanvas", 3, !1), d = /* @__PURE__ */ q(t, Zk), f = /* @__PURE__ */ P(void 0), p = /* @__PURE__ */ P(void 0);
	ur(() => {
		n(I(f));
	}), ur(() => {
		r(I(p));
	});
	let m = x1(), h = /* @__PURE__ */ N(() => m.layerMatrix({
		ignoreTransform: l(),
		center: c()
	})), g = new cm("Canvas"), _ = m.registerComponent({
		name: "Canvas",
		kind: "group"
	}), v = !1, y, b = /* @__PURE__ */ P(void 0), x = /* @__PURE__ */ P(void 0), S = IS(), C = /* @__PURE__ */ P(!1), w = null, T = /* @__PURE__ */ new Map();
	function E(e) {
		let { x: t, y: n } = Wp(e), r = LS(L7(I(x), t, n)), i = T.get(r);
		return g.debug({
			colorKey: r,
			node: i,
			nodeByColor: T
		}), i;
	}
	function D(e, t, n) {
		e?.canvasRender?.events?.[t]?.(n);
		let r = e?.parent;
		for (; r;) (r.kind === "group" ? r.canvasRender?.events?.[t] : void 0)?.(n), r = r.parent;
	}
	let O = (e) => {
		F(C, !0);
		let t = E(e);
		t != w && (w && (D(w, "pointerleave", e), D(w, "pointerout", e)), D(t, "pointerenter", e), D(t, "pointerover", e)), D(t, "pointermove", e), w = t;
	}, k = (e) => {
		D(w, "pointerleave", e), D(w, "pointerout", e), w = null, F(C, !1);
	};
	if (typeof window < "u") {
		let { dark: e } = new SC();
		cr(() => {
			e.current, Ei(() => ae.invalidate());
		}), cr(() => {
			let e = new MutationObserver(() => ae.invalidate());
			return e.observe(document.documentElement, {
				attributes: !0,
				attributeFilter: ["class", "data-theme"]
			}), () => e.disconnect();
		});
	}
	Qo(() => (F(p, I(f)?.getContext("2d", { willReadFrequently: i() }), !0), F(x, I(b)?.getContext("2d", { willReadFrequently: !1 }), !0), () => {
		y && cancelAnimationFrame(y);
	}));
	function ee() {
		if (I(p)) {
			if (I7(I(p), m.containerWidth, m.containerHeight), I(p).clearRect(0, 0, m.containerWidth, m.containerHeight), I(p).translate(m.padding.left ?? 0, m.padding.top ?? 0), I(h)) {
				let { a: e, b: t, c: n, d: r, e: i, f: a } = I(h);
				I(p).transform(e, t, n, r, i, a);
			}
			if (Yk(I(p), _), I(x)) {
				let e = !I(C) && m.transform.moving;
				u() || m.transform.dragging || e ? I(x).clearRect(0, 0, m.containerWidth, m.containerHeight) : (I7(I(x), m.containerWidth, m.containerHeight), I(x).clearRect(0, 0, m.containerWidth, m.containerHeight), I(x).setTransform(I(p).getTransform()), S = IS(), T.clear(), ne(I(x), _));
			}
			v = !1;
		}
	}
	function te(e) {
		return e.canvasRender?.events && Object.values(e.canvasRender.events).some((e) => e);
	}
	function ne(e, t, n = !1) {
		if (t.kind === "group" && t.canvasRender) {
			let r = n || te(t);
			e.save(), t.canvasRender.render(e);
			for (let n of Xk(t)) ne(e, n, r);
			e.restore();
		} else if (t.canvasRender) {
			if (te(t) || n) {
				let n = LS(S.next().value), r = { styles: {
					fill: n,
					stroke: n,
					_fillOpacity: .1
				} };
				e.save(), t.canvasRender.render(e, r), e.restore(), T.set(n, t);
			}
		} else for (let r of Xk(t)) ne(e, r, n);
	}
	function re() {
		function e(e) {
			return () => {};
		}
		function t() {
			v || typeof requestAnimationFrame < "u" && (v = !0, y = requestAnimationFrame(ee));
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
	function ie() {
		if (typeof window < "u" || !t.ssrCapture && !t.ssrCaptureCallback) return "";
		let e = {
			chartState: m,
			rootNode: _
		};
		return t.ssrCapture && Object.assign(t.ssrCapture, e), t.ssrCaptureCallback?.(e), "";
	}
	let ae = re();
	ur(() => {
		m.height, m.width, m.containerHeight, m.containerWidth, m.transform.dragging, I(h), ae.invalidate();
	}), aC(ae), F1("canvas"), u0(() => l() ? null : m.isometricMatrix), cr(() => {
		!l() && !Z0(m.view) && Q0("canvas", m.view);
	});
	var oe = Qk(), se = L(oe), ce = (e) => {
		D(E(e), "click", e), t.onclick?.(e);
	}, le = (e) => {
		D(E(e), "dblclick", e), t.ondblclick?.(e);
	}, ue = (e) => {
		D(E(e), "pointerdown", e), t.onpointerdown?.(e);
	}, de = (e) => {
		t.onpointerenter?.(e), O(e);
	}, fe = (e) => {
		t.onpointermove?.(e), O(e);
	}, pe = (e) => {
		t.onpointerleave?.(e), k(e);
	}, me = (e) => {
		w && e.preventDefault(), D(E(e), "touchmove", e);
	};
	kc(se, () => ({
		class: ["lc-layout-canvas", t.class],
		onclick: ce,
		ondblclick: le,
		onpointerdown: ue,
		onpointerenter: de,
		onpointermove: fe,
		onpointerleave: pe,
		ontouchmove: me,
		...d,
		[Mc]: { disablePointerEvents: s() === !1 },
		[Nc]: { "z-index": o() }
	}), void 0, void 0, void 0, "svelte-110ngnm");
	var he = ta(se), ge = (e) => {
		var n = V(), r = L(n), i = (e) => {
			var n = V();
			U(L(n), () => t.fallback), H(e, n);
		}, a = (e) => {
			var n = Do();
			gr(() => Io(n, t.fallback)), H(e, n);
		};
		W(r, (e) => {
			typeof t.fallback == "function" ? e(i) : e(a, -1);
		}), H(e, n);
	};
	W(he, (e) => {
		t.fallback && e(ge);
	}), _e(se), tl(se, (e) => F(f, e), () => I(f));
	var ve = R(se, 2);
	let ye;
	tl(ve, (e) => F(b, e), () => I(b));
	var be = R(ve, 2);
	J0(be, {
		children: (e, n) => {
			let r = () => (n?.()).facet;
			var i = V();
			U(L(i), () => t.children ?? He, () => ({
				ref: I(f),
				canvasContext: I(p),
				facet: r()
			})), H(e, i);
		},
		$$slots: { default: !0 }
	});
	var xe = R(be);
	gr((e) => {
		ye = pc(ve, 1, "lc-hit-canvas svelte-110ngnm", null, ye, { debug: a() }), Io(xe, ` ${e ?? ""}`);
	}, [() => ie()]), H(e, oe), j();
}
z(), B(), X(), D1(), R1(), m0(), tv(), k0();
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
]), tA = /* @__PURE__ */ wo("<div><!></div>");
function nA(e, t) {
	A(t, !0);
	let n = Y(t, "ref", 15), r = Y(t, "zIndex", 3, 0), i = Y(t, "pointerEvents", 3, !0), a = Y(t, "center", 3, !1), o = Y(t, "ignoreTransform", 3, !1), s = /* @__PURE__ */ q(t, eA), c = /* @__PURE__ */ P(void 0);
	ur(() => {
		n(I(c));
	});
	let l = /* @__PURE__ */ N(() => t.role || (t["aria-label"] || t["aria-labelledby"] || t["aria-describedby"] ? "figure" : void 0)), u = x1(), d = /* @__PURE__ */ N(() => u.layerMatrix({
		ignoreTransform: o(),
		center: a()
	})), f = /* @__PURE__ */ N(() => I(d) ? C0(I(d)) : void 0);
	F1("html"), u0(() => o() ? null : u.isometricMatrix), cr(() => {
		!o() && !Z0(u.view) && Q0("html", u.view);
	});
	let p = /* @__PURE__ */ N(() => t.clip ?? (u.props.transform?.mode ?? "none") !== "none"), m = /* @__PURE__ */ N(() => {
		if (!I(p)) return;
		let e = I(d) ? x0(I(d)) : {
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
	kc(h, () => ({
		class: ["lc-layout-html", t.class],
		role: I(l),
		"aria-label": t["aria-label"],
		"aria-labelledby": t["aria-labelledby"],
		"aria-describedby": t["aria-describedby"],
		...s,
		[Mc]: { disablePointerEvents: i() === !1 },
		[Nc]: {
			transform: I(f),
			"transform-origin": "top left",
			"clip-path": I(m),
			"z-index": r(),
			top: `${u.padding.top ?? ""}px`,
			bottom: `${u.padding.bottom ?? ""}px`,
			left: `${u.padding.left ?? ""}px`,
			right: `${u.padding.right ?? ""}px`
		}
	}), void 0, void 0, void 0, "svelte-1pwiuy1"), J0(ta(h), {
		children: (e, n) => {
			let r = () => (n?.()).facet;
			var i = V();
			U(L(i), () => t.children ?? He, () => ({
				ref: I(c),
				facet: r()
			})), H(e, i);
		},
		$$slots: { default: !0 }
	}), _e(h), tl(h, (e) => F(c, e), () => I(c)), H(e, h), j();
}
z(), B(), X(), D1(), cv(), m0();
var rA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"Rect",
	"ref",
	"full"
]), iA = /* @__PURE__ */ wo("<!> <!>", 1);
function aA(e, t) {
	A(t, !0);
	let n = Y(t, "ref", 15), r = Y(t, "full", 3, !1), i = /* @__PURE__ */ q(t, rA), a = /* @__PURE__ */ P(void 0);
	ur(() => {
		n(I(a));
	});
	let o = x1(), s = l0(), c = /* @__PURE__ */ N(() => !s() || o.props.z == null || o.zDepth <= 0 ? [] : o.isometric.backWalls({
		width: o.width,
		height: o.height
	}, s()).map(({ from: e, to: t }) => ({
		x: Math.min(e.x, t.x),
		y: Math.min(e.y, t.y),
		width: Math.abs(t.x - e.x),
		height: Math.abs(t.y - e.y)
	}))), l = /* @__PURE__ */ N(() => sv(i, "lc-frame lc-frame-wall"));
	var u = iA(), d = L(u);
	Ps(d, 17, () => I(c), Os, (e, n) => {
		var r = V();
		K(L(r), () => t.Rect, (e, t) => {
			t(e, J(() => I(n), {
				get z() {
					return o.zDepth;
				},
				shade: !1
			}, () => I(l)));
		}), H(e, r);
	});
	var f = R(d, 2);
	{
		let e = /* @__PURE__ */ N(() => r() && o.padding?.left ? -o.padding.left : 0), n = /* @__PURE__ */ N(() => r() && o.padding?.top ? -o.padding.top : 0), s = /* @__PURE__ */ N(() => o.width + (r() ? (o.padding?.left ?? 0) + (o.padding?.right ?? 0) : 0)), c = /* @__PURE__ */ N(() => o.height + (r() ? (o.padding?.top ?? 0) + (o.padding?.bottom ?? 0) : 0)), l = /* @__PURE__ */ N(() => sv(i, "lc-frame"));
		K(f, () => t.Rect, (t, r) => {
			r(t, J({
				get x() {
					return I(e);
				},
				get y() {
					return I(n);
				},
				get width() {
					return I(s);
				},
				get height() {
					return I(c);
				}
			}, () => I(l), {
				get ref() {
					return I(a);
				},
				set ref(e) {
					F(a, e, !0);
				}
			}));
		});
	}
	H(e, u), j();
}
z(), B(), X(), BD();
var oA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function sA(e, t) {
	let n = /* @__PURE__ */ q(t, oA);
	aA(e, J({ get Rect() {
		return ID;
	} }, () => n));
}
z(), B(), X(), XD();
var cA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function lA(e, t) {
	let n = /* @__PURE__ */ q(t, cA);
	aA(e, J({ get Rect() {
		return JD;
	} }, () => n));
}
z(), B(), X(), cO();
var uA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function dA(e, t) {
	let n = /* @__PURE__ */ q(t, uA);
	aA(e, J({ get Rect() {
		return iO;
	} }, () => n));
}
z(), B(), X(), R1();
var fA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function pA(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, fA);
	var i = V(), a = L(i), o = (e) => {
		sA(e, J(() => r));
	}, s = (e) => {
		lA(e, J(() => r));
	}, c = (e) => {
		dA(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
z(), B(), X();
var mA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"type",
	"children"
]), hA = /* @__PURE__ */ wo("<!> <!>", 1);
function gA(e, t) {
	A(t, !0);
	let n = /* @__PURE__ */ q(t, mA), r = f2(), i = /* @__PURE__ */ N(() => t.type ?? r.layer);
	var a = V(), o = L(a), s = (e) => {
		$k(e, J(() => n, {
			children: (e, n = He) => {
				var i = hA(), a = L(i), o = (e) => {
					var t = hA(), n = L(t);
					pA(n, { class: "lc-debug-frame" }), pA(R(n, 2), {
						class: "lc-debug-frame",
						full: !0
					}), H(e, t);
				};
				W(a, (e) => {
					r.debug && e(o);
				}), U(R(a, 2), () => t.children ?? He, n), H(e, i);
			},
			$$slots: { default: !0 }
		}));
	}, c = (e) => {
		av(e, J(() => n, {
			children: (e, n = He) => {
				var i = hA(), a = L(i), o = (e) => {
					var t = hA(), n = L(t);
					pA(n, { class: "lc-debug-frame" }), pA(R(n, 2), {
						class: "lc-debug-frame",
						full: !0
					}), H(e, t);
				};
				W(a, (e) => {
					r.debug && e(o);
				}), U(R(a, 2), () => t.children ?? He, n), H(e, i);
			},
			$$slots: { default: !0 }
		}));
	}, l = (e) => {
		nA(e, J(() => n, {
			children: (e, n = He) => {
				var i = hA(), a = L(i), o = (e) => {
					var t = hA(), n = L(t);
					pA(n, { class: "lc-debug-frame" }), pA(R(n, 2), {
						class: "lc-debug-frame",
						full: !0
					}), H(e, t);
				};
				W(a, (e) => {
					r.debug && e(o);
				}), U(R(a, 2), () => t.children ?? He, n), H(e, i);
			},
			$$slots: { default: !0 }
		}));
	};
	W(o, (e) => {
		I(i) === "canvas" ? e(s) : I(i) === "svg" ? e(c, 1) : I(i) === "html" && e(l, 2);
	}), H(e, a), j();
}
X(), t0(), J_(), g1(), D1();
var _A = class {
	#e = () => ({});
	#t = /* @__PURE__ */ N(() => this.#e());
	ctx = x1();
	constructor(e) {
		this.#e = e, this.ctx.registerComponent({
			name: "Grid",
			kind: "composite-mark"
		});
	}
	#n = /* @__PURE__ */ N(() => I(this.#t).yTicks ?? (i1(this.ctx.yScale) ? void 0 : 4));
	get yTicks() {
		return I(this.#n);
	}
	set yTicks(e) {
		F(this.#n, e);
	}
	#r = /* @__PURE__ */ N(() => U_(I(this.#t).motion));
	get tweenConfig() {
		return I(this.#r);
	}
	set tweenConfig(e) {
		F(this.#r, e);
	}
	#i = /* @__PURE__ */ N(() => I(this.#t).transitionIn ?? this.tweenConfig?.options ? Q1 : () => ({}));
	get defaultTransitionIn() {
		return I(this.#i);
	}
	set defaultTransitionIn(e) {
		F(this.#i, e);
	}
	defaultTransitionInParams = { easing: M_ };
	#a = /* @__PURE__ */ N(() => Sw(this.ctx.xScale, I(this.#t).xTicks));
	get xTickVals() {
		return I(this.#a);
	}
	set xTickVals(e) {
		F(this.#a, e);
	}
	#o = /* @__PURE__ */ N(() => Sw(this.ctx.yScale, this.yTicks));
	get yTickVals() {
		return I(this.#o);
	}
	set yTickVals(e) {
		F(this.#o, e);
	}
	#s = /* @__PURE__ */ N(() => Sw(this.ctx.zScale, I(this.#t).zTicks ?? 4));
	get zTickVals() {
		return I(this.#s);
	}
	set zTickVals(e) {
		F(this.#s, e);
	}
	#c = /* @__PURE__ */ N(() => {
		let e = I(this.#t).bandAlign ?? "center";
		return i1(this.ctx.xScale) ? e === "between" ? -(this.ctx.xScale.padding() * this.ctx.xScale.step()) / 2 : this.ctx.xScale.step() / 2 - this.ctx.xScale.padding() * this.ctx.xScale.step() / 2 : 0;
	});
	get xBandOffset() {
		return I(this.#c);
	}
	set xBandOffset(e) {
		F(this.#c, e);
	}
	#l = /* @__PURE__ */ N(() => {
		let e = I(this.#t).bandAlign ?? "center";
		return i1(this.ctx.yScale) ? e === "between" ? -(this.ctx.yScale.padding() * this.ctx.yScale.step()) / 2 : this.ctx.yScale.step() / 2 - this.ctx.yScale.padding() * this.ctx.yScale.step() / 2 : 0;
	});
	get yBandOffset() {
		return I(this.#l);
	}
	set yBandOffset(e) {
		F(this.#l, e);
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
	X(), $o(), O5(), s8(), uu(), m7(), n1(), g1(), J_(), X1(), D1(), m0(), k0(), c0(), N1(), yA = class {
		#e = () => ({});
		#t = /* @__PURE__ */ N(() => this.#e());
		ctx = x1();
		#n = l0();
		#r = /* @__PURE__ */ N(() => this.ctx.radial || !this.#n() || I(this.#t).z == null && this.ctx.props.z == null ? null : this.ctx.isometricLift);
		get lift() {
			return I(this.#r);
		}
		set lift(e) {
			F(this.#r, e);
		}
		height(e) {
			return this.ctx.heightOf(e, I(this.#t).z)[1];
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
					let e = I(this.#t);
					return {
						data: e.data,
						x: e.x,
						y: e.y,
						seriesKey: e.seriesKey,
						color: typeof e.stroke == "string" ? e.stroke : void 0
					};
				}
			});
			let n = U_(I(this.#t).motion);
			if (this.#i = R_(this.#D(), () => this.d, n ? {
				type: "tween",
				interpolate: d7,
				...n.options
			} : void 0, { instant: T0(() => this.lift) }), this.#a = H_(t.motion, d7), this.#a) {
				let e = this.#a, t = /* @__PURE__ */ new Set(), n = T0(() => this.lift);
				cr(() => {
					let r = I(this.#b);
					if (!r) return;
					let i = n(), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
					for (let n of r) {
						if (n.key === void 0) continue;
						a.add(n.key), n.lineKey !== void 0 && o.add(n.lineKey);
						let r = n.lineKey !== void 0 && t.has(n.lineKey);
						Ei(() => e.update(n.key, n.d, () => r ? this.#O(n.data) : this.#D(n.data), i));
					}
					t = o, Ei(() => e.cleanup(a));
				});
			}
		}
		#o(e, t, n) {
			let r = n(e);
			return Array.isArray(r) && (r = Kl(r)), t.domain().length ? t(r) : r;
		}
		#s = /* @__PURE__ */ N(() => this.ctx.series.series.find((e) => e.key === I(this.#t).seriesKey));
		get series() {
			return I(this.#s);
		}
		set series(e) {
			F(this.#s, e);
		}
		#c = /* @__PURE__ */ N(() => this.ctx.series.valueAccessor(I(this.#t).seriesKey));
		get seriesAccessor() {
			return I(this.#c);
		}
		set seriesAccessor(e) {
			F(this.#c, e);
		}
		#l = /* @__PURE__ */ N(() => Y_(I(this.#t).x ?? (this.ctx.valueAxis === "x" ? this.seriesAccessor : void 0) ?? this.ctx.x));
		get xAccessor() {
			return I(this.#l);
		}
		set xAccessor(e) {
			F(this.#l, e);
		}
		#u = /* @__PURE__ */ N(() => this.ctx.stackAccessorsFor({
			seriesKey: I(this.#t).seriesKey,
			ownData: I(this.#t).data != null
		}));
		get stackAccessors() {
			return I(this.#u);
		}
		set stackAccessors(e) {
			F(this.#u, e);
		}
		#d = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
			if (e.y) return Y_(e.y);
			if (this.ctx.valueAxis === "y") {
				if (this.stackAccessors) return this.stackAccessors.y1;
				if (this.seriesAccessor) return Y_(this.seriesAccessor);
			}
			return Y_(this.ctx.y);
		});
		get yAccessor() {
			return I(this.#d);
		}
		set yAccessor(e) {
			F(this.#d, e);
		}
		#f = /* @__PURE__ */ N(() => this.markData(I(this.#t).data, this.series?.data));
		get resolvedData() {
			return I(this.#f);
		}
		set resolvedData(e) {
			F(this.#f, e);
		}
		#p = /* @__PURE__ */ N(() => {
			let e = I(this.#t), t = e.g ?? this.ctx.props.g;
			if (t != null) return Y_(t);
			let n = this.resolvedData?.[0], r = K1(e.stroke, n) ?? K1(e.fill, n);
			return r == null ? e.data != null || this.series?.data != null ? null : n != null && this.ctx.cKey(n) != null ? this.ctx.cKey : null : Y_(r);
		});
		get gAccessor() {
			return I(this.#p);
		}
		set gAccessor(e) {
			F(this.#p, e);
		}
		#m = /* @__PURE__ */ N(() => this.gAccessor ? Array.from(Rl(this.resolvedData, this.gAccessor).values()).filter((e) => this.#E(e[0])) : [this.resolvedData]);
		get lines() {
			return I(this.#m);
		}
		set lines(e) {
			F(this.#m, e);
		}
		#h = /* @__PURE__ */ N(() => i1(this.ctx.xScale) ? this.ctx.xScale.bandwidth() / 2 : 0);
		get xOffset() {
			return I(this.#h);
		}
		set xOffset(e) {
			F(this.#h, e);
		}
		#g = /* @__PURE__ */ N(() => i1(this.ctx.yScale) ? this.ctx.yScale.bandwidth() / 2 : 0);
		get yOffset() {
			return I(this.#g);
		}
		set yOffset(e) {
			F(this.#g, e);
		}
		#_(e) {
			let t = I(this.#t), n = this.ctx.radial ? Tx().angle((e) => this.#o(e, this.ctx.xScale, this.xAccessor) + 0).radius((e) => this.#o(e, this.ctx.yScale, this.yAccessor) + this.yOffset) : xx().x((e) => this.#o(e, this.ctx.xScale, this.xAccessor) + this.xOffset).y((e) => this.#o(e, this.ctx.yScale, this.yAccessor) + this.yOffset), r = this.lift;
			return r && !this.ctx.radial && n.x((e) => this.#o(e, this.ctx.xScale, this.xAccessor) + this.xOffset + r.x * this.height(e)).y((e) => this.#o(e, this.ctx.yScale, this.yAccessor) + this.yOffset + r.y * this.height(e)), n.defined(t.defined ?? ((e) => this.xAccessor(e) != null && this.yAccessor(e) != null)), t.curve && n.curve(t.curve), n(e) ?? "";
		}
		#v = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
			return typeof e.stroke == "function" || typeof e.fill == "function" || typeof e.opacity == "function" || typeof e.class == "function";
		});
		get hasAnyStyleFn() {
			return I(this.#v);
		}
		set hasAnyStyleFn(e) {
			F(this.#v, e);
		}
		#y = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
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
			return I(this.#y);
		}
		set d(e) {
			F(this.#y, e);
		}
		#b = /* @__PURE__ */ N(() => {
			if (!this.hasAnyStyleFn && !this.gAccessor) return null;
			let e = I(this.#t);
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
		#x = /* @__PURE__ */ N(() => {
			let e = I(this.#b), t = this.#a;
			return !e || !t ? e : e.map((e) => e.key === void 0 ? e : {
				...e,
				d: t.get(e.key) ?? e.d
			});
		});
		get segments() {
			return I(this.#x);
		}
		set segments(e) {
			F(this.#x, e);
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
			let t = I(this.#t);
			if (!U_(t.motion)) return "";
			if (this.ctx.config.x) {
				let n = e ?? this.resolvedData, r = Math.min(this.ctx.yScale(0) ?? this.ctx.yRange[0], this.ctx.yRange[0]), i = this.ctx.radial ? Tx().angle((e) => this.#o(e, this.ctx.xScale, this.xAccessor) + 0).radius(() => r) : xx().x((e) => this.#o(e, this.ctx.xScale, this.xAccessor) + this.xOffset).y(() => r);
				return i.defined(t.defined ?? ((e) => this.xAccessor(e) != null && this.yAccessor(e) != null)), t.curve && i.curve(t.curve), i(n) ?? "";
			}
			return "";
		}
		#O(e) {
			let t = I(this.#t);
			if (!U_(t.motion) || e[0] == null) return "";
			let n = this.#o(e[0], this.ctx.xScale, this.xAccessor), r = this.#o(e[0], this.ctx.yScale, this.yAccessor);
			if (!Number.isFinite(n) || !Number.isFinite(r)) return "";
			let i = this.ctx.radial ? Tx().angle(() => n).radius(() => r + this.yOffset) : xx().x(() => n + this.xOffset).y(() => r + this.yOffset);
			return i.defined(t.defined ?? ((e) => this.xAccessor(e) != null && this.yAccessor(e) != null)), t.curve && i.curve(t.curve), i(e) ?? "";
		}
		#k = /* @__PURE__ */ N(() => q1(I(this.#t).stroke, this.lines[0]?.[0], this.ctx.cScale) ?? this.#S(this.lines[0]?.[0]) ?? this.series?.color);
		get resolvedStroke() {
			return I(this.#k);
		}
		set resolvedStroke(e) {
			F(this.#k, e);
		}
		#A = /* @__PURE__ */ N(() => q1(I(this.#t).fill, this.lines[0]?.[0], this.ctx.cScale));
		get resolvedFill() {
			return I(this.#A);
		}
		set resolvedFill(e) {
			F(this.#A, e);
		}
		#j = /* @__PURE__ */ N(() => Y1(I(this.#t).class, this.lines[0]?.[0]));
		get resolvedClass() {
			return I(this.#j);
		}
		set resolvedClass(e) {
			F(this.#j, e);
		}
		#M = /* @__PURE__ */ N(() => U_(I(this.#t).motion) != null);
		get isTweened() {
			return I(this.#M);
		}
		set isTweened(e) {
			F(this.#M, e);
		}
		get tweenedPath() {
			return this.#i.current;
		}
		#N = /* @__PURE__ */ N(() => this.series?.key == null || this.ctx.series.visibleSeries.length <= 1 || this.ctx.series.isHighlighted(this.series.key, !0) ? 1 : .1);
		get seriesOpacity() {
			return I(this.#N);
		}
		set seriesOpacity(e) {
			F(this.#N, e);
		}
	};
}));
// node_modules/layerchart/dist/components/Spline/Spline.base.svelte
function xA(e, t) {
	A(t, !0);
	let n = /* @__PURE__ */ q(t, SA), r = new yA(() => ({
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
	var i = V(), a = L(i), o = (e) => {
		var i = V();
		Ps(L(i), 17, () => r.segments, Os, (e, i) => {
			var a = V(), o = L(a);
			{
				let e = /* @__PURE__ */ N(() => I(i).opacity ?? (r.seriesOpacity === 1 ? void 0 : r.seriesOpacity)), a = /* @__PURE__ */ N(() => t.markerMid ?? t.marker), s = /* @__PURE__ */ N(() => I(i).lineStart ? t.markerStart ?? t.marker : t.markerMid ?? t.marker), c = /* @__PURE__ */ N(() => I(i).lineEnd ? t.markerEnd ?? t.marker : void 0), l = /* @__PURE__ */ N(() => I(i).lineStart ? t.startContent : void 0), u = /* @__PURE__ */ N(() => I(i).lineEnd ? t.endContent : void 0);
				K(o, () => t.Path, (t, o) => {
					o(t, J({
						get pathData() {
							return I(i).d;
						},
						get stroke() {
							return I(i).stroke;
						},
						get fill() {
							return I(i).fill;
						},
						get opacity() {
							return I(e);
						},
						get class() {
							return I(i).class;
						},
						get markerMid() {
							return I(a);
						},
						get markerStart() {
							return I(s);
						},
						get markerEnd() {
							return I(c);
						},
						get startContent() {
							return I(l);
						},
						get endContent() {
							return I(u);
						}
					}, () => r.series?.props, () => n));
				});
			}
			H(e, a);
		}), H(e, i);
	}, s = (e) => {
		var i = V(), a = L(i);
		{
			let e = /* @__PURE__ */ N(() => r.isTweened ? r.tweenedPath : r.d), i = /* @__PURE__ */ N(() => (typeof t.opacity == "number" ? t.opacity : void 0) ?? (r.seriesOpacity === 1 ? void 0 : r.seriesOpacity));
			K(a, () => t.Path, (a, o) => {
				o(a, J({
					get pathData() {
						return I(e);
					},
					get stroke() {
						return r.resolvedStroke;
					},
					get fill() {
						return r.resolvedFill;
					},
					get opacity() {
						return I(i);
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
		H(e, i);
	};
	W(a, (e) => {
		r.segments ? e(o) : e(s, -1);
	}), H(e, i), j();
}
var SA, CA = t((() => {
	z(), B(), X(), bA(), SA = /* @__PURE__ */ new Set([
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
	let n = /* @__PURE__ */ q(t, TA);
	xA(e, J({ get Path() {
		return y7;
	} }, () => n));
}
var TA, EA = t((() => {
	z(), B(), X(), CA(), S7(), TA = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Spline/Spline.canvas.svelte
function DA(e, t) {
	let n = /* @__PURE__ */ q(t, OA);
	xA(e, J({ get Path() {
		return X7;
	} }, () => n));
}
var OA, kA = t((() => {
	z(), B(), X(), CA(), Q7(), OA = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), AA = /* @__PURE__ */ n({ default: () => jA });
function jA(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, MA);
	var i = V(), a = L(i), o = (e) => {
		wA(e, J(() => r));
	}, s = (e) => {
		DA(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" && e(s, 1);
	}), H(e, i), j();
}
var MA, NA = t((() => {
	z(), B(), X(), R1(), EA(), kA(), MA = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
z(), B(), X(), O5(), ys(), g1(), cv();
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
]), FA = /* @__PURE__ */ wo("<!> <!>", 1), IA = /* @__PURE__ */ wo("<!> <!> <!>", 1);
function LA(e, t) {
	A(t, !0);
	let n = Y(t, "x", 3, !1), r = Y(t, "y", 3, !1), i = Y(t, "z", 3, !1), a = Y(t, "bandAlign", 3, "center"), o = Y(t, "radialY", 3, "circle"), s = Y(t, "classes", 19, () => ({})), c = Y(t, "ref", 15), l = /* @__PURE__ */ q(t, PA), u = new _A(() => ({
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
	})), d = /* @__PURE__ */ P(void 0);
	ur(() => {
		c(I(d));
	});
	let f = /* @__PURE__ */ N(() => t.transitionIn ?? u.defaultTransitionIn), p = /* @__PURE__ */ N(() => t.transitionInParams ?? u.defaultTransitionInParams);
	var m = V(), h = L(m);
	{
		let e = /* @__PURE__ */ N(() => G("lc-grid", s().root, t.class));
		K(h, () => t.Group, (c, m) => {
			m(c, J({ get class() {
				return I(e);
			} }, () => l, {
				get ref() {
					return I(d);
				},
				set ref(e) {
					F(d, e, !0);
				},
				children: (e, c) => {
					var l = IA(), d = L(l), m = (e) => {
						let r = /* @__PURE__ */ N(() => sv(n(), "lc-grid-x-line"));
						var i = V();
						K(L(i), () => t.Group, (e, n) => {
							n(e, {
								get transitionIn() {
									return I(f);
								},
								get transitionInParams() {
									return I(p);
								},
								class: "lc-grid-x",
								children: (e, n) => {
									var i = FA(), o = L(i);
									Ps(o, 16, () => u.xTickVals, (e) => e, (e, n) => {
										var i = V(), a = L(i), o = (e) => {
											let i = /* @__PURE__ */ N(() => {
												let [e, t] = Ex(u.ctx.xScale(n), u.ctx.yRange[0]);
												return {
													x1: e,
													y1: t
												};
											}), a = /* @__PURE__ */ N(() => {
												let [e, t] = Ex(u.ctx.xScale(n), u.ctx.yRange[1]);
												return {
													x2: e,
													y2: t
												};
											});
											var o = V(), c = L(o);
											{
												let e = /* @__PURE__ */ N(() => G("lc-grid-x-radial-line", s().line, I(r)?.class));
												K(c, () => t.Line, (n, o) => {
													o(n, J({
														get x1() {
															return I(i).x1;
														},
														get y1() {
															return I(i).y1;
														},
														get x2() {
															return I(a).x2;
														},
														get y2() {
															return I(a).y2;
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return u.tweenConfig;
														}
													}, () => I(r), { get class() {
														return I(e);
													} }));
												});
											}
											H(e, o);
										}, c = (e) => {
											var i = V(), a = L(i);
											{
												let e = /* @__PURE__ */ N(() => G("lc-grid-x-rule", s().line, I(r)?.class));
												K(a, () => t.Rule, (i, a) => {
													a(i, J({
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
													}, () => I(r), { get class() {
														return I(e);
													} }));
												});
											}
											H(e, i);
										};
										W(a, (e) => {
											u.ctx.radial ? e(o) : e(c, -1);
										}), H(e, i);
									});
									var c = R(o, 2), l = (e) => {
										var n = V(), i = L(n);
										{
											let e = /* @__PURE__ */ N(() => u.ctx.xScale.step() + u.xBandOffset), n = /* @__PURE__ */ N(() => G("lc-grid-x-end-rule", s().line, I(r)?.class));
											K(i, () => t.Rule, (i, a) => {
												a(i, J({
													get x() {
														return u.xTickVals[u.xTickVals.length - 1];
													},
													get xOffset() {
														return I(e);
													},
													get stroke() {
														return t.stroke;
													},
													get motion() {
														return t.motion;
													}
												}, () => I(r), { get class() {
													return I(n);
												} }));
											});
										}
										H(e, n);
									}, d = /* @__PURE__ */ N(() => i1(u.ctx.xScale) && a() === "between" && !u.ctx.radial && u.xTickVals.length);
									W(c, (e) => {
										I(d) && e(l);
									}), H(e, i);
								},
								$$slots: { default: !0 }
							});
						}), H(e, i);
					};
					W(d, (e) => {
						n() && e(m);
					});
					var h = R(d, 2), g = (e) => {
						let n = /* @__PURE__ */ N(() => sv(r(), "lc-grid-y-line"));
						var i = V();
						K(L(i), () => t.Group, (e, r) => {
							r(e, {
								get transitionIn() {
									return I(f);
								},
								get transitionInParams() {
									return I(p);
								},
								class: "lc-grid-y",
								children: (e, r) => {
									var i = FA(), c = L(i);
									Ps(c, 16, () => u.yTickVals, (e) => e, (e, r) => {
										var i = V(), a = L(i), c = (e) => {
											var i = V(), a = L(i), c = (e) => {
												var i = V(), a = L(i);
												{
													let e = /* @__PURE__ */ N(() => u.ctx.yScale(r) + u.yBandOffset), i = /* @__PURE__ */ N(() => G("lc-grid-y-radial-circle", s().line, I(n)?.class));
													K(a, () => t.Circle, (r, a) => {
														a(r, J({
															get r() {
																return I(e);
															},
															get stroke() {
																return t.stroke;
															},
															get motion() {
																return t.motion;
															}
														}, () => I(n), { get class() {
															return I(i);
														} }));
													});
												}
												H(e, i);
											}, l = (e) => {
												var i = V();
												ls(L(i), () => Promise.resolve().then(() => (NA(), AA)), null, (e, i) => {
													var a = /* @__PURE__ */ N(() => {
														var { default: e } = I(i);
														return { Spline: e };
													}), o = /* @__PURE__ */ N(() => I(a).Spline), c = V(), l = L(c);
													{
														let e = /* @__PURE__ */ N(() => u.xTickVals.map((e) => ({
															x: e,
															y: r
														}))), i = /* @__PURE__ */ N(() => G("lc-grid-y-radial-line", s().line, I(n)?.class));
														K(l, () => I(o), (r, a) => {
															a(r, J({
																get data() {
																	return I(e);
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
															}, () => I(n), { get class() {
																return I(i);
															} }));
														});
													}
													H(e, c);
												}), H(e, i);
											};
											W(a, (e) => {
												o() === "circle" ? e(c) : e(l, -1);
											}), H(e, i);
										}, l = (e) => {
											var i = V(), a = L(i);
											{
												let e = /* @__PURE__ */ N(() => u.ctx.yScale(r) + u.yBandOffset), i = /* @__PURE__ */ N(() => u.ctx.yScale(r) + u.yBandOffset), o = /* @__PURE__ */ N(() => G("lc-grid-y-rule", s().line, I(n)?.class));
												K(a, () => t.Line, (r, a) => {
													a(r, J({
														get x1() {
															return u.ctx.xRange[0];
														},
														get y1() {
															return I(e);
														},
														get x2() {
															return u.ctx.xRange[1];
														},
														get y2() {
															return I(i);
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return t.motion;
														}
													}, () => I(n), { get class() {
														return I(o);
													} }));
												});
											}
											H(e, i);
										};
										W(a, (e) => {
											u.ctx.radial ? e(c) : e(l, -1);
										}), H(e, i);
									});
									var l = R(c, 2), d = (e) => {
										var r = V(), i = L(r), a = (e) => {
											var r = V(), i = L(r);
											{
												let e = /* @__PURE__ */ N(() => u.ctx.yScale(u.yTickVals[u.yTickVals.length - 1]) + u.ctx.yScale.step() + u.yBandOffset), r = /* @__PURE__ */ N(() => G("lc-grid-y-radial-circle", s().line, I(n)?.class));
												K(i, () => t.Circle, (i, a) => {
													a(i, J({
														get r() {
															return I(e);
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return t.motion;
														}
													}, () => I(n), { get class() {
														return I(r);
													} }));
												});
											}
											H(e, r);
										}, o = (e) => {
											let r = /* @__PURE__ */ N(() => u.ctx.yScale(u.yTickVals[u.yTickVals.length - 1]) + u.ctx.yScale.step() + u.yBandOffset);
											var i = V(), a = L(i);
											{
												let e = /* @__PURE__ */ N(() => G("lc-grid-y-end-rule", s().line, I(n)?.class));
												K(a, () => t.Line, (i, a) => {
													a(i, J({
														get x1() {
															return u.ctx.xRange[0];
														},
														get y1() {
															return I(r);
														},
														get x2() {
															return u.ctx.xRange[1];
														},
														get y2() {
															return I(r);
														},
														get stroke() {
															return t.stroke;
														},
														get motion() {
															return t.motion;
														}
													}, () => I(n), { get class() {
														return I(e);
													} }));
												});
											}
											H(e, i);
										};
										W(i, (e) => {
											u.ctx.radial ? e(a) : e(o, -1);
										}), H(e, r);
									}, f = /* @__PURE__ */ N(() => i1(u.ctx.yScale) && a() === "between" && u.yTickVals.length);
									W(l, (e) => {
										I(f) && e(d);
									}), H(e, i);
								},
								$$slots: { default: !0 }
							});
						}), H(e, i);
					};
					W(h, (e) => {
						r() && e(g);
					});
					var _ = R(h, 2), v = (e) => {
						let a = /* @__PURE__ */ N(() => u.ctx.isometric.GridWalls);
						var o = V();
						K(L(o), () => I(a), (e, a) => {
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
									return I(f);
								},
								get transitionInParams() {
									return I(p);
								}
							});
						}), H(e, o);
					};
					W(_, (e) => {
						i() && u.ctx.isometric && e(v);
					}), H(e, l);
				},
				$$slots: { default: !0 }
			}));
		});
	}
	H(e, m), j();
}
z(), B(), X(), I0(), Rw(), hT();
var RA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function zA(e, t) {
	let n = /* @__PURE__ */ q(t, RA);
	LA(e, J({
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
z(), B(), X(), z0(), ST(), OT();
var BA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function VA(e, t) {
	let n = /* @__PURE__ */ q(t, BA);
	LA(e, J({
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
z(), B(), X(), U0(), IT(), qT();
var HA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function UA(e, t) {
	let n = /* @__PURE__ */ q(t, HA);
	LA(e, J({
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
z(), B(), X(), R1();
var WA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function GA(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, WA);
	var i = V(), a = L(i), o = (e) => {
		zA(e, J(() => r));
	}, s = (e) => {
		VA(e, J(() => r));
	}, c = (e) => {
		UA(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
z(), B(), X(), R1();
var KA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function qA(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, KA);
	var i = V(), a = L(i), o = (e) => {
		_T(e, J(() => r));
	}, s = (e) => {
		AT(e, J(() => r));
	}, c = (e) => {
		YT(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
X(), uu(), O5(), hm(), n1(), g1(), s2(), D1(), c0(), m0();
var JA = class {
	#e = () => ({});
	#t = /* @__PURE__ */ N(() => this.#e());
	ctx = x1();
	#n = n0();
	constructor(e) {
		this.#e = e;
	}
	#r = /* @__PURE__ */ N(() => Y_(I(this.#t).x ?? this.ctx.x));
	get x() {
		return I(this.#r);
	}
	set x(e) {
		F(this.#r, e);
	}
	#i = /* @__PURE__ */ N(() => Y_(I(this.#t).y ?? this.ctx.y));
	get y() {
		return I(this.#i);
	}
	set y(e) {
		F(this.#i, e);
	}
	#a = /* @__PURE__ */ N(() => I(this.#t).data ?? this.ctx.tooltip.data);
	get highlightData() {
		return I(this.#a);
	}
	set highlightData(e) {
		F(this.#a, e);
	}
	#o = l0();
	#s = /* @__PURE__ */ N(() => {
		let e = this.ctx.isometricLift, t = I(this.#c);
		return !e || t == null ? null : {
			x: e.x * t,
			y: e.y * t
		};
	});
	get lift() {
		return I(this.#s);
	}
	set lift(e) {
		F(this.#s, e);
	}
	#c = /* @__PURE__ */ N(() => {
		let e = I(this.#t).z ?? this.ctx.props.z;
		if (!this.#o() || !this.ctx.isometricLift || e == null || this.highlightData == null) return null;
		let t = I(this.#t).z;
		return this.ctx.heightOf(this.highlightData, t == null ? void 0 : Y_(t))[1];
	});
	#l = /* @__PURE__ */ N(() => this.#n?.().has(this.highlightData) ?? !0);
	get inPanel() {
		return I(this.#l);
	}
	set inPanel(e) {
		F(this.#l, e);
	}
	#u = /* @__PURE__ */ N(() => this.x(this.highlightData));
	get xValue() {
		return I(this.#u);
	}
	set xValue(e) {
		F(this.#u, e);
	}
	#d = /* @__PURE__ */ N(() => Array.isArray(this.xValue) ? this.xValue.map((e) => this.ctx.xScale(e)) : this.ctx.xScale(this.xValue));
	get xCoord() {
		return I(this.#d);
	}
	set xCoord(e) {
		F(this.#d, e);
	}
	#f = /* @__PURE__ */ N(() => i1(this.ctx.xScale) && !this.ctx.radial ? this.ctx.xScale.bandwidth() / 2 : 0);
	get xOffset() {
		return I(this.#f);
	}
	set xOffset(e) {
		F(this.#f, e);
	}
	#p = /* @__PURE__ */ N(() => Array.isArray(this.xCoord) ? (this.xCoord[0] + this.xCoord[this.xCoord.length - 1]) / 2 : this.xCoord);
	get xCoordScalar() {
		return I(this.#p);
	}
	set xCoordScalar(e) {
		F(this.#p, e);
	}
	#m = /* @__PURE__ */ N(() => this.y(this.highlightData));
	get yValue() {
		return I(this.#m);
	}
	set yValue(e) {
		F(this.#m, e);
	}
	#h = /* @__PURE__ */ N(() => Array.isArray(this.yValue) ? this.yValue.map((e) => this.ctx.yScale(e)) : this.ctx.yScale(this.yValue));
	get yCoord() {
		return I(this.#h);
	}
	set yCoord(e) {
		F(this.#h, e);
	}
	#g = /* @__PURE__ */ N(() => i1(this.ctx.yScale) && !this.ctx.radial ? this.ctx.yScale.bandwidth() / 2 : 0);
	get yOffset() {
		return I(this.#g);
	}
	set yOffset(e) {
		F(this.#g, e);
	}
	#_ = /* @__PURE__ */ N(() => Array.isArray(this.yCoord) ? (this.yCoord[0] + this.yCoord[this.yCoord.length - 1]) / 2 : this.yCoord);
	get yCoordScalar() {
		return I(this.#_);
	}
	set yCoordScalar(e) {
		F(this.#_, e);
	}
	#v = /* @__PURE__ */ N(() => I(this.#t).axis ?? (i1(this.ctx.yScale) || a1(this.ctx.yScale) || this.ctx.valueAxis === "x" ? "y" : "x"));
	get axis() {
		return I(this.#v);
	}
	set axis(e) {
		F(this.#v, e);
	}
	getPointRadius(e) {
		let t = I(this.#t).r;
		if (!t || !e) return;
		if (t === !0) return this.ctx.config.r ? this.ctx.rGet(e) : void 0;
		let n = Y_(t)(e);
		return n == null ? void 0 : this.ctx.rScale(n);
	}
	#y = /* @__PURE__ */ N(() => {
		let e = I(this.#S), t = I(this.#x);
		return t ? [...e, ...this.ctx.isometric.highlightWallLines(t, this.axis)] : e;
	});
	get lines() {
		return I(this.#y);
	}
	set lines(e) {
		F(this.#y, e);
	}
	#b = /* @__PURE__ */ N(() => {
		let e = I(this.#x);
		if (!e) return [];
		let t = I(this.#t).shadows, n = (typeof t == "object" ? t.r : void 0) ?? 6;
		return this.ctx.isometric.highlightShadows(e, n);
	});
	get shadows() {
		return I(this.#b);
	}
	set shadows(e) {
		F(this.#b, e);
	}
	#x = /* @__PURE__ */ N(() => {
		let e = this.#o(), t = this.ctx.isometricLift, n = I(this.#c), r = this.ctx.zDepth;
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
	#S = /* @__PURE__ */ N(() => {
		let e = [];
		if (!this.highlightData || !this.inPanel && !I(this.#t).facetAll) return e;
		let t = this.axis;
		return (t === "x" || t === "both") && (Array.isArray(this.xCoord) ? e = [...e, ...this.xCoord.filter(tp).map((e) => ({
			x1: e + this.xOffset,
			y1: ql(this.ctx.yRange),
			x2: e + this.xOffset,
			y2: Kl(this.ctx.yRange)
		}))] : this.xCoord != null && (e = [...e, {
			x1: this.xCoord + this.xOffset,
			y1: ql(this.ctx.yRange),
			x2: this.xCoord + this.xOffset,
			y2: Kl(this.ctx.yRange)
		}])), (t === "y" || t === "both") && (Array.isArray(this.yCoord) ? e = [...e, ...this.yCoord.filter(tp).map((e) => ({
			x1: ql(this.ctx.xRange),
			y1: e + this.yOffset,
			x2: Kl(this.ctx.xRange),
			y2: e + this.yOffset
		}))] : this.yCoord != null && (e = [...e, {
			x1: ql(this.ctx.xRange),
			y1: this.yCoord + this.yOffset,
			x2: Kl(this.ctx.xRange),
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
	#C = /* @__PURE__ */ N(() => {
		let e = {
			x: 0,
			y: 0,
			width: 0,
			height: 0
		};
		if (!this.highlightData) return e;
		if (this.ctx.facetBand) return {
			x: ql(this.ctx.xRange),
			y: ql(this.ctx.yRange),
			width: Kl(this.ctx.xRange) - ql(this.ctx.xRange),
			height: Kl(this.ctx.yRange) - ql(this.ctx.yRange)
		};
		let t = this.axis;
		if (t === "x" || t === "both") {
			if (Array.isArray(this.xCoord)) e.x = ql(this.xCoord), e.width = Kl(this.xCoord) - ql(this.xCoord);
			else if (i1(this.ctx.xScale)) e.x = this.xCoord - this.ctx.xScale.padding() * this.ctx.xScale.step() / 2, e.width = this.ctx.xScale.step();
			else if (this.ctx.xInterval) {
				let t = this.ctx.xInterval.floor(this.xValue), n = this.ctx.xInterval.offset(t), r = this.ctx.xScale(t), i = this.ctx.xScale(n);
				e.x = Math.min(r, i), e.width = Math.abs(i - r);
			} else {
				let t = this.ctx.flatData.findIndex((e) => Number(this.x(e)) === Number(this.x(this.highlightData))), n = t + 1 === this.ctx.flatData.length ? Kl(this.ctx.xDomain) : this.x(this.ctx.flatData[t + 1]);
				e.x = this.xCoord, e.width = (this.ctx.xScale(n) ?? 0) - (this.xCoord ?? 0);
			}
			t === "x" && (e.y = ql(this.ctx.yRange), e.height = Kl(this.ctx.yRange) - ql(this.ctx.yRange));
		}
		if (t === "y" || t === "both") {
			if (Array.isArray(this.yCoord)) e.y = ql(this.yCoord), e.height = Kl(this.yCoord) - ql(this.yCoord);
			else if (i1(this.ctx.yScale)) e.y = this.yCoord - this.ctx.yScale.padding() * this.ctx.yScale.step() / 2, e.height = this.ctx.yScale.step();
			else if (this.ctx.yInterval) {
				let t = this.ctx.yInterval.floor(this.yValue), n = this.ctx.yInterval.offset(t), r = this.ctx.yScale(t), i = this.ctx.yScale(n);
				e.y = Math.min(r, i), e.height = Math.abs(i - r);
			} else {
				let t = this.ctx.flatData.findIndex((e) => Number(this.y(e)) === Number(this.y(this.highlightData))), n = t + 1 === this.ctx.flatData.length ? Kl(this.ctx.yDomain) : this.y(this.ctx.flatData[t + 1]);
				e.y = this.yCoord, e.height = (this.ctx.yScale(n) ?? 0) - (this.yCoord ?? 0);
			}
			t === "y" && (e.width = Kl(this.ctx.xRange));
		}
		return e;
	});
	get area() {
		return I(this.#C);
	}
	set area(e) {
		F(this.#C, e);
	}
	#w(e) {
		return this.ctx.cChannel && this.ctx.series.isDefaultSeries ? this.ctx.cGet(this.highlightData) ?? e.color ?? "" : e.color ?? "";
	}
	#T = /* @__PURE__ */ N(() => {
		let e = this.#n?.();
		if (!I(this.#t).facetAll || !e || !this.highlightData) return null;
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
	#E = /* @__PURE__ */ N(() => {
		let e = [];
		if (!this.highlightData) return e;
		if (!this.inPanel) return I(this.#T) ? [I(this.#T)] : e;
		let t = I(this.#t), n = this.ctx.valueAxis !== "z";
		if (n && t.data === void 0 && this.ctx.cGroups && this.ctx.series.isDefaultSeries && !Xy(this.ctx.tooltip.mode)) {
			let e = this.ctx.valueAxis === "y" ? this.ctx.y : this.ctx.x, t = (this.#n?.().data ?? X_(this.ctx.flatData)).filter((e) => Q_(this.x(e), this.xValue));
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
			}).filter(tp);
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
		}).filter(tp);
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
				}).filter(tp));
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
			}).filter(tp);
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
				}).filter(tp));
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
			}).filter(tp);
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
		return I(this.#E);
	}
	set points(e) {
		F(this.#E, e);
	}
}, YA, XA = t((() => {
	X(), hm(), jD(), n1(), D1(), X1(), YA = class {
		#e = () => ({});
		#t = /* @__PURE__ */ N(() => this.#e());
		ctx = x1();
		constructor(e) {
			this.#e = e;
		}
		#n = /* @__PURE__ */ N(() => {
			let e = I(this.#t).seriesKey;
			return e ? this.ctx.series.series.find((t) => t.key === e) : void 0;
		});
		get series() {
			return I(this.#n);
		}
		set series(e) {
			F(this.#n, e);
		}
		#r = /* @__PURE__ */ N(() => this.ctx.series.valueAccessor(I(this.#t).seriesKey));
		get seriesAccessor() {
			return I(this.#r);
		}
		set seriesAccessor(e) {
			F(this.#r, e);
		}
		#i = /* @__PURE__ */ N(() => this.ctx.stackAccessorsFor({
			seriesKey: I(this.#t).seriesKey,
			stacksImplicitly: !0
		}));
		get stackAccessors() {
			return I(this.#i);
		}
		set stackAccessors(e) {
			F(this.#i, e);
		}
		#a = /* @__PURE__ */ N(() => I(this.#t).x ?? (this.ctx.valueAxis === "x" ? this.stackAccessors?.value ?? this.seriesAccessor : void 0) ?? this.ctx.x);
		get x() {
			return I(this.#a);
		}
		set x(e) {
			F(this.#a, e);
		}
		#o = /* @__PURE__ */ N(() => I(this.#t).y ?? (this.ctx.valueAxis === "y" ? this.stackAccessors?.value ?? this.seriesAccessor : void 0) ?? this.ctx.y);
		get y() {
			return I(this.#o);
		}
		set y(e) {
			F(this.#o, e);
		}
		#s = /* @__PURE__ */ N(() => I(this.#t).x1);
		get x1() {
			return I(this.#s);
		}
		set x1(e) {
			F(this.#s, e);
		}
		#c = /* @__PURE__ */ N(() => I(this.#t).y1);
		get y1() {
			return I(this.#c);
		}
		set y1(e) {
			F(this.#c, e);
		}
		#l = /* @__PURE__ */ N(() => {
			let e = I(this.#t).seriesKey;
			return e ? this.ctx.series.visibleSeries.findIndex((t) => t.key === e) : void 0;
		});
		get seriesIndex() {
			return I(this.#l);
		}
		set seriesIndex(e) {
			F(this.#l, e);
		}
		#u = /* @__PURE__ */ N(() => this.ctx.series.visibleSeries.length);
		get seriesCount() {
			return I(this.#u);
		}
		set seriesCount(e) {
			F(this.#u, e);
		}
		#d = /* @__PURE__ */ N(() => {
			let e = I(this.#t).stackPadding ?? 0;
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
			return I(this.#d);
		}
		set stackInsets(e) {
			F(this.#d, e);
		}
		#f = /* @__PURE__ */ N(() => I(this.#t).insets ?? this.stackInsets);
		get insets() {
			return I(this.#f);
		}
		set insets(e) {
			F(this.#f, e);
		}
		#p = /* @__PURE__ */ N(() => DD(this.ctx, () => ({
			x: this.x,
			y: this.y,
			x1: this.x1,
			y1: this.y1,
			insets: this.insets
		})));
		get getDimensions() {
			return I(this.#p);
		}
		set getDimensions(e) {
			F(this.#p, e);
		}
		#m = /* @__PURE__ */ N(() => {
			if (this.ctx.valueAxis !== "z") return null;
			let e = I(this.#t).data, t = ED(this.insets), n = (e, t, n, r, i, a) => {
				let o = r && n, s = (e(t) ?? 0) + (o ? n(r()) ?? 0 : 0) + i, c = (o ? n.bandwidth?.() : e.bandwidth?.()) ?? 0;
				return [s, Math.max(0, c - i - a)];
			}, r = this.x1 ?? this.ctx.config.x1, i = this.y1 ?? this.ctx.config.y1, [a, o] = n(this.ctx.xScale, Y_(this.x)(e), this.ctx.x1Scale, r == null ? null : () => Y_(r)(e), t.left, t.right), [s, c] = n(this.ctx.yScale, Y_(this.y)(e), this.ctx.y1Scale, i == null ? null : () => Y_(i)(e), t.top, t.bottom);
			return {
				x: a,
				y: s,
				width: o,
				height: c
			};
		});
		#h = /* @__PURE__ */ N(() => {
			if (this.ctx.valueAxis !== "z") return;
			let e = I(this.#t).data, t = this.stackAccessors?.value(e) ?? this.ctx.z(e), [n, r] = Array.isArray(t) ? t : [0, t], i = this.ctx.zScale(Number(n) || 0), a = this.ctx.zScale(Number(r) || 0);
			return [Math.min(i, a), Math.max(i, a)];
		});
		get zExtent() {
			return I(this.#h);
		}
		set zExtent(e) {
			F(this.#h, e);
		}
		#g = /* @__PURE__ */ N(() => I(this.#m) ?? this.getDimensions(I(this.#t).data) ?? {
			x: 0,
			y: 0,
			width: 0,
			height: 0
		});
		get scaleDimensions() {
			return I(this.#g);
		}
		set scaleDimensions(e) {
			F(this.#g, e);
		}
		#_ = /* @__PURE__ */ N(() => {
			let { x: e, y: t, width: n, height: r } = this.scaleDimensions, i = I(this.#t);
			return i.width != null && (e += (n - i.width) / 2, n = i.width), i.height != null && (t += (r - i.height) / 2, r = i.height), {
				x: e,
				y: t,
				width: n,
				height: r
			};
		});
		get dimensions() {
			return I(this.#_);
		}
		set dimensions(e) {
			F(this.#_, e);
		}
		#v = /* @__PURE__ */ N(() => Y_(this.ctx.valueAxis === "y" ? this.y : this.x));
		get valueAccessor() {
			return I(this.#v);
		}
		set valueAccessor(e) {
			F(this.#v, e);
		}
		#y = /* @__PURE__ */ N(() => {
			let e = this.valueAccessor(I(this.#t).data);
			return Array.isArray(e) ? Mu(e) : e;
		});
		get resolvedValue() {
			return I(this.#y);
		}
		set resolvedValue(e) {
			F(this.#y, e);
		}
		#b = /* @__PURE__ */ N(() => {
			let e = Y1(I(this.#t).rounded, I(this.#t).data) ?? "all";
			return e === "edge" ? this.ctx.valueAxis === "y" ? this.resolvedValue >= 0 && this.ctx.yRange[0] > this.ctx.yRange[1] ? "top" : "bottom" : this.resolvedValue >= 0 && this.ctx.xRange[0] < this.ctx.xRange[1] ? "right" : "left" : e;
		});
		get rounded() {
			return I(this.#b);
		}
		set rounded(e) {
			F(this.#b, e);
		}
		#x = /* @__PURE__ */ N(() => {
			let e = I(this.#t).radius ?? 0, t = this.rounded, n = [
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
			return I(this.#x);
		}
		set corners(e) {
			F(this.#x, e);
		}
		#S = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
			return e.initialY ?? (e.motion && this.ctx.valueAxis === "y" ? Math.max(this.ctx.yRange[0], this.ctx.yRange[1]) : void 0);
		});
		get resolvedInitialY() {
			return I(this.#S);
		}
		set resolvedInitialY(e) {
			F(this.#S, e);
		}
		#C = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
			return e.initialHeight ?? (e.motion && this.ctx.valueAxis === "y" ? 0 : void 0);
		});
		get resolvedInitialHeight() {
			return I(this.#C);
		}
		set resolvedInitialHeight(e) {
			F(this.#C, e);
		}
		#w = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
			return e.initialX ?? (e.motion && this.ctx.valueAxis === "x" ? Math.min(this.ctx.xRange[0], this.ctx.xRange[1]) : void 0);
		});
		get resolvedInitialX() {
			return I(this.#w);
		}
		set resolvedInitialX(e) {
			F(this.#w, e);
		}
		#T = /* @__PURE__ */ N(() => {
			let e = I(this.#t);
			return e.initialWidth ?? (e.motion && this.ctx.valueAxis === "x" ? 0 : void 0);
		});
		get resolvedInitialWidth() {
			return I(this.#T);
		}
		set resolvedInitialWidth(e) {
			F(this.#T, e);
		}
	};
}));
// node_modules/layerchart/dist/components/Bar/Bar.base.svelte
function ZA(e, t) {
	A(t, !0);
	let n = Y(t, "stackPadding", 3, 0), r = Y(t, "stroke", 3, "black"), i = Y(t, "strokeWidth", 3, 0), a = Y(t, "radius", 3, 0), o = Y(t, "rounded", 3, "all"), s = /* @__PURE__ */ q(t, QA), c = /* @__PURE__ */ N(() => r() === null || r() === void 0 ? "black" : r()), l = /* @__PURE__ */ N(() => Y1(t.fillOpacity, t.data)), u = /* @__PURE__ */ N(() => Y1(i(), t.data)), d = /* @__PURE__ */ N(() => Y1(t.opacity, t.data)), f = new YA(() => ({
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
	var g = V(), _ = L(g), v = (e) => {
		var n = V(), r = L(n);
		{
			let e = /* @__PURE__ */ N(() => f.dimensions.y + f.dimensions.height), n = /* @__PURE__ */ N(() => f.dimensions.x + f.dimensions.width), i = /* @__PURE__ */ N(() => sv(s, "lc-bar"));
			K(r, () => t.Arc, (r, o) => {
				o(r, J({
					get innerRadius() {
						return f.dimensions.y;
					},
					get outerRadius() {
						return I(e);
					},
					get startAngle() {
						return f.dimensions.x;
					},
					get endAngle() {
						return I(n);
					},
					get fill() {
						return t.fill;
					},
					get fillOpacity() {
						return I(l);
					},
					get stroke() {
						return I(c);
					},
					get strokeWidth() {
						return I(u);
					},
					get opacity() {
						return I(d);
					},
					get cornerRadius() {
						return a();
					},
					onpointerenter: p,
					onpointermove: m,
					onpointerleave: h
				}, () => I(i)));
			});
		}
		H(e, n);
	}, y = (e) => {
		var n = V(), r = L(n);
		{
			let e = /* @__PURE__ */ N(() => sv(s, "lc-bar"));
			K(r, () => t.Rect, (n, r) => {
				r(n, J({
					get fill() {
						return t.fill;
					},
					get fillOpacity() {
						return I(l);
					},
					get stroke() {
						return I(c);
					},
					get strokeWidth() {
						return I(u);
					},
					get opacity() {
						return I(d);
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
				}, () => I(e)));
			});
		}
		H(e, n);
	};
	W(_, (e) => {
		f.ctx.radial && t.Arc ? e(v) : e(y, -1);
	}), H(e, g), j();
}
var QA, $A = t((() => {
	z(), B(), X(), cv(), X1(), XA(), QA = /* @__PURE__ */ new Set(/* @__PURE__ */ "$$slots.$$events.$$legacy.Rect.Arc.data.x.y.x1.y1.seriesKey.stackPadding.fill.fillOpacity.stroke.strokeWidth.opacity.radius.rounded.motion.insets.initialX.initialY.initialHeight.initialWidth.width.height.tooltip.onpointerenter.onpointermove.onpointerleave".split("."));
}));
// node_modules/layerchart/dist/components/Bar/Bar.svg.svelte
function ej(e, t) {
	let n = /* @__PURE__ */ q(t, tj);
	ZA(e, J({
		get Rect() {
			return ID;
		},
		get Arc() {
			return Y9;
		}
	}, () => n));
}
var tj, nj = t((() => {
	z(), B(), X(), $A(), BD(), Z9(), tj = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Bar/Bar.canvas.svelte
function rj(e, t) {
	let n = /* @__PURE__ */ q(t, ij);
	ZA(e, J({
		get Rect() {
			return JD;
		},
		get Arc() {
			return Q9;
		}
	}, () => n));
}
var ij, aj = t((() => {
	z(), B(), X(), $A(), XD(), eS(), ij = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
// node_modules/layerchart/dist/components/Bar/Bar.html.svelte
function oj(e, t) {
	let n = /* @__PURE__ */ q(t, sj);
	ZA(e, J({ get Rect() {
		return iO;
	} }, () => n));
}
var sj, cj = t((() => {
	z(), B(), X(), $A(), cO(), sj = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
})), lj = /* @__PURE__ */ n({ default: () => uj });
function uj(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, dj);
	var i = V(), a = L(i), o = (e) => {
		ej(e, J(() => r));
	}, s = (e) => {
		rj(e, J(() => r));
	}, c = (e) => {
		oj(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
var dj, fj = t((() => {
	z(), B(), X(), R1(), nj(), aj(), cj(), dj = /* @__PURE__ */ new Set([
		"$$slots",
		"$$events",
		"$$legacy"
	]);
}));
z(), B(), X(), cv(), D1();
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
]), mj = /* @__PURE__ */ wo("<!> <!> <!>", 1);
function hj(e, t) {
	A(t, !0);
	let n = Y(t, "points", 3, !1), r = Y(t, "lines", 3, !1), i = Y(t, "shadows", 3, !1), a = Y(t, "area", 3, !1), o = Y(t, "bar", 3, !1), s = /* @__PURE__ */ q(t, pj), c = x1(), l = /* @__PURE__ */ N(() => t.motion ?? "spring"), u = /* @__PURE__ */ N(() => c.props.transform?.mode === "domain" ? JSON.stringify([c.xScale, c.yScale].map((e) => [e.domain(), e.range()])) : null), d = new JA(() => ({
		...s,
		points: n(),
		lines: r(),
		shadows: i(),
		area: a(),
		bar: o(),
		opacity: t.opacity,
		motion: I(l)
	}));
	var f = V(), p = L(f), m = (e) => {
		var s = mj(), c = L(s);
		hs(c, () => I(u), (e) => {
			var n = V(), r = L(n), i = (e) => {
				var n = V(), r = L(n), i = (e) => {
					var t = V();
					U(L(t), a, () => ({ area: d.area })), H(e, t);
				}, o = (e) => {
					var n = V(), r = L(n);
					{
						let e = /* @__PURE__ */ N(() => I(l) === "spring" ? "spring" : void 0), n = /* @__PURE__ */ N(() => d.area.x + d.area.width), i = /* @__PURE__ */ N(() => d.area.y + d.area.height), a = /* @__PURE__ */ N(() => t.onAreaClick && ((e) => t.onAreaClick(e, { data: d.highlightData })));
						K(r, () => t.Arc, (r, o) => {
							o(r, {
								get motion() {
									return I(e);
								},
								get startAngle() {
									return d.area.x;
								},
								get endAngle() {
									return I(n);
								},
								get innerRadius() {
									return d.area.y;
								},
								get outerRadius() {
									return I(i);
								},
								get opacity() {
									return t.opacity;
								},
								class: "lc-highlight-area",
								get onclick() {
									return I(a);
								}
							});
						});
					}
					H(e, n);
				}, s = (e) => {
					var n = V(), r = L(n);
					{
						let e = /* @__PURE__ */ N(() => I(l) === "spring" ? "spring" : void 0), n = /* @__PURE__ */ N(() => sv(a(), "lc-highlight-area")), i = /* @__PURE__ */ N(() => t.onAreaClick && ((e) => t.onAreaClick(e, { data: d.highlightData })));
						K(r, () => t.Rect, (r, a) => {
							a(r, J({
								get motion() {
									return I(e);
								},
								get opacity() {
									return t.opacity;
								}
							}, () => d.area, () => I(n), { get onclick() {
								return I(i);
							} }));
						});
					}
					H(e, n);
				};
				W(r, (e) => {
					typeof a() == "function" ? e(i) : d.ctx.radial ? e(o, 1) : e(s, -1);
				}), H(e, n);
			};
			W(r, (e) => {
				a() && d.inPanel && e(i);
			}), H(e, n);
		});
		var f = R(c, 2), p = (e) => {
			var n = V(), r = L(n), i = (e) => {
				var t = V();
				U(L(t), o), H(e, t);
			}, a = (e) => {
				var n = V();
				ls(L(n), () => Promise.resolve().then(() => (fj(), lj)), null, (e, n) => {
					var r = /* @__PURE__ */ N(() => {
						var { default: e } = I(n);
						return { Bar: e };
					}), i = /* @__PURE__ */ N(() => I(r).Bar), a = V(), s = L(a);
					{
						let e = /* @__PURE__ */ N(() => I(l) === "spring" ? "spring" : void 0), n = /* @__PURE__ */ N(() => sv(o(), "lc-highlight-bar")), r = /* @__PURE__ */ N(() => t.onBarClick && ((e) => t.onBarClick(e, { data: d.highlightData })));
						K(s, () => I(i), (i, a) => {
							a(i, J({
								get motion() {
									return I(e);
								},
								get data() {
									return d.highlightData;
								},
								get opacity() {
									return t.opacity;
								}
							}, () => I(n), { get onclick() {
								return I(r);
							} }));
						});
					}
					H(e, a);
				}), H(e, n);
			};
			W(r, (e) => {
				typeof o() == "function" ? e(i) : e(a, -1);
			}), H(e, n);
		};
		W(f, (e) => {
			o() && d.inPanel && e(p);
		}), hs(R(f, 2), () => I(u), (e) => {
			var a = mj(), o = L(a), s = (e) => {
				var n = V(), i = L(n), a = (e) => {
					var t = V();
					U(L(t), r, () => ({ lines: d.lines })), H(e, t);
				}, o = (e) => {
					var n = V();
					Ps(L(n), 17, () => d.lines, Os, (e, n) => {
						var i = V(), a = L(i);
						{
							let e = /* @__PURE__ */ N(() => I(l) === "spring" ? "spring" : void 0), i = /* @__PURE__ */ N(() => sv(r(), "lc-highlight-line"));
							K(a, () => t.Line, (r, a) => {
								a(r, J({
									get motion() {
										return I(e);
									},
									get x1() {
										return I(n).x1;
									},
									get y1() {
										return I(n).y1;
									},
									get x2() {
										return I(n).x2;
									},
									get y2() {
										return I(n).y2;
									},
									dashArray: [2, 2],
									get opacity() {
										return t.opacity;
									}
								}, () => I(i)));
							});
						}
						H(e, i);
					}), H(e, n);
				};
				W(i, (e) => {
					typeof r() == "function" ? e(a) : e(o, -1);
				}), H(e, n);
			};
			W(o, (e) => {
				r() && e(s);
			});
			var c = R(o, 2), u = (e) => {
				let n = /* @__PURE__ */ N(() => {
					let { r: e, ...t } = typeof i() == "object" ? i() : {};
					return {
						_r: e,
						shadowProps: t
					};
				}), r = /* @__PURE__ */ N(() => d.ctx.isometric.HighlightShadows);
				var a = V();
				K(L(a), () => I(r), (e, r) => {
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
							return I(n).shadowProps;
						}
					});
				}), H(e, a);
			};
			W(c, (e) => {
				i() && d.shadows.length && e(u);
			});
			var f = R(c, 2), p = (e) => {
				var r = V(), i = L(r), a = (e) => {
					var t = V();
					U(L(t), n, () => ({ points: d.points })), H(e, t);
				}, o = (e) => {
					var r = V();
					Ps(L(r), 17, () => d.points, Os, (e, r) => {
						let i = /* @__PURE__ */ N(() => t.opacity ?? (I(r).seriesKey ? d.ctx.series.isHighlighted(I(r).seriesKey, !0) ? 1 : .1 : void 0));
						var a = V(), o = L(a);
						{
							let e = /* @__PURE__ */ N(() => I(l) === "spring" ? "spring" : void 0), a = /* @__PURE__ */ N(() => I(r).r ?? 4), s = /* @__PURE__ */ N(() => I(r).r ? 2 : 6), c = /* @__PURE__ */ N(() => d.lift != null), u = /* @__PURE__ */ N(() => sv(n(), "lc-highlight-point")), f = /* @__PURE__ */ N(() => t.onPointClick && ((e) => {
								e.stopPropagation();
							})), p = /* @__PURE__ */ N(() => t.onPointClick && ((e) => t.onPointClick(e, {
								point: I(r),
								data: d.highlightData
							})));
							K(o, () => t.Circle, (n, o) => {
								o(n, J({
									get motion() {
										return I(e);
									},
									get cx() {
										return I(r).x;
									},
									get cy() {
										return I(r).y;
									},
									get fill() {
										return I(r).fill;
									},
									get r() {
										return I(a);
									},
									get strokeWidth() {
										return I(s);
									},
									get opacity() {
										return I(i);
									},
									get viewport() {
										return I(c);
									}
								}, () => I(u), {
									get onpointerdown() {
										return I(f);
									},
									get onclick() {
										return I(p);
									},
									onpointerenter: (e) => {
										t.onPointClick && (b1(e.target).style.cursor = "pointer"), I(r).seriesKey && (d.ctx.series.highlightKey = I(r).seriesKey), t.onPointEnter?.(e, {
											point: I(r),
											data: d.highlightData
										});
									},
									onpointerleave: (e) => {
										t.onPointClick && (b1(e.target).style.cursor = "default"), I(r).seriesKey && (d.ctx.series.highlightKey = null), t.onPointLeave?.(e, {
											point: I(r),
											data: d.highlightData
										});
									}
								}));
							});
						}
						H(e, a);
					}), H(e, r);
				};
				W(i, (e) => {
					typeof n() == "function" ? e(a) : e(o, -1);
				}), H(e, r);
			};
			W(f, (e) => {
				n() && e(p);
			}), H(e, a);
		}), H(e, s);
	};
	W(p, (e) => {
		d.highlightData && e(m);
	}), H(e, f), j();
}
z(), B(), X(), S7(), hT(), Rw(), BD(), Z9();
var gj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function _j(e, t) {
	let n = /* @__PURE__ */ q(t, gj);
	hj(e, J({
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
z(), B(), X(), Q7(), OT(), ST(), XD(), eS();
var vj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function yj(e, t) {
	let n = /* @__PURE__ */ q(t, vj);
	hj(e, J({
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
z(), B(), X(), qT(), IT(), cO(), Z9();
var bj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function xj(e, t) {
	let n = /* @__PURE__ */ q(t, bj);
	hj(e, J({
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
z(), B(), X(), R1();
var Sj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Cj(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, Sj);
	var i = V(), a = L(i), o = (e) => {
		_j(e, J(() => r));
	}, s = (e) => {
		yj(e, J(() => r));
	}, c = (e) => {
		xj(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
z(), B(), X();
var wj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Tj(e, t) {
	let n = /* @__PURE__ */ q(t, wj);
	Jk(e, J({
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
z(), B(), X();
var Ej = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"ref",
	"context"
]);
function Dj(e, t) {
	A(t, !0);
	let n = Y(t, "ref", 15), r = Y(t, "context", 15), i = /* @__PURE__ */ q(t, Ej);
	mw(e, J({ get ChartChildren() {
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
	})), j();
}
X(), D1(), m0(), c0();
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
	#t = /* @__PURE__ */ N(() => {
		let e = this.#e().seriesKey;
		return e ? this.ctx.series.series.find((t) => t.key === e) : void 0;
	});
	get series() {
		return I(this.#t);
	}
	set series(e) {
		F(this.#t, e);
	}
	#n = /* @__PURE__ */ N(() => this.series?.data);
	get seriesData() {
		return I(this.#n);
	}
	set seriesData(e) {
		F(this.#n, e);
	}
	#r = /* @__PURE__ */ N(() => this.markData(this.#e().data, this.seriesData));
	get data() {
		return I(this.#r);
	}
	set data(e) {
		F(this.#r, e);
	}
	#i = l0();
	#a = /* @__PURE__ */ N(() => {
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
		return I(this.#a);
	}
	set paintedData(e) {
		F(this.#a, e);
	}
};
z(), B(), X(), cv();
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
	A(t, !0);
	let n = Y(t, "key", 3, (e, t) => t), r = Y(t, "onBarClick", 3, () => {}), i = Y(t, "radius", 3, 0), a = Y(t, "strokeWidth", 3, 0), o = Y(t, "stroke", 3, "black"), s = Y(t, "stackPadding", 3, 0), c = /* @__PURE__ */ q(t, kj), l = new Oj(() => ({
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
	var u = V();
	K(L(u), () => t.Group, (e, u) => {
		u(e, {
			class: "lc-bars",
			children: (e, u) => {
				var d = V(), f = L(d), p = (e) => {
					var n = V();
					U(L(n), () => t.children), H(e, n);
				}, m = (e) => {
					var u = V();
					Ps(L(u), 19, () => l.paintedData, (e, t) => n()(e, t), (e, n) => {
						var u = V(), d = L(u);
						{
							let e = /* @__PURE__ */ N(() => t.fill ?? l.series?.color ?? (l.ctx.config.c ? l.ctx.cGet(I(n)) : null)), u = /* @__PURE__ */ N(() => sv(c, "lc-bars-bar"));
							K(d, () => t.Bar, (c, l) => {
								l(c, J({
									get data() {
										return I(n);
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
										return I(e);
									},
									onclick: (e) => r()(e, { data: I(n) })
								}, () => I(u)));
							});
						}
						H(e, u);
					}), H(e, u);
				};
				W(f, (e) => {
					t.children ? e(p) : e(m, -1);
				}), H(e, d);
			},
			$$slots: { default: !0 }
		});
	}), H(e, u), j();
}
z(), B(), X(), nj(), I0();
var jj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Mj(e, t) {
	let n = /* @__PURE__ */ q(t, jj);
	Aj(e, J({
		get Bar() {
			return ej;
		},
		get Group() {
			return N0;
		}
	}, () => n));
}
z(), B(), X(), aj(), z0();
var Nj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Pj(e, t) {
	let n = /* @__PURE__ */ q(t, Nj);
	Aj(e, J({
		get Bar() {
			return rj;
		},
		get Group() {
			return L0;
		}
	}, () => n));
}
z(), B(), X(), cj(), U0();
var Fj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Ij(e, t) {
	let n = /* @__PURE__ */ q(t, Fj);
	Aj(e, J({
		get Bar() {
			return oj;
		},
		get Group() {
			return B0;
		}
	}, () => n));
}
z(), B(), X(), R1();
var Lj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Rj(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, Lj);
	var i = V(), a = L(i), o = (e) => {
		Mj(e, J(() => r));
	}, s = (e) => {
		Pj(e, J(() => r));
	}, c = (e) => {
		Ij(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
z(), B(), X(), ys(), uu(), n1(), D1(), g1();
var zj = /* @__PURE__ */ wo("<!> <!> <!> <!> <!> <!> <!>", 1);
function Bj(e, t) {
	A(t, !0);
	let n = x1(), r = Y(t, "iqrMultiplier", 3, 1.5), i = Y(t, "capWidth", 3, .5), a = Y(t, "radius", 3, 0), o = Y(t, "outlierRadius", 3, 3), s = Y(t, "strokeWidth", 3, 1);
	n.registerComponent({
		name: "BoxPlot",
		kind: "composite-mark"
	});
	let c = /* @__PURE__ */ N(() => {
		if (!t.values) return null;
		let e = Y_(t.values)(t.data);
		if (!e || !Array.isArray(e) || e.length === 0) return null;
		let n = Float64Array.from(e).sort(), i = Zl(n, .25), a = Zl(n, .75), o = Zl(n, .5), s = a - i, c = i - r() * s, l = a + r() * s, u = [], d = 1e400, f = -1e400;
		for (let e of n) e < c || e > l ? u.push(e) : (e < d && (d = e), e > f && (f = e));
		return d === 1e400 && (d = i), f === -1e400 && (f = a), {
			min: d,
			q1: i,
			median: o,
			q3: a,
			max: f,
			outliers: u
		};
	}), l = /* @__PURE__ */ N(() => t.min == null ? I(c)?.min : Y_(t.min)(t.data)), u = /* @__PURE__ */ N(() => t.q1 == null ? I(c)?.q1 : Y_(t.q1)(t.data)), d = /* @__PURE__ */ N(() => t.median == null ? I(c)?.median : Y_(t.median)(t.data)), f = /* @__PURE__ */ N(() => t.q3 == null ? I(c)?.q3 : Y_(t.q3)(t.data)), p = /* @__PURE__ */ N(() => t.max == null ? I(c)?.max : Y_(t.max)(t.data)), m = /* @__PURE__ */ N(() => t.outliers == null ? I(c)?.outliers ?? [] : Y_(t.outliers)(t.data) ?? []), h = /* @__PURE__ */ N(() => n.valueAxis === "y"), g = /* @__PURE__ */ N(() => {
		let e = I(h) ? n.x : n.y, r = I(h) ? n.xScale : n.yScale;
		return r(e(t.data)) + (i1(r) ? r.bandwidth() : 0) / 2;
	}), _ = /* @__PURE__ */ N(() => {
		if (t.width != null) return t.width;
		let e = I(h) ? n.xScale : n.yScale;
		return i1(e) ? e.bandwidth() * .6 : 20;
	}), v = /* @__PURE__ */ N(() => I(_) * i()), y = /* @__PURE__ */ N(() => I(h) ? n.yScale : n.xScale), b = /* @__PURE__ */ N(() => I(l) == null ? 0 : I(y)(I(l))), x = /* @__PURE__ */ N(() => I(u) == null ? 0 : I(y)(I(u))), S = /* @__PURE__ */ N(() => I(d) == null ? 0 : I(y)(I(d))), C = /* @__PURE__ */ N(() => I(f) == null ? 0 : I(y)(I(f))), w = /* @__PURE__ */ N(() => I(p) == null ? 0 : I(y)(I(p))), T = (e) => {
		t.onpointerenter?.(e), t.tooltip && n.tooltip.show(e, t.data);
	}, E = (e) => {
		t.onpointermove?.(e), t.tooltip && n.tooltip.show(e, t.data);
	}, D = (e) => {
		t.onpointerleave?.(e), t.tooltip && n.tooltip.hide();
	};
	var O = V(), k = L(O), ee = (e) => {
		var n = V();
		K(L(n), () => t.Group, (e, n) => {
			n(e, {
				class: "lc-boxplot",
				get opacity() {
					return t.opacity;
				},
				onpointerenter: T,
				onpointermove: E,
				onpointerleave: D,
				children: (e, n) => {
					var r = V(), i = L(r), c = (e) => {
						var n = zj(), r = L(n);
						{
							let e = /* @__PURE__ */ N(() => G("lc-boxplot-whisker", t.class));
							K(r, () => t.Line, (n, r) => {
								r(n, {
									get x1() {
										return I(g);
									},
									get y1() {
										return I(b);
									},
									get x2() {
										return I(g);
									},
									get y2() {
										return I(x);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return I(e);
									}
								});
							});
						}
						var i = R(r, 2);
						{
							let e = /* @__PURE__ */ N(() => G("lc-boxplot-whisker", t.class));
							K(i, () => t.Line, (n, r) => {
								r(n, {
									get x1() {
										return I(g);
									},
									get y1() {
										return I(C);
									},
									get x2() {
										return I(g);
									},
									get y2() {
										return I(w);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return I(e);
									}
								});
							});
						}
						var c = R(i, 2);
						{
							let e = /* @__PURE__ */ N(() => I(g) - I(v) / 2), n = /* @__PURE__ */ N(() => I(g) + I(v) / 2), r = /* @__PURE__ */ N(() => G("lc-boxplot-cap", t.class));
							K(c, () => t.Line, (i, a) => {
								a(i, {
									get x1() {
										return I(e);
									},
									get y1() {
										return I(b);
									},
									get x2() {
										return I(n);
									},
									get y2() {
										return I(b);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return I(r);
									}
								});
							});
						}
						var l = R(c, 2);
						{
							let e = /* @__PURE__ */ N(() => I(g) - I(v) / 2), n = /* @__PURE__ */ N(() => I(g) + I(v) / 2), r = /* @__PURE__ */ N(() => G("lc-boxplot-cap", t.class));
							K(l, () => t.Line, (i, a) => {
								a(i, {
									get x1() {
										return I(e);
									},
									get y1() {
										return I(w);
									},
									get x2() {
										return I(n);
									},
									get y2() {
										return I(w);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return I(r);
									}
								});
							});
						}
						var u = R(l, 2);
						{
							let e = /* @__PURE__ */ N(() => I(g) - I(_) / 2), n = /* @__PURE__ */ N(() => Math.min(I(x), I(C))), r = /* @__PURE__ */ N(() => Math.abs(I(C) - I(x))), i = /* @__PURE__ */ N(() => G("lc-boxplot-box", t.class));
							K(u, () => t.Rect, (o, c) => {
								c(o, {
									get x() {
										return I(e);
									},
									get y() {
										return I(n);
									},
									get width() {
										return I(_);
									},
									get height() {
										return I(r);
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
										return I(i);
									}
								});
							});
						}
						var d = R(u, 2);
						{
							let e = /* @__PURE__ */ N(() => I(g) - I(_) / 2), n = /* @__PURE__ */ N(() => I(g) + I(_) / 2), r = /* @__PURE__ */ N(() => s() * 2), i = /* @__PURE__ */ N(() => G("lc-boxplot-median", t.class));
							K(d, () => t.Line, (a, o) => {
								o(a, {
									get x1() {
										return I(e);
									},
									get y1() {
										return I(S);
									},
									get x2() {
										return I(n);
									},
									get y2() {
										return I(S);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return I(r);
									},
									get class() {
										return I(i);
									}
								});
							});
						}
						Ps(R(d, 2), 17, () => I(m), Os, (e, n) => {
							var r = V(), i = L(r);
							{
								let e = /* @__PURE__ */ N(() => I(y)(I(n))), r = /* @__PURE__ */ N(() => G("lc-boxplot-outlier", t.class));
								K(i, () => t.Circle, (n, i) => {
									i(n, {
										get cx() {
											return I(g);
										},
										get cy() {
											return I(e);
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
											return I(r);
										}
									});
								});
							}
							H(e, r);
						}), H(e, n);
					}, l = (e) => {
						var n = zj(), r = L(n);
						{
							let e = /* @__PURE__ */ N(() => G("lc-boxplot-whisker", t.class));
							K(r, () => t.Line, (n, r) => {
								r(n, {
									get x1() {
										return I(b);
									},
									get y1() {
										return I(g);
									},
									get x2() {
										return I(x);
									},
									get y2() {
										return I(g);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return I(e);
									}
								});
							});
						}
						var i = R(r, 2);
						{
							let e = /* @__PURE__ */ N(() => G("lc-boxplot-whisker", t.class));
							K(i, () => t.Line, (n, r) => {
								r(n, {
									get x1() {
										return I(C);
									},
									get y1() {
										return I(g);
									},
									get x2() {
										return I(w);
									},
									get y2() {
										return I(g);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return I(e);
									}
								});
							});
						}
						var c = R(i, 2);
						{
							let e = /* @__PURE__ */ N(() => I(g) - I(v) / 2), n = /* @__PURE__ */ N(() => I(g) + I(v) / 2), r = /* @__PURE__ */ N(() => G("lc-boxplot-cap", t.class));
							K(c, () => t.Line, (i, a) => {
								a(i, {
									get x1() {
										return I(b);
									},
									get y1() {
										return I(e);
									},
									get x2() {
										return I(b);
									},
									get y2() {
										return I(n);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return I(r);
									}
								});
							});
						}
						var l = R(c, 2);
						{
							let e = /* @__PURE__ */ N(() => I(g) - I(v) / 2), n = /* @__PURE__ */ N(() => I(g) + I(v) / 2), r = /* @__PURE__ */ N(() => G("lc-boxplot-cap", t.class));
							K(l, () => t.Line, (i, a) => {
								a(i, {
									get x1() {
										return I(w);
									},
									get y1() {
										return I(e);
									},
									get x2() {
										return I(w);
									},
									get y2() {
										return I(n);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return s();
									},
									get class() {
										return I(r);
									}
								});
							});
						}
						var u = R(l, 2);
						{
							let e = /* @__PURE__ */ N(() => Math.min(I(x), I(C))), n = /* @__PURE__ */ N(() => I(g) - I(_) / 2), r = /* @__PURE__ */ N(() => Math.abs(I(C) - I(x))), i = /* @__PURE__ */ N(() => G("lc-boxplot-box", t.class));
							K(u, () => t.Rect, (o, c) => {
								c(o, {
									get x() {
										return I(e);
									},
									get y() {
										return I(n);
									},
									get width() {
										return I(r);
									},
									get height() {
										return I(_);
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
										return I(i);
									}
								});
							});
						}
						var d = R(u, 2);
						{
							let e = /* @__PURE__ */ N(() => I(g) - I(_) / 2), n = /* @__PURE__ */ N(() => I(g) + I(_) / 2), r = /* @__PURE__ */ N(() => s() * 2), i = /* @__PURE__ */ N(() => G("lc-boxplot-median", t.class));
							K(d, () => t.Line, (a, o) => {
								o(a, {
									get x1() {
										return I(S);
									},
									get y1() {
										return I(e);
									},
									get x2() {
										return I(S);
									},
									get y2() {
										return I(n);
									},
									get stroke() {
										return t.stroke;
									},
									get strokeWidth() {
										return I(r);
									},
									get class() {
										return I(i);
									}
								});
							});
						}
						Ps(R(d, 2), 17, () => I(m), Os, (e, n) => {
							var r = V(), i = L(r);
							{
								let e = /* @__PURE__ */ N(() => I(y)(I(n))), r = /* @__PURE__ */ N(() => G("lc-boxplot-outlier", t.class));
								K(i, () => t.Circle, (n, i) => {
									i(n, {
										get cx() {
											return I(e);
										},
										get cy() {
											return I(g);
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
											return I(r);
										}
									});
								});
							}
							H(e, r);
						}), H(e, n);
					};
					W(i, (e) => {
						I(h) ? e(c) : e(l, -1);
					}), H(e, r);
				},
				$$slots: { default: !0 }
			});
		}), H(e, n);
	};
	W(k, (e) => {
		I(l) != null && I(u) != null && I(d) != null && I(f) != null && I(p) != null && e(ee);
	}), H(e, O), j();
}
z(), B(), X(), I0(), BD(), Rw(), hT();
var Vj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Hj(e, t) {
	let n = /* @__PURE__ */ q(t, Vj);
	Bj(e, J({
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
z(), B(), X(), z0(), XD(), ST(), OT();
var Uj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Wj(e, t) {
	let n = /* @__PURE__ */ q(t, Uj);
	Bj(e, J({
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
z(), B(), X(), R1();
var Gj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Kj(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, Gj);
	var i = V(), a = L(i), o = (e) => {
		Hj(e, J(() => r));
	}, s = (e) => {
		Wj(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" && e(s, 1);
	}), H(e, i), j();
}
z(), B(), X(), R1(), BD(), XD(), cO();
var qj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"ref"
]);
function Jj(e, t) {
	A(t, !0);
	let n = P1(), r = Y(t, "ref", 15), i = /* @__PURE__ */ q(t, qj);
	var a = V(), o = L(a), s = (e) => {
		ID(e, J(() => i, {
			get ref() {
				return r();
			},
			set ref(e) {
				r(e);
			}
		}));
	}, c = (e) => {
		JD(e, J(() => i));
	}, l = (e) => {
		iO(e, J(() => i));
	};
	W(o, (e) => {
		n === "svg" ? e(s) : n === "canvas" ? e(c, 1) : n === "html" && e(l, 2);
	}), H(e, a), j();
}
z(), B(), X(), R1(), rT(), TT(), HT();
var Yj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy"
]);
function Xj(e, t) {
	A(t, !0);
	let n = P1(), r = /* @__PURE__ */ q(t, Yj);
	var i = V(), a = L(i), o = (e) => {
		Jw(e, J(() => r));
	}, s = (e) => {
		CT(e, J(() => r));
	}, c = (e) => {
		LT(e, J(() => r));
	};
	W(a, (e) => {
		n === "svg" ? e(o) : n === "canvas" ? e(s, 1) : n === "html" && e(c, 2);
	}), H(e, i), j();
}
// src/lib/benchData.js
var Zj = {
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
function Qj(e) {
	return `${e.toFixed(1)}×`;
}
function $j(e) {
	return e >= 100 ? Math.round(e).toString() : e >= 10 ? e.toFixed(1) : e.toFixed(2);
}
// src/lib/logScale.js
var eM = [
	.1,
	1,
	10,
	100,
	1e3,
	1e4
];
function tM(e) {
	return e >= 1e3 ? `${e / 1e3}k` : `${e}`;
}
function nM() {
	let e = [1, 100], t = [0, 1], n = (n) => {
		let [r, i] = e, [a, o] = t, s = Math.log(r), c = Math.log(i) - s;
		return c === 0 ? a : a + (Math.log(n) - s) / c * (o - a);
	};
	return n.domain = (t) => t === void 0 ? [...e] : (e = [...t], n), n.range = (e) => e === void 0 ? [...t] : (t = [...e], n), n.copy = () => {
		let n = nM();
		return n.domain(e), n.range(t), n;
	}, n.invert = (n) => {
		let [r, i] = e, [a, o] = t, s = Math.log(r), c = Math.log(i) - s;
		return c === 0 || o === a ? r : Math.exp(s + (n - a) / (o - a) * c);
	}, n.ticks = () => {
		let [t, n] = e, r = Math.min(t, n), i = Math.max(t, n), a = eM.filter((e) => e >= r && e <= i);
		return a.length > 0 ? a : [r];
	}, n.tickFormat = () => (e) => tM(e), n.nice = () => n, n;
}
// src/lib/theme.svelte.js
X();
var rM = Object.freeze({
	surface: "#ffffff",
	text: "#1f2937",
	grid: "#e5e7eb",
	muted: "#4b5563",
	postgres: "#4f46e5",
	neo4j: "#ea580c",
	error: "#b91c1c",
	tipBackground: "#ffffff",
	tipBorder: "#e5e7eb"
}), iM = Object.freeze({
	surface: "#0f172a",
	text: "#e5e7eb",
	grid: "#334155",
	muted: "#94a3b8",
	postgres: "#818cf8",
	neo4j: "#fb923c",
	error: "#fca5a5",
	tipBackground: "#0f172a",
	tipBorder: "#334155"
}), aM = typeof window < "u" && typeof window.matchMedia == "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null, oM = aM?.matches ?? !1, sM = null;
function cM() {
	let e = typeof document > "u" ? null : document.documentElement, t = typeof document > "u" ? null : document.body;
	return e?.dataset.mdColorScheme || t?.dataset.mdColorScheme || null;
}
function lM(e) {
	let t = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)$/.exec(e ?? "");
	return !t || t[4] !== void 0 && Number(t[4]) < .5 ? null : [
		Number(t[1]),
		Number(t[2]),
		Number(t[3])
	];
}
function uM() {
	if (typeof document > "u" || !document.body) return null;
	let e = lM(getComputedStyle(document.body).backgroundColor);
	if (e === null) return null;
	let [t, n, r] = e;
	return .2126 * t + .7152 * n + .0722 * r < 128;
}
function dM() {
	if (sM === "light" || sM === "dark") return sM;
	let e = cM();
	return e === "slate" ? "dark" : e === "default" ? uM() ?? oM ? "dark" : "light" : oM ? "dark" : "light";
}
var fM = /* @__PURE__ */ P(Wi(dM()));
function pM() {
	F(fM, dM(), !0);
}
if (typeof document < "u") {
	let e = new MutationObserver(() => {
		sM = null, pM();
	});
	for (let t of [document.documentElement, document.body]) t && e.observe(t, {
		attributes: !0,
		attributeFilter: ["data-md-color-scheme"]
	});
	document.readyState === "loading" && document.addEventListener("DOMContentLoaded", pM, { once: !0 });
}
aM?.addEventListener("change", (e) => {
	oM = e.matches, pM();
}), typeof window < "u" && window.addEventListener("message", (e) => {
	let t = e.data?.scheme;
	(t === "light" || t === "dark") && (sM = t, pM());
});
function mM() {
	return I(fM) === "dark" ? iM : rM;
}
function hM(e) {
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
var gM = [
	"min",
	"q1",
	"median",
	"q3",
	"max"
];
function _M(e) {
	return typeof e == "number" && Number.isFinite(e);
}
function vM(e) {
	if (!Array.isArray(e)) return "the published box data is missing";
	if (e.length !== 12) return `expected 12 boxes (two per shape), found ${e.length}`;
	for (let t of e) {
		let e = `box ${t?.category ?? "(no category)"}`;
		if (!t || typeof t != "object") return `${e} is not an object`;
		for (let n of gM) if (!_M(t[n])) return `${e} has no finite ${n}`;
		if (!(t.min <= t.q1 && t.q1 <= t.median && t.median <= t.q3 && t.q3 <= t.max)) return `${e} is not ordered min <= q1 <= median <= q3 <= max`;
		if (!Array.isArray(t.outliers)) return `${e} has no outlier list`;
	}
	return null;
}
function yM(e, t) {
	if (!Array.isArray(e)) return "the published hero data is missing";
	if (e.length !== 6) return `expected 6 bars (one per shape), found ${e.length}`;
	for (let t of e) {
		let e = `bar ${t?.label ?? "(no label)"}`;
		if (!t || typeof t != "object") return `${e} is not an object`;
		if (!_M(t.ratio) || t.ratio <= 0) return `${e} has no positive ratio`;
		if (typeof t.label != "string" || t.label.length === 0) return `${e} has no label`;
		if (!_M(t.pg_p50) || !_M(t.neo_p50)) return `${e} has no finite p50 pair`;
	}
	return !_M(t?.max) || !_M(t?.median) ? "the headline has no finite maximum and median" : null;
}
z(), B(), X(), FS();
var bM = /* @__PURE__ */ wo("<p class=\"c2s-error\" role=\"alert\"> </p>"), xM = /* @__PURE__ */ wo("<!> <!> <!> <!>", 1), SM = /* @__PURE__ */ wo("<p class=\"c2s-tip__title\"> </p> <div class=\"c2s-tip__row\"><span>Median</span> <strong> </strong></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>Quartiles</span> <span> </span></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>Whiskers</span> <span> </span></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>Outliers</span> <span> </span></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>Rows returned</span> <span> </span></div>", 1), CM = /* @__PURE__ */ wo("<!> <!>", 1), wM = /* @__PURE__ */ wo("<p class=\"c2s-placeholder\" role=\"status\">Chart has no size yet; it will draw as soon as the page gives it one.</p>"), TM = /* @__PURE__ */ wo("<div class=\"chart svelte-1nsn20p\"><!></div>"), EM = /* @__PURE__ */ wo("<div class=\"frame svelte-1nsn20p\"><p class=\"title svelte-1nsn20p\">End-to-end latency by query shape</p> <p class=\"subtitle svelte-1nsn20p\">25 timed runs per box · box = IQR, line = median, whisker = 1.5×IQR, dot = outlier</p> <p class=\"legend svelte-1nsn20p\"><span class=\"legend__item svelte-1nsn20p\"><span class=\"legend__swatch svelte-1nsn20p\"></span>PostgreSQL</span> <span class=\"legend__item svelte-1nsn20p\"><span class=\"legend__swatch svelte-1nsn20p\"></span>Neo4j</span> <span class=\"legend__note svelte-1nsn20p\">number = median, in ms</span></p> <!></div>"), DM = {
	hash: "svelte-1nsn20p",
	code: ".frame.svelte-1nsn20p {box-sizing:border-box;display:flex;flex-direction:column;gap:2px;width:100%;height:100%;padding:10px 12px 8px;background:var(--c2s-surface);color:var(--c2s-text);border-radius:8px;overflow:hidden;}.title.svelte-1nsn20p {margin:0;font-size:15px;font-weight:650;line-height:1.25;letter-spacing:-0.01em;}.subtitle.svelte-1nsn20p {margin:0;font-size:11px;line-height:1.3;color:var(--c2s-muted);}.legend.svelte-1nsn20p {display:flex;flex-wrap:wrap;align-items:center;gap:0 12px;margin:0 0 2px;font-size:10.5px;line-height:1.3;color:var(--c2s-muted);}.legend__item.svelte-1nsn20p {display:inline-flex;align-items:center;gap:4px;white-space:nowrap;}.legend__swatch.svelte-1nsn20p {width:10px;height:10px;border-radius:2px;flex:none;}.legend__note.svelte-1nsn20p {white-space:nowrap;}.chart.svelte-1nsn20p {position:relative;flex:1 1 auto;min-width:0;min-height:0;width:100%;}.chart.svelte-1nsn20p .lc-root-container {width:100%;}"
};
function OM(e, t) {
	A(t, !0), sc(e, DM);
	let n = /* @__PURE__ */ P(0), r = /* @__PURE__ */ P(0), i = Array.isArray(Zj?.box) ? Zj.box : [], a = {
		postgres: "PostgreSQL",
		neo4j: "Neo4j"
	}, o = ["postgres", "neo4j"], s = [];
	for (let e of i) {
		let t = s.at(-1);
		t && t.kind === e.kind || (t = {
			kind: e.kind,
			label: e.label,
			rows: []
		}, s.push(t)), t.rows.push(e);
	}
	let c = s.length === 6 && s.every((e) => e.rows.length === o.length && o.every((t) => e.rows.some((e) => e.engineKey === t))) ? null : "the boxes do not pair into six PostgreSQL/Neo4j lanes", l = vM(Zj?.box) ?? c;
	l && console.error(`c2s-boxplot: ${l}`);
	let u = s.flatMap((e, t) => [{
		key: `lane-${e.kind}-header`,
		lane: t,
		role: "header",
		label: e.label
	}, ...o.map((n) => {
		let r = e.rows.find((e) => e.engineKey === n);
		return {
			key: r?.category ?? `${e.kind}:${n}`,
			lane: t,
			role: "engine",
			engineKey: n,
			row: r,
			label: a[n]
		};
	})]), d = u.map((e) => e.key), f = nM(), p = [.25, 1e3], m = .32, h = /* @__PURE__ */ N(mM), g = /* @__PURE__ */ N(() => I(n) > 0 && I(n) < 430), _ = /* @__PURE__ */ N(() => I(g) ? 8.5 : 9.5), v = /* @__PURE__ */ N(() => I(g) ? 9.5 : 10.5), y = /* @__PURE__ */ N(() => ({
		top: 6,
		right: I(g) ? 50 : 58,
		bottom: 30,
		left: I(g) ? 78 : 96
	})), b = /* @__PURE__ */ N(() => Math.max(0, I(r) - I(y).top - I(y).bottom) / (u.length + m)), x = /* @__PURE__ */ N(() => Math.max(0, I(n) - I(y).left - I(y).right)), S = (e) => (e + m + .5) * I(b), C = (e) => (e * 3 + 1 + m) * I(b), w = (e) => `${$j(e.median)} ms`;
	var T = EM(), E = R(ta(T), 4), D = ta(E), O = ta(D);
	ve(), _e(D);
	var k = R(D, 2), ee = ta(k);
	ve(), _e(k), ve(2), _e(E);
	var te = R(E, 2), ne = (e) => {
		var t = bM(), n = na(t);
		gr(() => Io(n, `Chart failed to render: ${l ?? ""}.`)), H(e, t);
	}, re = (e) => {
		var t = TM(), a = ta(t), o = (e) => {
			Dj(e, {
				get data() {
					return i;
				},
				x: "median",
				y: "category",
				valueAxis: "x",
				get xScale() {
					return f;
				},
				get xDomain() {
					return p;
				},
				get yDomain() {
					return d;
				},
				get width() {
					return I(n);
				},
				get height() {
					return I(r);
				},
				get padding() {
					return I(y);
				},
				bandPadding: m,
				axis: !1,
				grid: !1,
				rule: !1,
				labels: !1,
				points: !1,
				highlight: !1,
				children: (e, t) => {
					var n = CM(), r = L(n);
					gA(r, {
						children: (e, t) => {
							var n = xM(), r = L(n);
							Ps(r, 19, () => s, (e) => e.kind, (e, t, n) => {
								{
									let t = /* @__PURE__ */ N(() => C(I(n))), r = /* @__PURE__ */ N(() => 2 * I(b));
									Jj(e, {
										x: 0,
										get y() {
											return I(t);
										},
										get width() {
											return I(x);
										},
										get height() {
											return I(r);
										},
										rx: 4,
										get fill() {
											return I(h).grid;
										},
										fillOpacity: .45
									});
								}
							});
							var i = R(r, 2);
							{
								let e = /* @__PURE__ */ N(() => ({
									stroke: I(h).grid,
									strokeWidth: 1
								}));
								GA(i, { get x() {
									return I(e);
								} });
							}
							var a = R(i, 2);
							Ps(a, 19, () => u, (e) => e.key, (e, t, n) => {
								var r = V(), i = L(r), a = (e) => {
									var r = xM(), i = L(r);
									{
										let e = /* @__PURE__ */ N(() => Math.max(4, I(b) * .52)), n = /* @__PURE__ */ N(() => I(g) ? 2 : 2.5), r = /* @__PURE__ */ N(() => I(t).engineKey === "postgres" ? I(h).postgres : I(h).neo4j), a = /* @__PURE__ */ N(() => I(t).engineKey === "postgres" ? I(h).postgres : I(h).neo4j);
										Kj(i, {
											get data() {
												return I(t).row;
											},
											min: "min",
											q1: "q1",
											median: "median",
											q3: "q3",
											max: "max",
											outliers: "outliers",
											get width() {
												return I(e);
											},
											capWidth: .5,
											radius: 2,
											get outlierRadius() {
												return I(n);
											},
											get fill() {
												return I(r);
											},
											fillOpacity: .9,
											get stroke() {
												return I(a);
											},
											strokeWidth: 1.1,
											tooltip: !0
										});
									}
									var a = R(i, 2);
									{
										let e = /* @__PURE__ */ N(() => -I(y).left + 2), r = /* @__PURE__ */ N(() => S(I(n)) - 2.5), i = /* @__PURE__ */ N(() => I(t).engineKey === "postgres" ? I(h).postgres : I(h).neo4j);
										Jj(a, {
											get x() {
												return I(e);
											},
											get y() {
												return I(r);
											},
											width: 5,
											height: 5,
											rx: 1,
											get fill() {
												return I(i);
											}
										});
									}
									var o = R(a, 2);
									{
										let e = /* @__PURE__ */ N(() => -I(y).left + 11), r = /* @__PURE__ */ N(() => S(I(n)));
										Xj(o, {
											get value() {
												return I(t).label;
											},
											get x() {
												return I(e);
											},
											get y() {
												return I(r);
											},
											get fontSize() {
												return I(_);
											},
											get fill() {
												return I(h).text;
											},
											textAnchor: "start",
											verticalAnchor: "middle"
										});
									}
									var s = R(o, 2);
									{
										let e = /* @__PURE__ */ N(() => w(I(t).row)), r = /* @__PURE__ */ N(() => I(x) + 6), i = /* @__PURE__ */ N(() => S(I(n)));
										Xj(s, {
											get value() {
												return I(e);
											},
											get x() {
												return I(r);
											},
											get y() {
												return I(i);
											},
											get fontSize() {
												return I(_);
											},
											get fill() {
												return I(h).text;
											},
											textAnchor: "start",
											verticalAnchor: "middle"
										});
									}
									H(e, r);
								}, o = (e) => {
									{
										let r = /* @__PURE__ */ N(() => -I(y).left + 11), i = /* @__PURE__ */ N(() => S(I(n)));
										Xj(e, {
											get value() {
												return I(t).label;
											},
											get x() {
												return I(r);
											},
											get y() {
												return I(i);
											},
											get fontSize() {
												return I(v);
											},
											fontWeight: 650,
											get fill() {
												return I(h).text;
											},
											textAnchor: "start",
											verticalAnchor: "middle"
										});
									}
								};
								W(i, (e) => {
									I(t).role === "engine" ? e(a) : e(o, -1);
								}), H(e, r);
							});
							var o = R(a, 2);
							{
								let e = /* @__PURE__ */ N(() => ({
									fontSize: I(g) ? 8.5 : 10,
									fill: I(h).muted
								})), t = /* @__PURE__ */ N(() => ({
									fontSize: I(_),
									fill: I(h).text
								}));
								$T(o, {
									placement: "bottom",
									label: "end-to-end latency (ms, log scale) — lower is better",
									get labelProps() {
										return I(e);
									},
									get tickLabelProps() {
										return I(t);
									},
									tickLength: 3,
									format: (e) => `${e}`
								});
							}
							H(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = R(r, 2);
					{
						let e = (e, t) => {
							let n = () => (t?.()).data;
							var r = SM(), i = L(r), a = na(i), o = R(i, 2), s = na(R(ta(o), 2), !0);
							_e(o);
							var c = R(o, 2), l = na(R(ta(c), 2));
							_e(c);
							var u = R(c, 2), d = na(R(ta(u), 2));
							_e(u);
							var f = R(u, 2), p = na(R(ta(f), 2));
							_e(f);
							var m = R(f, 2), h = na(R(ta(m), 2), !0);
							_e(m), gr((e, t, r, i, o) => {
								Io(a, `${n().label ?? ""} · ${n().engine ?? ""}`), Io(s, e), Io(l, `${t ?? ""} – ${r ?? ""} ms`), Io(d, `${i ?? ""} – ${o ?? ""} ms`), Io(p, `${n().outliers.length ?? ""} of ${n().samples ?? ""} runs`), Io(h, n().rows);
							}, [
								() => w(n()),
								() => $j(n().q1),
								() => $j(n().q3),
								() => $j(n().min),
								() => $j(n().max)
							]), H(e, r);
						};
						K(i, () => MS, (t, n) => {
							n(t, {
								portal: !1,
								variant: "none",
								classes: { content: "c2s-tip" },
								children: e,
								$$slots: { default: !0 }
							});
						});
					}
					H(e, n);
				},
				$$slots: { default: !0 }
			});
		}, c = (e) => {
			H(e, wM());
		};
		W(a, (e) => {
			I(n) > 0 && I(r) > 0 ? e(o) : e(c, -1);
		}), _e(t), Xc(t, "clientWidth", (e) => F(n, e)), Xc(t, "clientHeight", (e) => F(r, e)), H(e, t);
	};
	W(te, (e) => {
		l ? e(ne) : e(re, -1);
	}), _e(T), gr((e) => {
		gc(T, e), gc(O, `background:${I(h).postgres}`), gc(ee, `background:${I(h).neo4j}`);
	}, [() => hM(I(h))]), H(e, T), j();
}
customElements.define("c2s-boxplot", Sl(OM, {}, [], [])), z(), B(), X(), gE(), Sk(), FS();
var kM = /* @__PURE__ */ wo("<p class=\"subtitle svelte-1xkw4xl\"> </p>"), AM = /* @__PURE__ */ wo("<p class=\"c2s-error\" role=\"alert\"> </p>"), jM = /* @__PURE__ */ wo("<!> <!> <!> <!> <!> <!>", 1), MM = /* @__PURE__ */ wo("<p class=\"c2s-tip__title\"> </p> <div class=\"c2s-tip__row\"><span>Faster</span> <strong> </strong></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>PostgreSQL p50</span> <span> </span></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>Neo4j p50</span> <span> </span></div> <div class=\"c2s-tip__row c2s-tip__muted\"><span>Rows returned</span> <span> </span></div>", 1), NM = /* @__PURE__ */ wo("<!> <!>", 1), PM = /* @__PURE__ */ wo("<p class=\"c2s-placeholder\" role=\"status\">Chart has no size yet; it will draw as soon as the page gives it one.</p>"), FM = /* @__PURE__ */ wo("<div class=\"chart svelte-1xkw4xl\"><!></div>"), IM = /* @__PURE__ */ wo("<div class=\"frame svelte-1xkw4xl\"><p class=\"title svelte-1xkw4xl\">Faster than Neo4j on every shape</p> <!> <!></div>"), LM = {
	hash: "svelte-1xkw4xl",
	code: ".frame.svelte-1xkw4xl {box-sizing:border-box;display:flex;flex-direction:column;gap:2px;width:100%;height:100%;padding:10px 12px 8px;background:var(--c2s-surface);color:var(--c2s-text);border-radius:8px;overflow:hidden;}.title.svelte-1xkw4xl {margin:0;font-size:15px;font-weight:650;line-height:1.25;letter-spacing:-0.01em;}.subtitle.svelte-1xkw4xl {margin:0 0 2px;font-size:11.5px;line-height:1.3;color:var(--c2s-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.chart.svelte-1xkw4xl {position:relative;flex:1 1 auto;min-width:0;min-height:0;width:100%;}.chart.svelte-1xkw4xl .lc-root-container {width:100%;}"
};
function RM(e, t) {
	A(t, !0), sc(e, LM);
	let n = /* @__PURE__ */ P(0), r = /* @__PURE__ */ P(0), i = Array.isArray(Zj?.hero) ? Zj.hero : [], a = yM(Zj?.hero, Zj?.headline);
	a && console.error(`c2s-speedup: ${a}`);
	let o = i.map((e) => e.label), s = i[0]?.ratio ?? 1, c = Math.max(5, Math.ceil(s / 5) * 5), l = a ? "" : `up to ${Qj(Zj.headline.max)} · median ${Qj(Zj.headline.median)}`, u = /* @__PURE__ */ N(mM), d = /* @__PURE__ */ N(() => I(n) > 0 && I(n) < 430), f = /* @__PURE__ */ N(() => I(d) ? 10 : 11), p = /* @__PURE__ */ N(() => I(d) ? 92 : 124);
	var m = IM(), h = R(ta(m), 2), g = (e) => {
		var t = kM(), n = na(t);
		gr(() => Io(n, `${l} · higher is better`)), H(e, t);
	};
	W(h, (e) => {
		l && e(g);
	});
	var _ = R(h, 2), v = (e) => {
		var t = AM(), n = na(t);
		gr(() => Io(n, `Chart failed to render: ${a ?? ""}.`)), H(e, t);
	}, y = (e) => {
		var t = FM(), a = ta(t), s = (e) => {
			{
				let t = /* @__PURE__ */ N(() => [0, c]), a = /* @__PURE__ */ N(() => ({
					top: 16,
					right: I(d) ? 38 : 50,
					bottom: 30,
					left: I(p)
				}));
				Dj(e, {
					get data() {
						return i;
					},
					x: "ratio",
					y: "label",
					valueAxis: "x",
					get xDomain() {
						return I(t);
					},
					get yDomain() {
						return o;
					},
					get width() {
						return I(n);
					},
					get height() {
						return I(r);
					},
					get padding() {
						return I(a);
					},
					bandPadding: .22,
					axis: !1,
					grid: !1,
					rule: !1,
					labels: !1,
					points: !1,
					highlight: !1,
					children: (e, t) => {
						var n = NM(), r = L(n);
						gA(r, {
							children: (e, t) => {
								var n = jM(), r = L(n);
								{
									let e = /* @__PURE__ */ N(() => ({
										stroke: I(u).grid,
										strokeWidth: 1
									}));
									GA(r, { get x() {
										return I(e);
									} });
								}
								var i = R(r, 2);
								{
									let e = /* @__PURE__ */ N(() => I(d) ? 2 : 3);
									Rj(i, {
										get fill() {
											return I(u).postgres;
										},
										get radius() {
											return I(e);
										}
									});
								}
								var a = R(i, 2);
								{
									let e = /* @__PURE__ */ N(() => ({
										line: {
											stroke: I(u).muted,
											opacity: .7,
											strokeWidth: 1,
											dashArray: "3 3"
										},
										label: {
											fill: I(u).muted,
											fontSize: I(d) ? 8.5 : 9.5
										}
									}));
									mE(a, {
										x: 1,
										label: "same as Neo4j",
										labelPlacement: "bottom-right",
										labelXOffset: 4,
										get props() {
											return I(e);
										}
									});
								}
								var o = R(a, 2);
								{
									let e = /* @__PURE__ */ N(() => I(d) ? 9.5 : 10.5);
									bk(o, {
										get format() {
											return Qj;
										},
										placement: "outside",
										offset: 4,
										get fontSize() {
											return I(e);
										},
										get fill() {
											return I(u).text;
										}
									});
								}
								var s = R(o, 2);
								{
									let e = /* @__PURE__ */ N(() => ({
										fontSize: I(f),
										fill: I(u).text,
										dx: -6
									}));
									$T(s, {
										placement: "left",
										tickLength: 0,
										get tickLabelProps() {
											return I(e);
										}
									});
								}
								var c = R(s, 2);
								{
									let e = /* @__PURE__ */ N(() => ({
										fontSize: I(d) ? 9.5 : 10.5,
										fill: I(u).muted
									})), t = /* @__PURE__ */ N(() => ({
										fontSize: I(f),
										fill: I(u).text
									}));
									$T(c, {
										placement: "bottom",
										label: "× faster than Neo4j",
										get labelProps() {
											return I(e);
										},
										get tickLabelProps() {
											return I(t);
										},
										tickLength: 3,
										format: (e) => `${e}×`
									});
								}
								H(e, n);
							},
							$$slots: { default: !0 }
						});
						var i = R(r, 2);
						{
							let e = (e, t) => {
								let n = () => (t?.()).data;
								var r = MM(), i = L(r), a = na(i, !0), o = R(i, 2), s = na(R(ta(o), 2), !0);
								_e(o);
								var c = R(o, 2), l = na(R(ta(c), 2));
								_e(c);
								var u = R(c, 2), d = na(R(ta(u), 2));
								_e(u);
								var f = R(u, 2), p = na(R(ta(f), 2), !0);
								_e(f), gr((e, t, r) => {
									Io(a, n().name), Io(s, e), Io(l, `${t ?? ""} ms`), Io(d, `${r ?? ""} ms`), Io(p, n().rows);
								}, [
									() => Qj(n().ratio),
									() => n().pg_p50.toFixed(3),
									() => n().neo_p50.toFixed(3)
								]), H(e, r);
							};
							K(i, () => MS, (t, n) => {
								n(t, {
									portal: !1,
									variant: "none",
									classes: { content: "c2s-tip" },
									children: e,
									$$slots: { default: !0 }
								});
							});
						}
						H(e, n);
					},
					$$slots: { default: !0 }
				});
			}
		}, l = (e) => {
			H(e, PM());
		};
		W(a, (e) => {
			I(n) > 0 && I(r) > 0 ? e(s) : e(l, -1);
		}), _e(t), Xc(t, "clientWidth", (e) => F(n, e)), Xc(t, "clientHeight", (e) => F(r, e)), H(e, t);
	};
	W(_, (e) => {
		a ? e(v) : e(y, -1);
	}), _e(m), gr((e) => gc(m, e), [() => hM(I(u))]), H(e, m), j();
}
customElements.define("c2s-speedup", Sl(RM, {}, [], []));
// src/elements.js
var zM = "c2s-speedup, c2s-boxplot";
function BM(e) {
	return e instanceof Element ? e.closest(zM) ?? e.querySelector(zM) : null;
}
function VM(e) {
	return BM(e.target) ?? BM(e.currentTarget) ?? document.querySelector("c2s-boxplot") ?? document.querySelector("c2s-speedup");
}
function HM(e, t) {
	let n = `Chart failed to render: ${t}`;
	if (e?.querySelector(":scope > .c2s-error")?.textContent !== n && e) {
		let t = document.createElement("p");
		t.className = "c2s-error", t.setAttribute("role", "alert"), t.textContent = n, e.append(t);
	}
}
function UM(e) {
	if (e instanceof Error) return e.message || e.name;
	if (typeof e == "string") return e;
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
window.addEventListener("error", (e) => {
	let t = UM(e.error ?? e.message ?? "unknown error");
	console.error("c2s-charts:", t), HM(VM(e), t);
}), window.addEventListener("unhandledrejection", (e) => {
	let t = UM(e.reason ?? "unhandled rejection");
	console.error("c2s-charts:", t), HM(VM(e), t);
});
export { OM as C2sBoxplot, RM as C2sSpeedup };
