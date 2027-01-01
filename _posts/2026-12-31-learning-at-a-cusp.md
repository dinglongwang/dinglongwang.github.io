---
layout: post
title: Learning at a Cusp
permalink: /blog/learning-at-a-cusp/
description: How two fits of a four-neuron network can have identical likelihoods and different posterior mass. Three blowups reveal a cusp in weight space.
---

Take a neural network with one input, four hidden units and one output,

$$
F_\theta(t)=\sum_{i=1}^4 a_i\tanh(b_i t).
$$

All eight weights are trainable. Suppose we observe independent pairs $$(X,Y)$$ with $$X$$ uniform on $$\{1,2,3,4\}$$ and

$$
Y\mid X=t\sim\mathcal N(\tanh t,1).
$$

We fit a Gaussian with mean $$F_\theta(t)$$ and variance one. **Can the posterior favor one set of weights when two sets fit equally well?**

Switch between the two fits below. The last row shows the prediction at an input we never observe.

<link rel="stylesheet" href="{{ '/assets/css/cusp-blowups.css' | relative_url }}?v=network-3">
<script defer src="{{ '/assets/js/cusp-formation.js' | relative_url }}?v=2"></script>
{% include cusp-network.html %}

At A the network gives $$\tanh t$$ for every real $$t$$. At B we choose $$b=(1.1,0.88,-0.08,0.04)$$ and solve four linear equations for the output weights,

$$
\sum_i a_i\tanh(b_i j)=\tanh j,\qquad j=1,2,3,4.
$$

The weights in the figure are rounded. The four means agree exactly, so the two fits have the same likelihood for every possible sample. Yet the posterior eventually puts more mass near A. A cusp in weight space leaves more room there for *nearly* correct predictions.

