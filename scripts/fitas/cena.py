# Cena das fitas de cetim da landing do Matheus. Roda dentro do Blender 4.5; quem chama é o gerar.mjs:
#   blender -b -P cena.py -- '{"lado":"e","y0":0,"y1":-0.34,"saida":"/caminho/x.png"}'
# Medidas em metros. y=0 é o topo da página e desce negativo; x=0 é a beirada de fora da tela.
import bpy, sys, json, math
import numpy as np

CORES = {
    'vermelho': (0.56, 0.008, 0.022),
    'marrom': (0.130, 0.040, 0.014),
    'branco': (0.86, 0.83, 0.76),
    'amarelo': (0.90, 0.50, 0.012),
    'verde': (0.012, 0.25, 0.060),
}

# cor e largura de cada fita, por lado
FITAS = dict(
    e=[('vermelho', 0.015), ('amarelo', 0.011), ('branco', 0.013), ('verde', 0.0085)],
    d=[('marrom', 0.015), ('verde', 0.012), ('amarelo', 0.0085), ('vermelho', 0.011)],
)
SEMENTE = dict(e=37, d=41)

B = 0.085                # faixa por onde as fitas passeiam
Y0 = 0.34                # altura do topo; dali pra baixo o caimento se repete
VOLTA = 12 * 0.425       # comprimento do trecho que se repete
NO = (0.060, -0.058)     # onde as fitas se juntam, debaixo da rosa
R = 0.054                # raio da rosa
JUNTA = 0.07             # quanto antes do fim do topo as fitas já estão no caminho que se repete
AMPX, KX = 0.024, (4, 12)
MARGEM = (0.002, 0.006)

DY = 0.002
Z0, ZR = 0.006, 0.020
FOLGA = 0.003
BAMBA, DEITA, DEITA_X, LADEIRA, RUGA = 0.25, 0.95, 2.6, 0.5, 0.022

# de onde vem cada clarão, miolo e borda em graus, força
LUZES = [((-0.45, 0.25, 0.86), 7, 24, 9.0), ((0.35, -0.35, 0.87), 8, 30, 3.0), ((-0.5, 0.6, 0.6), 20, 60, 1.2)]
AMBIENTE = 0.10

PAR = dict(lado='e', y0=0.0, y1=-Y0, px_m=4000, largura=0.105, saida='/tmp/fitas.png', amostras=24, corte=None, ponta=0.27, peca=0)


