# Exporta os dados reais usados nos gráficos SVG da apresentação (slides/data.js)
# Executar a partir da pasta "final exam":  Rscript slides/build/export_data.R
suppressPackageStartupMessages({
  library(readxl); library(jsonlite); library(MASS)
})

dados <- as.data.frame(read_excel("2026_Ricardocruz.xlsx", sheet = "Data"))
dados$Obs <- seq_len(nrow(dados))
dados$Studio    <- factor(dados$Studio, levels = c("No", "Yes"))
dados$Pandemic  <- factor(dados$Pandemic, levels = c("No", "Yes"))
dados$Category  <- relevel(factor(dados$Category), ref = "Metal hero")
dados$Broadcast <- relevel(factor(dados$Broadcast), ref = "Rede Manchete")
n <- nrow(dados)

r4 <- function(x) round(x, 6)

# ---------- Slide 2: box-plots (estatísticas do boxplot clássico, Tukey 1,5 IQR) ----------
bx <- function(v) {
  q <- as.numeric(quantile(v, c(.25, .5, .75)))
  iqr <- q[3] - q[1]
  lo <- min(v[v >= q[1] - 1.5 * iqr]); hi <- max(v[v <= q[3] + 1.5 * iqr])
  out <- which(v < q[1] - 1.5 * iqr | v > q[3] + 1.5 * iqr)
  list(q1 = q[1], med = q[2], q3 = q[3], mean = mean(v), lo = lo, hi = hi,
       min = min(v), max = max(v),
       out = lapply(out, function(i) list(obs = i, v = v[i], label = dados$Label[i])))
}
box <- list(
  Likes = bx(dados$Likes), Views = bx(dados$Views),
  Comments = bx(dados$Comments), Length = bx(dados$Length)
)

# ---------- Slide 3: waffle + dispersões ----------
ord_lv <- function(f) names(sort(table(f), decreasing = TRUE))
waffle <- lapply(c("Studio", "Pandemic", "Category", "Broadcast"), function(v) {
  f <- as.character(dados[[v]])
  lv <- ord_lv(f)
  list(var = v, levels = lapply(lv, function(l) list(name = l, n = sum(f == l),
       obs = which(f == l))))
})
pts <- lapply(seq_len(n), function(i) list(
  obs = i, label = dados$Label[i], likes = dados$Likes[i], views = dados$Views[i],
  comments = dados$Comments[i], length = dados$Length[i]))

# ---------- Slides 4-6: modelo completo ----------
m_full <- lm(Likes ~ Lifetime + Length + Views + Comments + Singers + Year +
               Studio + Pandemic + Category + Broadcast, data = dados)
nomes <- c("Lifetime", "Length", "Views", "Comments", "Singers", "Year",
           "Studio:Yes", "Pandemic:Yes", "Cat:Henshin", "Cat:Kamen",
           "Cat:Sentai", "Broad:Band", "Broad:Record")
diag_colin <- function(modelo) {
  X <- model.matrix(modelo)[, -1, drop = FALSE]
  Xc <- scale(X, center = TRUE, scale = FALSE)
  Xu <- sweep(Xc, 2, sqrt(colSums(Xc^2)), "/")
  R <- crossprod(Xu); e <- eigen(R)
  list(vif = diag(solve(R)), av = e$values, vec = e$vectors)
}
mc <- diag_colin(m_full)
vif_full <- lapply(seq_along(nomes), function(i) list(name = nomes[i], vif = r4(mc$vif[i])))
ev <- mc$vec[, ncol(mc$vec)]
if (ev[which(nomes == "Comments")] > 0) ev <- -ev
m_nolen <- update(m_full, . ~ . - Length)
mc2 <- diag_colin(m_nolen)
nomes2 <- setdiff(nomes, "Length")
vif_nolen <- lapply(seq_along(nomes2), function(i) list(name = nomes2[i], vif = r4(mc2$vif[i])))
tc <- summary(m_full)$coefficients[-1, 3]
tvals <- lapply(seq_along(nomes), function(i) list(name = nomes[i], t = r4(abs(tc[i]))))

# ---------- Slides 8-11: modelo final ----------
m <- lm(Likes ~ Views + Comments, data = dados)
ts <- rstudent(m)
qq <- qqnorm(ts, plot.it = FALSE)
ordem <- rank(dados$Posted, ties.method = "first")
e_y_v <- resid(lm(Likes ~ Comments, data = dados)); e_v <- resid(lm(Views ~ Comments, data = dados))
e_y_c <- resid(lm(Likes ~ Views, data = dados));    e_c <- resid(lm(Comments ~ Views, data = dados))
resid_pts <- lapply(seq_len(n), function(i) list(
  obs = i, label = dados$Label[i], t = r4(ts[i]), yhat = r4(fitted(m)[i]),
  qx = r4(qq$x[i]), ord = ordem[i],
  avp_vx = r4(e_v[i]), avp_vy = r4(e_y_v[i]), avp_cx = r4(e_c[i]), avp_cy = r4(e_y_c[i]),
  obsY = dados$Likes[i]))
avp_slopes <- list(v = unname(coef(lm(e_y_v ~ e_v))[2]), c = unname(coef(lm(e_y_c ~ e_c))[2]))

bc <- boxcox(Likes ~ Views + Comments, data = dados, lambda = seq(-1, 2.0, 0.005), plotit = FALSE)
bc_fine <- boxcox(Likes ~ Views + Comments, data = dados, lambda = seq(0.9, 1.3, 0.001), plotit = FALSE)
lam_hat <- bc_fine$x[which.max(bc_fine$y)]
lim95 <- max(bc_fine$y) - 0.5 * qchisq(0.95, 1)
ci <- range(bc_fine$x[bc_fine$y >= lim95])

out <- list(
  box = box, waffle = waffle, pts = pts,
  vif_full = vif_full,
  eigvec = list(Length = r4(ev[2]), Views = r4(ev[3]), Comments = r4(ev[4])),
  vif_nolen = vif_nolen, tvals = tvals,
  resid = resid_pts, avp_slopes = avp_slopes,
  boxcox = list(lambda = r4(bc$x), ll = r4(bc$y), fine_lambda = r4(bc_fine$x), fine_ll = r4(bc_fine$y),
                lam_hat = lam_hat, ci = ci, lim95 = r4(lim95))
)
writeLines(paste0("window.DECK_DATA = ", toJSON(out, auto_unbox = TRUE, digits = NA), ";"),
           "slides/data.js", useBytes = TRUE)
cat("ok: lam_hat =", lam_hat, " ci =", ci, "\n")
cat("max VIF full:", max(mc$vif), " nolen:", max(mc2$vif), "\n")
cat("eig:", ev[2:4], "\n")
