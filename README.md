# Portfolio — Douglas Júlio

> Portfolio pessoal com efeitos visuais inspirados em **Three.js PBR Pipeline**

## 🎨 Efeitos Visuais (Traduzidos do Three.js)

| Conceito Three.js | Implementação Web |
|---|---|
| `MeshPhysicalMaterial` (clearcoat) | Glassmorphism com camadas de reflexo |
| `MeshStandardMaterial` (roughness/metalness) | Superfícies PBR com depth layers |
| `CanvasTexture` procedural | Noise + gradientes gerados via Canvas API |
| `InstancedMesh` com seed random | Particle system com transforms individuais |
| `normalMap` + `normalScale` | Parallax 3D que reage ao cursor |
| `envMap` + `envMapIntensity` | Cursor glow que simula reflexo ambiental |
| `shadowMap` multi-layer | Sombras em múltiplas camadas com blur variável |
| `anisotropy` | Gradientes direcionais nos surfaces |
| `alphaTest` | Transições com clip-path animado |
| `randomGenerator(seed)` | Geração procedural consistente |

## 🛠️ Stack

- **HTML5** semântico
- **CSS3** puro (variáveis, @property, backdrop-filter, conic-gradient)
- **JavaScript** vanilla (Canvas API, IntersectionObserver, requestAnimationFrame)
- **Font Awesome** para ícones
- **Google Fonts** (Inter + JetBrains Mono)

## 📁 Estrutura

```
├── index.html      # Estrutura semântica
├── styles.css      # Design system PBR-inspired
├── script.js       # Efeitos procedurais e interações
└── README.md       # Documentação
```

## 🚀 Como usar

```bash
# Clone o repositório
git clone https://github.com/DOUGLASWEB-DG/Douglas-Gusm-o.git

# Entre na pasta
cd Douglas-Gusm-o

# Instale dependências (se usar Vite)
npm install

# Rode em dev
npm run dev

# Build para produção
npm run build
```

## 📸 Screenshot

Portfolio com:
- Hero section com foto em transição circular e partículas procedurais
- Cards com efeito PBR (parallax 3D, clearcoat, normal map simulation)
- Skills com stagger animation (InstancedMesh-like)
- Mockup do projeto navalha.app
- Cursor glow environment map
- Background procedural com Canvas API

## 👤 Autor

**Douglas Júlio** — Desenvolvedor Full Stack · Redes & Segurança Eletrônica · IoT

- [LinkedIn](https://www.linkedin.com/in/douglas-j%C3%BAlio-da-paz-gusm%C3%A3o-705b0429b)
- [Instagram](https://www.instagram.com/douglasjulio_02)
- [GitHub](https://github.com/douglasjulio)
