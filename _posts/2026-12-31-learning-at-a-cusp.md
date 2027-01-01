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

The answer has to do with the volume of parameters that give *nearly* the right distribution. We can compute the difference between the two points quite explicitly. The interesting part of the calculation comes **two blowups after the curve has already become smooth**.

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

Once the total transform has simple normal crossings, each component is locally a coordinate hyperplane. In a coordinate $$u$$ cutting out $$E$$, the corresponding factor in the integral is

$$
|u|^{a_E-2sN_E}\,du.
$$

This is integrable precisely when $$a_E-2sN_E>-1$$. At a crossing the two coordinates give independent conditions. We therefore take the minimum over the components with real points above the origin, including the strict transform,

$$
\lambda_0=\min_E\frac{a_E+1}{2N_E}.
$$

The numerator is the log discrepancy. The factor of two in the denominator comes from squaring $$f$$.

## Three point blowups

![The cusp becomes a smooth curve tangent to the first exceptional line. A second blowup gives three concurrent lines. The third separates their intersections on the new exceptional line.](/assets/learning-at-a-cusp.svg)

*The strict transform is blue. The last panel shows the three points on the exceptional projective line, including the point at infinity.*

### 1. A tangency

Blow up the origin. In the chart $$x=u,\ y=uv$$ we get

$$
\begin{aligned}
f&=u^2(v^2-u),\\
dx\wedge dy&=u\,du\wedge dv.
\end{aligned}
$$

The exceptional curve $$E_1$$ has $$(N_1,a_1)=(2,1)$$. The strict transform $$u=v^2$$ is smooth, but its tangent at the origin is precisely $$E_1=\{u=0\}$$. In the other chart, $$x=uv,\ y=v$$, the factor $$1-u^3v$$ in $$f=v^2(1-u^3v)$$ is a unit along the exceptional curve.

### 2. A triple point

Blow up the point of tangency. In the chart $$u=st,\ v=t$$ we have

$$
\begin{aligned}
f&=s^2t^3(t-s),\\
dx\wedge dy&=st^2\,ds\wedge dt.
\end{aligned}
$$

The new exceptional curve $$E_2=\{t=0\}$$ has $$(N_2,a_2)=(3,2)$$. The old exceptional curve and the cusp now have strict transforms $$s=0$$ and $$t=s$$, respectively.

All three lines meet transversely in pairs. It is tempting to stop here. But on a surface there are only two coordinate axes, and we have three lines through one point. In particular, we cannot test integrability one coordinate at a time yet.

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

On the new exceptional curve $$E_3=\{r=0\}$$, the coordinate $$z=t/s$$ records a slope. The three lines through the old triple point meet $$E_3$$ at $$0,1,\infty$$. The complementary chart $$t=r,\ s=rw$$ covers the last point. There $$f=r^6w^2(1-w)$$ and the absolute Jacobian is $$\lvert r\rvert^4\lvert w\rvert$$. We now have simple normal crossings.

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

---

For the classical calculation, see [Benito, Faber and Smith on the log canonical threshold of the cusp](https://imsc.uni-graz.at/faber/files/BFK_Frobenius.pdf#page=8). For the role of the RLCT in Bayesian model selection, see Watanabe’s [A Widely Applicable Bayesian Information Criterion](https://www.jmlr.org/papers/v14/watanabe13a.html).