## What does Fisher information detect?
{: #fisher-information}

Hold one observation $$(t,y)$$ fixed and vary the weights. The gradient of its log likelihood is the **score**,

$$
S_\theta(t,y)=\nabla_\theta\log p_\theta(y\mid t)
=(y-F_\theta(t))\nabla_\theta F_\theta(t).
$$

The **Fisher information** is $$I(\theta)=\mathbb E_\theta[S_\theta S_\theta^\top]$$. In a direction $$h$$ it measures the mean square change in log likelihood to first order,

$$
h^\top I(\theta)h
=\mathbb E_\theta[(h^\top S_\theta)^2]
=\frac14\sum_{j=1}^4\bigl(dF_\theta(j)[h]\bigr)^2.
$$

It is **nonsingular** if this is positive for every nonzero $$h$$. This [regularity assumption](#regularity-references) fails everywhere in our network. Four means can detect at most four independent changes in eight weights.

At B, varying just the output weights gives four independent changes. The matrix $$(\tanh(b_i j))_{j,i=1}^4$$ has determinant about $$-2.98\times 10^{-6}$$, so B is a smooth fit.

At A we lose one more direction. Differentiating with respect to the weights gives just three independent functions on the four inputs,

$$
\tanh t,\qquad t\,\mathrm{sech}^2 t,\qquad t.
$$

What happens in the directions that the score misses?

## How a cusp appears
{: #network-cusp}

At A, $$b=(1,1,0,0)$$ and $$a=(1/2,1/2,1,2)$$. Write $$\sigma=\tanh$$. First, separate the two identical units by setting $$b_1=1+v$$ and $$b_2=1-v$$. Their linear changes cancel,

$$
\begin{aligned}
&\tfrac12\sigma((1+v)t)+\tfrac12\sigma((1-v)t)\\
&\qquad=\sigma(t)+\tfrac12 v^2t^2\sigma''(t)+O(v^4).
\end{aligned}
$$

Now turn on the two silent units along $$b_3=2u,\ b_4=-u$$. Their linear changes also cancel. Since $$\tanh$$ is odd, the first surviving term is cubic,

$$
\sigma(2ut)+2\sigma(-ut)=-2u^3t^3+O(u^5).
$$

At input $$1$$, watch the two changes on the left add up to the prediction error $$H_1$$ on the right. Drag the slider through zero. The first pair gives the same error on either side, while the second pair changes sign.

{% include cusp-formation.html part="pairs" %}

### Why do the square and the cube enter the same equation?

Collect the four prediction errors in a vector

$$
H(\theta)=\bigl(F_\theta(j)-\sigma(j)\bigr)_{j=1}^4.
$$

Keep the two splits $$v=(b_1-b_2)/2$$ and $$u=(b_3-b_4)/3$$ fixed. We can still change the total output weight of the first pair and shift the input weights of each pair together. Near A these three adjustments let us set $$H_1=H_2=H_3=0$$.

Only the fourth prediction remains. Its error is a nonzero factor times $$y^2-x^3$$, where $$y=v$$ and $$x$$ is a smooth rescaling of $$u$$ that reverses its sign near A. Watch the two bars match twice at $$x=1/4$$, once for each sign of $$y=\pm1/8$$.

Now vary $$x$$. Draw the line $$s=x^3$$ in the $$(s,y)$$ plane. Each intersection with $$s=y^2$$ gives a value of $$y$$ that fits the fourth input.

{% include cusp-formation.html part="fits" %}

The animation keeps $$a_1=a_2$$, $$a_3=1$$ and $$a_4=2$$. Along the two branches, swapping the first two neurons sends $$y$$ to $$-y$$ without changing a single prediction. The full network still has eight trainable weights.

With $$z=(H_1,H_2,H_3)$$ and three free coordinates $$w$$, the exact fits near A are precisely

$$
\boxed{z=0,\qquad y^2=x^3,\qquad w\ \text{free}.}
$$

These are coordinates in weight space. A fifth input would impose another equation, as the [opening figure](#network-fits) illustrates.

<details class="cusp-proof" markdown="1">
<summary>Why the equation is exactly a cusp</summary>

Use the three coordinates

$$
\begin{aligned}
r_1&=a_1+a_2-1,\\
r_2&=a_1(b_1-1)+a_2(b_2-1),\\
r_3&=a_3b_3+a_4b_4,
\end{aligned}
$$

together with $$v=(b_1-b_2)/2$$, $$u=(b_3-b_4)/3$$ and $$w=(a_1-a_2,a_3-1,a_4-2)$$. They determine the weights analytically near A since each pair of output weights has nonzero sum.

On $$r=0$$ the first pair's error is divisible by $$v^2$$ and the second pair's contribution by $$u^3$$, even as $$w$$ varies. Indeed the weighted linear terms vanish by construction. Subtracting the restriction to $$r=0$$ gives the exact analytic factorization

$$
H=M r+P v^2+Q u^3.
$$

At A the columns of $$M$$ are the three functions above evaluated at $$1,2,3,4$$, while $$P=\tfrac12 t^2\sigma''(t)$$ and $$Q=-2t^3$$ on those inputs. Both $$[M\ P]$$ and $$[M\ Q]$$ are invertible.

To check this, replace $$e^2$$ by an indeterminate $$q$$ in $$\sigma(j)=(q^j-1)/(q^j+1)$$ and use $$\sigma'=1-\sigma^2$$, $$\sigma''=-2\sigma\sigma'$$. Expanding the two determinants at $$q=\infty$$ gives leading terms $$32q^{-3}$$ and $$144q^{-1}$$ respectively. Both are nonzero rational functions over $$\mathbb Q$$, so neither vanishes at the transcendental number $$e^2$$.

Let $$M_0$$ consist of the first three rows of $$M$$. The same check gives leading term $$-4q^{-1}$$ for $$\det M_0$$ at A, so we can use $$z=(H_1,H_2,H_3)$$ in place of $$r$$.

Put $$T=[M\ P]$$ and write $$T^{-1}Q=(\alpha,\beta)$$. The second determinant ensures $$\beta\ne0$$ locally. Then

$$
T^{-1}H=(r+\alpha u^3,\ v^2+\beta u^3).
$$

The coefficient of $$H_4$$ in the last row is $$\det M_0/\det T$$, which is nonzero. Hence on $$z=0$$ the fourth equation reads

$$
\frac{\det M_0}{\det T}\,H_4=v^2+\beta u^3.
$$

Set $$x=u\sqrt[3]{-\beta}$$, $$y=v$$ and keep $$w$$. At A the ratio $$\beta=\det[M\ Q]/\det T$$ is approximately $$203.54$$, so the change of coordinates reverses the sign of $$u$$. Its derivative is invertible. This proves the claim, including all higher-order terms.

</details>

## Which points are singular?

Let $$X\subseteq\mathbb A^d$$ be a variety whose defining ideal is generated by $$f_1,\ldots,f_r$$. Linearizing these equations at a point $$p\in X$$ gives the **Zariski tangent space**

$$
T_pX=\ker J_F(p),\qquad
F=(f_1,\ldots,f_r),
$$

where $$J_F(p)$$ is the Jacobian matrix of $$F$$ at $$p$$. We say that $$X$$ is **nonsingular** at $$p$$ if

$$
\dim T_pX=\dim_p X,
$$

where $$\dim_p X$$ is the local dimension of $$X$$ at $$p$$. A variety is nonsingular if this holds at every point. See [Hartshorne, *Algebraic Geometry*, I, §5 and Exercise I.5.10(a)](https://link.springer.com/chapter/10.1007/978-1-4757-3849-0_1).

For $$C=\{y^2=x^3\}$$ the linearized equation at $$(x,y)$$ is $$-3x^2h_1+2yh_2=0$$. This cuts out a line at every smooth point. At the origin it becomes $$0=0$$. The Zariski tangent space is the entire plane, even though the cusp has just one limiting tangent line, $$y=0$$.

For the network, $$I=\tfrac14 J_H^\top J_H$$, so its kernel is the tangent space cut out by the linearized prediction equations. At an exact fit, multiplying $$H$$ by an invertible matrix of functions preserves this kernel. Thus the three equations $$z=0$$ contribute rank three, and the cusp equation contributes one more away from the tip. **The Fisher rank is three at A and four at nearby smooth fits.** Both Fisher matrices are singular.

## How much room is there near a good fit?

Averaging the Gaussian Kullback–Leibler divergence over the four inputs gives

$$
K(\theta)=\tfrac18\|H(\theta)\|^2
\asymp \|z\|^2+\underbrace{(y^2-x^3)^2}_{f(x,y)^2}.
$$

Here $$\asymp$$ means bounded above and below by positive constant multiples. This follows from the invertible matrix in the proof above. At any exact fit $$H=0$$, direct differentiation gives $$\nabla^2 K=I$$.

Take a smooth prior density $$\varphi$$ positive near the fits. In a small coordinate box $$U$$, measure the prior mass of nearly correct predictions,

$$
V_U(\epsilon)=\int_{U\cap\{K<\epsilon\}}\varphi(\theta)\,d\theta.
$$

Each of the three $$z$$ coordinates contributes a factor of order $$\sqrt{\epsilon}$$. The three free coordinates $$w$$ contribute a constant factor. The only question left is the area of the strip $$\lvert f\rvert<\sqrt{\epsilon}$$ in the plane.

Near a smooth point $$(x,y)=(q^2,q^3)$$ with $$q\ne0$$, we can use $$x$$ and $$f=y^2-x^3$$ as coordinates since $$\partial f/\partial y=2y\ne0$$. The area is of order $$\epsilon^{1/2}$$. Including the three $$z$$ directions gives $$V_U(\epsilon)\asymp\epsilon^2$$.

At the origin this coordinate change breaks down. We can still get a hint from the scaling

$$
f(t^2x,t^3y)=t^6 f(x,y).
$$

Taking $$t=\epsilon^{1/12}$$ shrinks the loss by a factor of $$\epsilon$$ and the area by a factor of $$t^5=\epsilon^{5/12}$$. This accounts for a small box around the tip. But the sublevel set extends along both branches of the cusp, well outside that box. Could those thin tails change the exponent, or contribute a logarithm?

## The integrability threshold

The local real log canonical threshold (RLCT) is the integrability threshold of a negative power of the loss. For the planar part $$f^2$$ it is

$$
\lambda_0=\sup\left\{s>0:\int_U |f|^{-2s}\,dx\,dy<\infty\right\},
$$

where $$U$$ is now a small neighborhood of the origin in the plane. To compute it, we will keep track of two quantities for each divisor $$E$$ on a log resolution $$\pi$$. Let $$N_E$$ be the order of vanishing of $$f\circ\pi$$ and $$a_E$$ that of the Jacobian determinant of $$\pi$$.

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

The decisive step comes **two blowups after the strict transform of the cusp has become smooth**.

<script defer src="{{ '/assets/js/cusp-blowups.js' | relative_url }}?v=3"></script>
{% if jekyll.environment == "development" %}{% include cusp-palette-preview.html %}{% endif %}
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

The strict transform $$C_1=\{u=v^2\}$$ is smooth because $$v$$ is a local coordinate on it, even at the origin. **One blowup resolves the cusp as a curve.** See [Hartshorne, Exercise I.4.10](https://link.springer.com/chapter/10.1007/978-1-4757-3849-0_1).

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

## Back to the eight weights
{: #network-posterior}

The three blowups give $$5/12$$ for the **two-dimensional part** of the loss. We can check the area directly. Setting $$x=\epsilon^{1/6}X$$ and $$y=\epsilon^{1/4}Y$$ contributes a Jacobian factor $$\epsilon^{5/12}$$ and leaves the region

$$
|Y^2-X^3|<1.
$$

For $$X>1$$ its total vertical width is

$$
2\left(\sqrt{X^3+1}-\sqrt{X^3-1}\right)
\sim 2X^{-3/2}.
$$

The tails are integrable, and there are no points with $$X<-1$$. The rescaled area thus tends to a finite positive limit.

Now restore the three $$z$$ directions. Each contributes $$1/2$$ to the volume exponent. The local learning coefficients for the full network are

$$
\begin{aligned}
\lambda_{\rm cusp}&=\frac32+\frac5{12}=\frac{23}{12},\\
\lambda_{\rm smooth}&=\frac32+\frac12=2.
\end{aligned}
$$

At B the four mean errors themselves are independent coordinates, giving the same exponent $$2$$ as on the smooth part of the cusp. Take small fixed neighborhoods $$U_A$$ and $$U_B$$ of the two fits in the opening figure. With $$n$$ observations the relevant loss scale is $$1/n$$. The posterior odds satisfy

$$
\frac{\Pi(U_A\mid\mathcal D_n)}{\Pi(U_B\mid\mathcal D_n)}
\asymp_P \frac{n^{-23/12}}{n^{-2}}=n^{1/12}.
$$

Here $$\asymp_P$$ means that the ratio of the two sides and its reciprocal are bounded in probability. At the exact fits the posterior *density ratio* stays equal to the prior density ratio for every sample. The *masses of their neighborhoods* pull apart. This comparison is local. Other regions of weight space may also carry posterior mass.

<details class="cusp-proof" markdown="1">
<summary>Why the same powers hold for noisy observations</summary>

Group the observations by input. Let $$N_j$$ be the count at $$j$$ and $$\bar e_j$$ the average of $$Y-\tanh j$$ there. Up to a factor independent of the weights, the likelihood is

$$
L_n(\theta)=\exp\left[-\frac12\sum_{j=1}^4
N_j(H_j(\theta)-\bar e_j)^2\right].
$$

With arbitrarily high probability for large $$n$$, all $$N_j\ge n/8$$ and $$\sum_j N_j\bar e_j^2\le M$$ for a sufficiently large fixed $$M$$. Indeed the proportions converge to $$1/4$$ and, conditional on positive counts, the four scaled errors $$\sqrt{N_j}\bar e_j$$ are independent standard normals. On this event,

$$
e^{-M-8nK}\le L_n\le e^{M/2-nK/4}.
$$

For any fixed $$c>0$$, integration in layers gives

$$
\int_U e^{-cnK}\varphi\,d\theta
=\int_0^\infty e^{-t}V_U(t/(cn))\,dt.
$$

Thus a local volume of order $$\epsilon^\lambda$$ contributes order $$n^{-\lambda}$$. A factor of $$\log(1/\epsilon)$$ likewise contributes $$\log n$$. The posterior normalizing constant cancels in the odds.

</details>

## What if the RLCTs agree?
{: #node}

Return to fit A and freeze every weight except those of the third neuron. Write $$(a,b)=(a_3,b_3)$$. With a prior on these two weights alone, the network becomes

$$
F_{a,b}(t)=\tanh t+a\tanh(bt).
$$

The extra neuron contributes zero when either its input weight or its output weight vanishes. The two lines of exact fits meet at a **node**. In this slice A itself is the smooth point $$(1,0)$$.

$$
K(a,b)=a^2b^2 U(b),\qquad
U(b)=\frac18\sum_{j=1}^4\left(\frac{\tanh(bj)}b\right)^2.
$$

Since $$U(0)=15/4$$ by continuity, the coordinates $$u=a\sqrt{U(b)}$$ and $$v=b$$ give $$K=u^2v^2$$. No blowup is needed.

The nodal cubic in the figure has the same local form. Its two branches straighten under $$u=y+x\sqrt{1+x}$$ and $$v=y-x\sqrt{1+x}$$, giving $$y^2-x^2(1+x)=uv$$. The Jacobian determinant at the origin is $$2$$.

Take two squares of side $$2a$$ in the $$(u,v)$$ plane, centered at the node $$(0,0)$$ and the smooth point $$(2a,0)$$, with $$a=1/4$$. How much of each square satisfies $$K<1/n$$?

{% include nodal-cubic.html %}

Write $$\delta=n^{-1/2}\le a^2$$. In the square around the smooth point the shaded area is $$2\delta\int_a^{3a}du/u=2\delta\log 3$$. At the node it is

$$
4\int_0^a\min\left(a,\frac{\delta}{u}\right)du
=4\delta\left(1+\log\frac{a^2}{\delta}\right).
$$

Where does the logarithm come from? Each strip $$b<u<2b$$ between $$\delta/a$$ and $$a$$ contributes the same area $$2\delta\log 2$$. Halving the width doubles the height. Each time we quadruple $$n$$, one more such strip fits.

A smooth change of coordinates and a smooth positive prior preserve these orders. In [singular learning theory](https://www.jmlr.org/papers/volume14/watanabe13a/watanabe13a.pdf#page=8), we write the order of this local prior mass as $$n^{-\lambda}(\log n)^{m-1}$$. At the smooth point only $$v$$ vanishes, giving $$(\lambda,m)=(1/2,1)$$. At the node both coordinates contribute a pole at $$s=1/2$$ to the integral of $$K^{-s}$$, giving $$(\lambda,m)=(1/2,2)$$.

In this two-weight model, the posterior odds of the node neighborhood over the smooth one grow on the order of $$\log n$$ in probability. At the cusp the learning coefficients differ. At the node, **multiplicity breaks the tie**.

---

## Where regularity enters
{: #regularity-references}

* Lehmann and Casella, [*Theory of Point Estimation*](https://link.springer.com/chapter/10.1007/0-387-22728-8_2), 2nd ed., Ch. 2, Theorem 6.6, assume positive definite information to obtain the multiparameter Cramér–Rao bound.
* Casella and Berger, [*Statistical Inference*](https://pages.stat.wisc.edu/~shao/stat610/Casella_Berger_Statistical_Inference.pdf#page=498), 2nd ed., Theorem 10.1.12, give conditions for asymptotic efficiency of the MLE. Condition (A2) in §10.6.2 requires **identifiability**. This separate assumption also fails here because distinct weights give the same distribution on all four inputs.
* Jun Shao, [*Mathematical Statistics*](https://link.springer.com/book/10.1007/b97553), 2nd ed., [Theorems 4.16–4.17](https://pages.stat.wisc.edu/~shao/stat710/stat710-06.pdf#page=5), assumes positive definite information to establish asymptotic efficiency of consistent roots of the likelihood equation.
* A. W. van der Vaart, [*Asymptotic Statistics*](https://www.cambridge.org/core/books/asymptotic-statistics/A3C7DAD3F7E66A1FA60E9C8FE132EE1D), assumes nonsingular information for both asymptotic normality of the MLE (Theorem 5.39) and the [Bernstein–von Mises theorem](https://www.cambridge.org/core/books/abs/asymptotic-statistics/bayes-procedures/C6D13B7A718EE439B6808CD988180A01) (Theorem 10.1). In the latter, the Gaussian approximation to the posterior has covariance $$I(\theta_0)^{-1}/n$$ at the true parameter $$\theta_0$$.

## Further reading

For the classical calculation, see [Benito, Faber and Smith on the log canonical threshold of the cusp](https://imsc.uni-graz.at/faber/files/BFK_Frobenius.pdf#page=8). For the role of the RLCT in Bayesian model selection, see Watanabe’s [A Widely Applicable Bayesian Information Criterion](https://www.jmlr.org/papers/v14/watanabe13a.html).