def smoothstep(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def ruido(rng, Lp, kmin, kmax, expo=1.0):
    ks = np.arange(kmin, kmax + 1)
    a = (0.5 + rng.random(ks.size)) * ks ** (-float(expo))
    f = rng.random(ks.size) * 2 * np.pi
    a /= np.sqrt((a ** 2).sum() / 2)
    return lambda yp: (np.sin(2 * np.pi * np.outer(yp, ks) / Lp + f) * a).sum(1)


def alisar(a, sigma, periodico):
    n = a.shape[-1]
    if periodico:
        k = np.fft.rfftfreq(n)
        return np.fft.irfft(np.fft.rfft(a, axis=-1) * np.exp(-2 * (np.pi * k * sigma) ** 2), n, axis=-1)
    r = int(4 * sigma)
    nucleo = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    nucleo /= nucleo.sum()
    pad = np.pad(a, [(0, 0)] * (a.ndim - 1) + [(r, r)], mode='edge')
    return np.stack([np.convolve(l, nucleo, mode='valid') for l in pad.reshape(-1, pad.shape[-1])]).reshape(a.shape)


class Cena:
    """O caminho, a torção e a altura de cada fita de um lado da página."""

    def __init__(self, lado):
        self.lado = lado
        self.sx = 1 if lado == 'e' else -1
        self.fitas = FITAS[lado]
        self.n = n = len(self.fitas)
        self.W = np.array([l for _, l in self.fitas])
        Lp = VOLTA
        rng = np.random.default_rng(SEMENTE[lado])
        raias = (np.arange(n) + 0.5) / n
        rng.shuffle(raias)
        self.raia = B * (0.16 + 0.68 * raias)
        self.fx = [ruido(rng, Lp, KX[0], KX[1], 0.8) for _ in range(n)]
        self.fo = [ruido(rng, Lp, int(Lp / 0.36), int(Lp / 0.11), 0.6) for _ in range(n)]
        self.fr = [ruido(rng, Lp, 1, 6, 0.5) for _ in range(n)]
        self.ft = [ruido(rng, Lp, int(Lp / 0.9), int(Lp / 0.25), 0.7) for _ in range(n)]
        # a fita vira (mostra o avesso) nas curvas do caminho, onde ela já está de lado
        self.torc = []
        yp = np.arange(int(round(Lp / DY))) * DY
        for i in range(n):
            xx = np.gradient(np.gradient(self.caminho(i, yp), DY), DY)
            pico = np.flatnonzero((np.abs(xx) > np.roll(np.abs(xx), 1)) & (np.abs(xx) >= np.roll(np.abs(xx), -1)) & (np.abs(xx) > 0.8))
            comp = self.W[i] * rng.uniform(6, 10)
            pico = [k for k in pico if comp < yp[k] < Lp - comp]
            rng.shuffle(pico)
            quer = max(1, int(round(Lp / rng.uniform(1.0, 1.6) / 2)))
            pos, sinais = [], []
            for sinal in (1, -1):
                achou = 0
                for k in pico:
                    if achou < quer and np.sign(xx[k]) == sinal and all(abs(yp[k] - q) > 0.3 for q in pos):
                        pos.append(yp[k]); sinais.append(sinal); achou += 1
            sobra = sum(sinais)
            while sobra != 0:
                k = max(j for j, s_ in enumerate(sinais) if s_ == np.sign(sobra))
                pos.pop(k); sinais.pop(k); sobra = sum(sinais)
            self.torc.append((pos, sinais, [comp] * len(pos)))
        # rugas miúdas do tecido: ondinhas de 1 a 6 cm que quebram o brilho
        self.ruga = []
        for i in range(n):
            m = 14
            ks = rng.integers(int(Lp / 0.06), int(Lp / 0.012), m)
            lam = Lp / ks
            self.ruga.append((2 * np.pi * ks / Lp, RUGA * lam * (0.4 + rng.random(m)) / np.sqrt(m), rng.uniform(-2.2, 2.2, m), rng.random(m) * 6.283))
        self.espalha = (rng.random(n) - 0.5) * R * 0.7
        self.yf = NO[1]
        # a ordem da pilha e a altura de cada fita: primeiro o trecho que se repete, depois o topo, subindo a partir dele
        self.yper = -Y0 - np.arange(int(round(Lp / DY))) * DY
        dados = self.avaliar(self.yper)
        ordem = list(np.argsort(dados[3][:, 0]))
        for volta in range(8):
            ORD, fim = self.ordenar(dados, ordem, True, range(len(self.yper)))
            if fim == ordem:
                break
            ordem = fim
        self.zper = self.empilhar(dados, ORD, True)
        self.ytopo = np.arange(self.yf + 0.012, -Y0 - 0.30, -DY)
        dados = self.avaliar(self.ytopo)
        embaixo = np.flatnonzero(self.ytopo < -Y0)
        ORDt = np.zeros((len(self.ytopo), n), dtype=int)
        ORDt[embaixo] = ORD[np.round((-Y0 - self.ytopo[embaixo]) / DY).astype(int) % len(self.yper)]
        cima, _ = self.ordenar(dados, list(ORD[0]), False, range(embaixo[0] - 1, -1, -1))
        ORDt[:embaixo[0]] = cima[:embaixo[0]]
        self.ztopo = self.empilhar(dados, ORDt, False)

    def zperiodico(self, y):
        yp = np.mod(-Y0 - y, VOLTA) / DY
        i0 = np.floor(yp).astype(int)
        f = yp - i0
        N = self.zper.shape[1]
        return self.zper[:, i0 % N] * (1 - f) + self.zper[:, (i0 + 1) % N] * f

    def altura(self, y):
        z = self.zperiodico(y)
        topo = y > -Y0
        if topo.any():
            for i in range(self.n):
                z[i, topo] = np.interp(-y[topo], -self.ytopo, self.ztopo[i])
        return z

    def caminho(self, i, yp):
        w = self.W[i]
        lo, hi = MARGEM[0] + 0.2 * w, B - MARGEM[1] - 0.5 * w
        meio, meia = (lo + hi) / 2, (hi - lo) / 2
        bruto = self.raia[i] + AMPX * self.fx[i](yp)
        return meio + meia * np.tanh((bruto - meio) / meia)

    def avaliar(self, y):
        """x, torção, altura livre e vontade de ficar por cima de cada fita, em cada y (grade de passo DY, descendo)."""
        n, Lp = self.n, VOLTA
        y = np.concatenate([y[0] + DY * np.arange(3, 0, -1), y, y[-1] - DY * np.arange(1, 4)])
        yp = -Y0 - y
        d = self.yf - y
        t = np.clip((d - 0.3 * R) / (Y0 + self.yf - JUNTA - 0.3 * R), 0, 1)
        solta = smoothstep((d - 0.6 * R) / (2.2 * R))
        g = t * t * t * (t * (6 * t - 15) + 10)
        ypm = np.mod(yp, Lp)
        X, TH, ZI, RK = [], [], [], []
        for i in range(n):
            x0 = NO[0] + self.espalha[i] * np.tanh(np.maximum(d, 0) / R)
            x = x0 + g * (self.caminho(i, yp) - x0)
            th = np.zeros_like(y)
            for p, s, c in zip(*self.torc[i]):
                th += s * np.pi * smoothstep((ypm - p + c / 2) / c)
            xx = np.gradient(np.gradient(x, DY), DY)
            th += solta * (BAMBA * self.ft[i](yp) + DEITA * np.tanh(xx / DEITA_X))
            rk = self.fr[i](yp)
            zi = Z0 + 0.4 * ZR * (0.5 + 0.5 * np.tanh(rk)) + 0.0032 * self.fo[i](yp)
            X.append(x[3:-3]); TH.append(th[3:-3]); ZI.append(zi[3:-3]); RK.append(rk[3:-3])
        return np.array(X), np.array(TH), np.array(ZI), np.array(RK)

    def perto(self, dados, periodico):
        """Para cada par, 1 onde as duas fitas se cobrem, caindo a 0 a 5 cm dali."""
        X, TH = dados[0], dados[1]
        n, N = X.shape
        W = self.W[:, None]
        meia = 0.5 * W * np.abs(np.cos(TH)) + 0.002
        D = 0.05 / DY
        P = {}
        for i in range(n):
            for j in range(i + 1, n):
                m = np.abs(X[i] - X[j]) < meia[i] + meia[j] + 0.003
                mm = np.tile(m, 3) if periodico else m
                idx = np.arange(mm.size)
                esq = np.maximum.accumulate(np.where(mm, idx, -10 ** 9))
                dire = np.minimum.accumulate(np.where(mm, idx, 10 ** 9)[::-1])[::-1]
                dist = np.minimum(idx - esq, dire - idx)
                if periodico:
                    dist = dist[N:2 * N]
                P[i, j] = P[j, i] = smoothstep(1 - dist / D)
        return P

    def ordenar(self, dados, ordem, periodico, passos):
        """Quem está por cima de quem em cada altura. Duas fitas só trocam de lugar onde não se cobrem."""
        RK = dados[3]
        n, N = RK.shape
        P = self.perto(dados, periodico)
        ordem = list(ordem)
        ORD = np.zeros((N, n), dtype=int)
        for k in passos:
            trocou = True
            while trocou:
                trocou = False
                for p in range(n - 1):
                    a, b = ordem[p], ordem[p + 1]
                    if RK[a, k] > RK[b, k] + 0.05 and P[a, b][k] == 0:
                        ordem[p], ordem[p + 1] = b, a
                        trocou = True
            ORD[k] = ordem
        return ORD, ordem

    def empilhar(self, dados, ORD, periodico):
        """Altura de cada fita: a de cima sobe o que precisa pra passar por cima da de baixo, sem degrau."""
        X, TH, base, RK = dados
        n, N = X.shape
        sobra = 0.5 * self.W[:, None] * np.abs(np.sin(TH))
        base = np.maximum(base, 0.004 + sobra)
        P = self.perto(dados, periodico)
        lugar = np.argsort(ORD, axis=1).T
        queda = LADEIRA * DY
        M = int(0.12 / queda) + 1
        Z = base.copy()
        for volta in range(60):
            Zn = base.copy()
            for i in range(n):
                for j in range(n):
                    if i != j:
                        pede = base[i] + P[i, j] * (Z[j] + FOLGA + sobra[i] + sobra[j] - base[i])
                        Zn[i] = np.maximum(Zn[i], np.where(lugar[j] < lugar[i], pede, -1))
            if periodico:
                cone = Zn.copy()
                for m in range(1, M):
                    cone = np.maximum(cone, np.maximum(np.roll(Zn, m, 1), np.roll(Zn, -m, 1)) - m * queda)
            else:
                pad = np.pad(Zn, [(0, 0), (M, M)], mode='edge')
                cone = Zn.copy()
                for m in range(1, M):
                    cone = np.maximum(cone, np.maximum(pad[:, M - m:M - m + N], pad[:, M + m:M + m + N]) - m * queda)
            mudou = np.abs(cone - Z).max()
            Z = cone
            if mudou < 2e-5:
                break
        return alisar(Z, 0.004 / DY, periodico)


def malha(nome, verts, faces, uvs, material):
    me = bpy.data.meshes.new(nome)
    me.from_pydata(verts.tolist(), [], faces.tolist())
    me.update()
    idx = np.zeros(len(me.loops), dtype=np.int32)
    me.loops.foreach_get('vertex_index', idx)
    camada = me.uv_layers.new(name='uv')
    camada.data.foreach_set('uv', uvs[idx].ravel())
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), dtype=bool))
    me.materials.append(material)
    ob = bpy.data.objects.new(nome, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def fita(nome, cena, i, y, x, z, th, larg, material, fim=None, ponta='v', nu=9):
    """Tira de cetim ao longo de (x, y, z), torcida por th. fim: y em que a fita acaba, com a ponta cortada."""
    c = np.stack([cena.sx * x, y, z], 1)
    t = np.gradient(c, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None]
    zc = np.array([0.0, 0.0, 1.0])
    n0 = zc - (t @ zc)[:, None] * t
    n0 /= np.linalg.norm(n0, axis=1)[:, None]
    b0 = np.cross(n0, t)
    w = np.cos(th)[:, None] * b0 + np.sin(th)[:, None] * n0
    nn = -np.sin(th)[:, None] * b0 + np.cos(th)[:, None] * n0
    uu = np.linspace(-1, 1, nu)
    yq = np.repeat(y[:, None], nu, 1)
    if fim is not None:
        funda = larg * (0.95 if ponta == 'v' else 0.85)
        if ponta == 'v':
            corte = fim + funda * (1 - np.abs(uu))
        elif ponta == 'd':
            corte = fim + funda * (uu + 1) / 2
        else:
            corte = fim + funda * (1 - uu) / 2
        yq = np.maximum(yq, corte[None, :])
    P = np.zeros((len(y), nu, 3))
    cava = 0.035 * larg * (uu ** 2 - 1 / 3)
    kk, aa, cc, ff = cena.ruga[i]
    for j in range(nu):
        cj = np.stack([np.interp(-yq[:, j], -y, c[:, k]) for k in range(3)], 1)
        wj = np.stack([np.interp(-yq[:, j], -y, w[:, k]) for k in range(3)], 1)
        nj = np.stack([np.interp(-yq[:, j], -y, nn[:, k]) for k in range(3)], 1)
        ruga = min(1.0, larg / 0.022) * (np.sin(np.outer(-Y0 - yq[:, j], kk) + cc * uu[j] + ff) * aa).sum(1)
        P[:, j] = cj + 0.5 * larg * uu[j] * wj + (cava[j] + ruga)[:, None] * nj
    k, j = np.meshgrid(np.arange(len(y) - 1), np.arange(nu - 1), indexing='ij')
    a = (k * nu + j).ravel()
    faces = np.stack([a, a + nu, a + nu + 1, a + 1], 1)
    if fim is not None:
        yl = yq.ravel()[faces]
        faces = faces[(yl.max(1) - yl.min(1)) > 1e-7]
    uv = np.stack([np.repeat(((uu + 1) / 2)[None, :], len(y), 0).ravel(), (-yq).ravel()], 1)
    return malha(nome, P.reshape(-1, 3), faces, uv, material)


def cetim(nome, cor):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    p = N['Principled BSDF']
    uv = N.new('ShaderNodeUVMap'); uv.uv_map = 'uv'
    # o brilho do cetim se estica de beirada a beirada da fita
    tan = N.new('ShaderNodeTangent'); tan.direction_type = 'UV_MAP'; tan.uv_map = 'uv'
    geo = N.new('ShaderNodeNewGeometry')
    L.new(tan.outputs[0], p.inputs['Tangent'])
    # riscos finos ao comprido
    esc = N.new('ShaderNodeMapping'); esc.inputs['Scale'].default_value = (90, 9, 1)
    L.new(uv.outputs[0], esc.inputs[0])
    risco = N.new('ShaderNodeTexNoise'); risco.inputs['Scale'].default_value = 1.0; risco.inputs['Detail'].default_value = 3
    L.new(esc.outputs[0], risco.inputs['Vector'])
    # o avesso é mais fosco e um pouco mais escuro
    verso = geo.outputs['Backfacing']
    rug = N.new('ShaderNodeMapRange'); rug.inputs['To Min'].default_value = 0.36; rug.inputs['To Max'].default_value = 0.56
    L.new(verso, rug.inputs['Value'])
    rug2 = N.new('ShaderNodeMath'); rug2.operation = 'MULTIPLY_ADD'
    rug2.inputs[1].default_value = 0.10; rug2.inputs[2].default_value = -0.05
    L.new(risco.outputs[0], rug2.inputs[0])
    rug3 = N.new('ShaderNodeMath'); rug3.operation = 'ADD'
    L.new(rug.outputs[0], rug3.inputs[0]); L.new(rug2.outputs[0], rug3.inputs[1])
    L.new(rug3.outputs[0], p.inputs['Roughness'])
    # ourela: a beirada tecida, um fio mais escuro
    sep = N.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0], sep.inputs[0])
    b1 = N.new('ShaderNodeMath'); b1.operation = 'SUBTRACT'; b1.inputs[1].default_value = 0.5; L.new(sep.outputs[0], b1.inputs[0])
    b2 = N.new('ShaderNodeMath'); b2.operation = 'ABSOLUTE'; L.new(b1.outputs[0], b2.inputs[0])
    b3 = N.new('ShaderNodeMapRange'); b3.inputs['From Min'].default_value = 0.455; b3.inputs['From Max'].default_value = 0.485
    b3.inputs['To Min'].default_value = 1.0; b3.inputs['To Max'].default_value = 0.72
    L.new(b2.outputs[0], b3.inputs['Value'])
    v1 = N.new('ShaderNodeMapRange'); v1.inputs['To Min'].default_value = 1.0; v1.inputs['To Max'].default_value = 0.82
    L.new(verso, v1.inputs['Value'])
    v2 = N.new('ShaderNodeMath'); v2.operation = 'MULTIPLY'; L.new(b3.outputs[0], v2.inputs[0]); L.new(v1.outputs[0], v2.inputs[1])
    tinta = N.new('ShaderNodeVectorMath'); tinta.operation = 'SCALE'; tinta.inputs[0].default_value = cor
    L.new(v2.outputs[0], tinta.inputs['Scale'])
    L.new(tinta.outputs[0], p.inputs['Base Color'])
    rel = N.new('ShaderNodeBump'); rel.inputs['Strength'].default_value = 0.06; rel.inputs['Distance'].default_value = 0.0004
    L.new(risco.outputs[0], rel.inputs['Height'])
    L.new(rel.outputs[0], p.inputs['Normal'])
    p.inputs['Anisotropic'].default_value = 0.75
    p.inputs['Sheen Weight'].default_value = 0.10
    p.inputs['Sheen Roughness'].default_value = 0.45
    p.inputs['Specular IOR Level'].default_value = 0.65
    p.inputs['Metallic'].default_value = 0.68
    return m


