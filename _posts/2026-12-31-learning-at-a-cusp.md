---
layout: post
title: Learning at a Cusp
permalink: /blog/learning-at-a-cusp/
description: Why a Bayesian posterior favors the tip of a cusp, and how three point blowups give a learning coefficient of 5/12.
---

Suppose we observe independent samples from a standard normal distribution and fit the model

$$
p_{x,y}=\mathcal N\bigl(\sqrt{2}(y^2-x^3),1\bigr).
$$

Every point on the cusp $$C=\{y^2=x^3\}$$ gives exactly the right distribution. In fact, for *any* data set, the likelihood at the origin is identical to the likelihood at $$(1,1)$$. Why, then, should a Bayesian posterior concentrate at the origin?

The answer has to do with the volume of parameters that give *nearly* the right distribution. We can compute the difference between the two points quite explicitly. The interesting part of the calculation comes **two blowups after the strict transform of the cusp has become smooth**.

## How much room is there near a good fit?

Write $$f=y^2-x^3$$. The factor of $$\sqrt{2}$$ makes the Kullback–Leibler divergence particularly simple,

$$
K(x,y)=D_{\mathrm{KL}}(\mathcal N(0,1)\,\|\,p_{x,y})=f(x,y)^2.
$$

Take a smooth, compactly supported prior density $$\varphi$$ positive near both points. For a small neighborhood $$U$$, consider the prior mass

$$
V_U(\epsilon)=\int_{U\cap\{K<\epsilon\}}\varphi(x,y)\,dx\,dy.
$$

Near $$(1,1)$$, we can use $$x$$ and $$f$$ as coordinates since $$\partial f/\partial y=2$$ there. The condition $$K<\epsilon$$ cuts out a strip of width $$2\sqrt{\epsilon}$$ in the $$f$$ direction. Thus $$V_U(\epsilon)$$ is of order $$\epsilon^{1/2}$$.

At the origin this coordinate change breaks down. We can still get a hint from the scaling

$$
f(t^2x,t^3y)=t^6 f(x,y).
$$

Taking $$t=\epsilon^{1/12}$$ shrinks the loss by a factor of $$\epsilon$$ and the area by a factor of $$t^5=\epsilon^{5/12}$$. This accounts for a small box around the tip. But the sublevel set extends along both branches of the cusp, well outside that box. Could those thin tails change the exponent, or contribute a logarithm?

## The integrability threshold

The local real log canonical threshold (RLCT) of the loss is

$$
\lambda_0=\sup\left\{s>0:\int_U |f|^{-2s}\,dx\,dy<\infty\right\},
$$

where $$U$$ is a sufficiently small neighborhood of the origin. To compute it, we will keep track of two quantities for each divisor $$E$$ on a log resolution $$\pi$$. Let $$N_E$$ be the order of vanishing of $$f\circ\pi$$ and $$a_E$$ that of the Jacobian determinant of $$\pi$$.

Once the reduced total transform has simple normal crossings, each component is locally a coordinate hyperplane. In a coordinate $$u$$ cutting out $$E$$, the corresponding factor in the integral is

$$
|u|^{a_E-2sN_E}\,du.
$$

This is integrable precisely when $$a_E-2sN_E>-1$$. At a crossing the two coordinates give independent conditions. We therefore take the minimum over the components with real points above the origin, including the strict transform,

$$
\lambda_0=\min_E\frac{a_E+1}{2N_E}.
$$

The numerator is the log discrepancy. The factor of two in the denominator comes from squaring $$f$$.

## Three point blowups

<link rel="stylesheet" href="{{ '/assets/css/cusp-blowups.css' | relative_url }}">
<script defer src="{{ '/assets/js/cusp-blowups.js' | relative_url }}?v=2"></script>
<noscript><img src="{{ '/assets/learning-at-a-cusp.svg' | relative_url }}" alt="Three blowups turn the cusp into a smooth curve tangent to the exceptional line, then a triple point, then three separate crossings."></noscript>

The blowup parametrizes pairs $$(p,\ell)$$ where $$\ell$$ is a line through the origin and $$p\in\ell$$. Away from the origin the line is unique. At the origin every direction is possible. This whole family of directions is the **exceptional curve** $$E\simeq\mathbb{RP}^1$$.

The **strict transform** of a curve is the closure of its lift away from the origin. It meets $$E$$ only in the limiting directions of that curve.

### 1. A tangency

Blow up the origin. In the chart $$x=u,\ y=uv$$ we get

$$
\begin{aligned}
f&=u^2(v^2-u),\\
dx\wedge dy&=u\,du\wedge dv.
\end{aligned}
$$

Approach the origin along $$y=mx$$. The lifted point $$(u,v)=(x,m)$$ tends to $$(0,m)$$. Varying $$m$$ traces the whole line $$u=0$$ in this chart. Every point on it maps back to the origin.

The factor $$u^2$$ tells us that this exceptional line occurs twice in the total transform. Dividing it out leaves the strict transform $$u=v^2$$.

{% include cusp-blowup.html step=1 label="Lifting the cusp to a parabola tangent to the exceptional line" caption="Keep <i>u</i> = <i>x</i>. The slope <i>y/x</i> of the dashed line becomes the vertical coordinate <i>v</i>." %}

The strict transform $$C_1=\{u=v^2\}$$ is smooth because $$v$$ is a local coordinate on it, even at the origin. **One blowup resolves the cusp as a curve.**

For the integral we need a **log resolution** of the pair $$(\mathbb A^2,C)$$. The total transform is $$C_1+2E_1$$. Forgetting multiplicities gives the *reduced total transform*

$$
C_1\cup E_1=\{u(v^2-u)=0\}.
$$

Both components are smooth, but they share the tangent line $$u=0$$ at the origin. We cannot choose local coordinates in which they are the two coordinate axes.

The exceptional curve $$E_1$$ has $$(N_1,a_1)=(2,1)$$. In the other chart, $$x=uv,\ y=v$$, the factor $$1-u^3v$$ in $$f=v^2(1-u^3v)$$ is a unit along the exceptional curve.

### 2. A triple point

Blow up the point of tangency. In the chart $$u=st,\ v=t$$ we have

$$
\begin{aligned}
f&=s^2t^3(t-s),\\
dx\wedge dy&=st^2\,ds\wedge dt.
\end{aligned}
$$

{% include cusp-blowup.html step=2 label="Blowing up the tangency to obtain a triple point" caption="Keep <i>t</i> = <i>v</i>. The reciprocal slope <i>u/v</i> becomes the horizontal coordinate <i>s</i>." %}

The new exceptional curve $$E_2=\{t=0\}$$ has $$(N_2,a_2)=(3,2)$$. The old exceptional curve and the cusp now have strict transforms $$s=0$$ and $$t=s$$, respectively.

The three lines now meet transversely in pairs, but all three pass through the same point. On a surface, at most two components of a simple normal crossings divisor can pass through any point.

### 3. Three distinct directions

Blow up the triple point. Put $$s=r,\ t=rz$$. The composite map is

$$
x=r^2z,\qquad y=r^3z^2,
$$

and hence

$$
\begin{aligned}
f&=r^6z^3(z-1),\\
dx\wedge dy&=r^4z^2\,dr\wedge dz.
\end{aligned}
$$

On the new exceptional curve $$E_3=\{r=0\}$$, the coordinate $$z=t/s$$ records a slope. The three lines through the old triple point meet $$E_3$$ at $$0,1,\infty$$. The complementary chart $$t=r,\ s=rw$$ covers the last point. There $$f=r^6w^2(1-w)$$ and the absolute Jacobian is $$\lvert r\rvert^4\lvert w\rvert$$. This gives the desired log resolution. The reduced total transform is still singular at each crossing, where its local equation is $$ab=0$$ in suitable coordinates. The pullback of $$f$$ is now a monomial in those coordinates times a unit, so we can test integrability one variable at a time.

To draw all three points in one chart, use $$h=t/(s+t)$$ and $$\rho=s+t$$. Then $$(s,t)=((1-h)\rho,h\rho)$$, so the entire line $$\rho=0$$ maps to the triple point.

{% include cusp-blowup.html step=3 label="Separating the three tangent directions on the third exceptional line" caption="Set <i>ρ</i> = <i>s</i> + <i>t</i>. The slopes 0, 1, ∞ give <i>h</i> = 0, ½, 1 on <i>E</i>₃." %}

One can read the new orders directly from the triple point. The three multiplicities add up to $$2+3+1=6$$. The two old Jacobian orders contribute $$1+2$$, and the point blowup itself contributes one more, giving $$4$$.

| Component | $$N_E$$ | $$a_E$$ | $$(a_E+1)/(2N_E)$$ |
|:---|:---:|:---:|:---:|
| Strict transform of $$C$$ | 1 | 0 | $$1/2$$ |
| $$E_1$$ | 2 | 1 | $$1/2$$ |
| $$E_2$$ | 3 | 2 | $$1/2$$ |
| $$E_3$$ | 6 | 4 | $$5/12$$ |

Only the last divisor computes the threshold. In particular the pole is simple, so the multiplicity is one.

$$
\boxed{\lambda_0=\frac{5}{12},\qquad m=1.}
$$

The familiar complex log canonical threshold of the cusp is $$5/6$$. Here the divisor computing it has real points, and our convention takes the threshold of the squared loss.

## Where the posterior goes