def mundo():
    w = bpy.data.worlds.new('mundo')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    N, L = nt.nodes, nt.links
    N.clear()
    saida = N.new('ShaderNodeOutputWorld')
    fundo = N.new('ShaderNodeBackground')
    tc = N.new('ShaderNodeTexCoord')
    soma = None
    for direcao, miolo, borda, forca in LUZES:
        dvec = np.array(direcao, dtype=float)
        dvec /= np.linalg.norm(dvec)
        dot = N.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
        dot.inputs[1].default_value = tuple(dvec)
        L.new(tc.outputs['Generated'], dot.inputs[0])
        mr = N.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'
        mr.inputs['From Min'].default_value = math.cos(math.radians(borda))
        mr.inputs['From Max'].default_value = math.cos(math.radians(miolo))
        mr.inputs['To Min'].default_value = 0
        mr.inputs['To Max'].default_value = forca
        L.new(dot.outputs['Value'], mr.inputs['Value'])
        if soma is None:
            soma = mr.outputs[0]
        else:
            ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'
            L.new(soma, ad.inputs[0]); L.new(mr.outputs[0], ad.inputs[1])
            soma = ad.outputs[0]
    ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; ad.inputs[1].default_value = AMBIENTE
    L.new(soma, ad.inputs[0])
    L.new(ad.outputs[0], fundo.inputs['Strength'])
    fundo.inputs['Color'].default_value = (1.0, 0.97, 0.93, 1)
    L.new(fundo.outputs[0], saida.inputs[0])