The resolution gives $$V_U(\epsilon)\sim c_U\epsilon^{5/12}$$ at the origin, with no logarithmic factor. We can see why the tails cause no trouble by making the scaling argument exact. Set $$x=\epsilon^{1/6}X$$ and $$y=\epsilon^{1/4}Y$$. The rescaled region lies in

$$
|Y^2-X^3|<1.
$$

For $$X>1$$ the total vertical width is

$$
2\left(\sqrt{X^3+1}-\sqrt{X^3-1}\right)
\sim 2X^{-3/2}.
$$

This is integrable at infinity, and there are no points with $$X<-1$$. Thus the entire rescaled region has finite area. By dominated convergence, $$c_U$$ is that area times $$\varphi(0,0)$$.

What changes when we use actual observations? Let $$\bar Z_n$$ be the sample mean. Completing the square gives the posterior density up to normalization,

$$
\varphi(x,y)\exp\left[-n\left(f(x,y)-\frac{\bar Z_n}{\sqrt{2}}\right)^2\right].
$$

The random shift is of order $$n^{-1/2}$$, just the width of the likelihood in the $$f$$ direction. On the event $$\lvert\sqrt n\,\bar Z_n\rvert\le M$$, the likelihood factor is bounded below by a positive constant depending only on $$M$$ throughout $$K<1/n$$. So any fixed neighborhood of the tip contributes at least a constant times $$n^{-5/12}$$.

Outside that neighborhood, the part of the cusp in the prior support is compact and smooth. A finite cover by charts using $$f$$ as one coordinate gives an upper bound of order $$n^{-1/2}$$ by integrating a one-dimensional Gaussian. Away from the cusp the contribution is exponentially small.

Consequently the posterior mass outside the neighborhood is at most a constant times

$$
\frac{n^{-1/2}}{n^{-5/12}}=n^{-1/12}
$$

on this event. Since $$\sqrt n\,\bar Z_n$$ is standard normal, we can make the event arbitrarily likely by choosing $$M$$ large. The posterior thus concentrates at the tip in probability.

The posterior *density ratio* at the origin and $$(1,1)$$ stays equal to the prior density ratio for every sample size. It is the ratio of the *masses of their neighborhoods* that changes. The third exceptional curve tells us by exactly what power of $$n$$.

## What if the RLCTs agree?
{: #node}

Can the posterior still favor a singular point? In the same Gaussian model, replace $$f$$ by $$g=y^2-x^2(1+x)$$. The two branches of this nodal cubic have distinct tangents $$y=\pm x$$ at the origin. We can straighten both at once by taking

$$
u=y+x\sqrt{1+x},\qquad v=y-x\sqrt{1+x}.
$$

The Jacobian determinant at the origin is $$2$$. Since $$g=uv$$, the loss is already a monomial, $$K=u^2v^2$$. No blowup is needed.

Take two squares of side $$2a$$ in the $$(u,v)$$ plane, centered at the node $$(0,0)$$ and the smooth point $$(2a,0)$$, with $$a=1/4$$. How much of each square satisfies $$K<1/n$$?

{% include nodal-cubic.html %}

Write $$\delta=n^{-1/2}\le a^2$$. In the square around the smooth point the shaded area is $$2\delta\int_a^{3a}du/u=2\delta\log 3$$. At the node it is

$$
4\int_0^a\min\left(a,\frac{\delta}{u}\right)du
=4\delta\left(1+\log\frac{a^2}{\delta}\right).
$$

Where does the logarithm come from? Each strip $$b<u<2b$$ between $$\delta/a$$ and $$a$$ contributes the same area $$2\delta\log 2$$. Halving the width doubles the height. Each time we quadruple $$n$$, one more such strip fits.

A smooth change of coordinates and a smooth positive prior preserve these orders. In [singular learning theory](https://www.jmlr.org/papers/volume14/watanabe13a/watanabe13a.pdf#page=8), we write the order of this local prior mass as $$n^{-\lambda}(\log n)^{m-1}$$. At the smooth point only $$v$$ vanishes, giving $$(\lambda,m)=(1/2,1)$$. At the node both coordinates contribute a pole at $$s=1/2$$ to the integral of $$K^{-s}$$, giving $$(\lambda,m)=(1/2,2)$$.

On the event $$\lvert\sqrt n\,\bar Z_n\rvert\le M$$, the same argument as above bounds the posterior mass outside any fixed neighborhood of the node by $$O(1/\log n)$$. At the cusp, a smaller RLCT attracts the posterior. At the node, **multiplicity breaks the tie**.

---

For the classical calculation, see [Benito, Faber and Smith on the log canonical threshold of the cusp](https://imsc.uni-graz.at/faber/files/BFK_Frobenius.pdf#page=8). For the role of the RLCT in Bayesian model selection, see Watanabe’s [A Widely Applicable Bayesian Information Criterion](https://www.jmlr.org/papers/v14/watanabe13a.html).