def montar():
    PAR.update(json.loads(sys.argv[sys.argv.index('--') + 1]))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    cena = Cena(PAR['lado'])
    y0, y1, larg = PAR['y0'], PAR['y1'], PAR['largura']

    mundo()
    mats = {nome: cetim(nome, cor) for nome, cor in CORES.items()}

    y = np.arange(min(cena.yf + 0.012, y0 + 0.25), y1 - 0.25, -DY)
    X, TH, _, _ = cena.avaliar(y)
    Z = cena.altura(y)
    # corte: linha a partir de onde as fitas acabam, uma em cada altura, com a ponta cortada
    rng = np.random.default_rng(1000 + PAR['peca'])
    fins = [None] * cena.n
    pontas = ['v'] * cena.n
    if PAR['corte'] is not None:
        fins = list(PAR['corte'] - 0.03 - (PAR['ponta'] - 0.03) * (rng.permutation(cena.n) + rng.uniform(-0.25, 0.25, cena.n)).clip(0, cena.n - 1) / (cena.n - 1))
        pontas = list(rng.choice(['v', 'v', 'd', 'e'], cena.n))
    for i, (cor, w) in enumerate(cena.fitas):
        sel = y > fins[i] - 2 * DY if fins[i] is not None else np.ones(len(y), dtype=bool)
        if sel.sum() > 3:
            fita(f'fita{i}', cena, i, y[sel], X[i][sel], Z[i][sel], TH[i][sel], w, mats[cor], fins[i], pontas[i], nu=13 if w > 0.014 else 9)

    # o pano de trás só recebe a sombra
    me = bpy.data.meshes.new('pano')
    me.from_pydata([(-3, 3, 0), (-3, y1 - 3, 0), (3, y1 - 3, 0), (3, 3, 0)], [], [(0, 1, 2, 3)])
    pano = bpy.data.objects.new('pano', me)
    sc.collection.objects.link(pano)
    pano.is_shadow_catcher = True

    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.ortho_scale = max(larg, y0 - y1)
    cam.clip_end = 20
    oc = bpy.data.objects.new('cam', cam)
    oc.location = (cena.sx * larg / 2, (y0 + y1) / 2, 5)
    sc.collection.objects.link(oc)
    sc.camera = oc

    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = PAR['amostras']
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.015
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 6
    sc.cycles.sample_clamp_indirect = 8
    sc.render.film_transparent = True
    sc.render.resolution_x = int(round(larg * PAR['px_m']))
    sc.render.resolution_y = int(round((y0 - y1) * PAR['px_m']))
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.image_settings.color_depth = '16'
    sc.render.image_settings.compression = 15
    sc.view_settings.view_transform = 'Standard'
    sc.render.filepath = PAR['saida']
    bpy.ops.render.render(write_still=True)


montar()
