import { useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Palette } from 'lucide-react';

interface AnalysisData {
  walls: { count: number; totalLength: string; thickness: string };
  rooms: { count: number; detected: { name: string; area: string; cx?: number; cz?: number }[] };
  doors: { count: number };
  windows: { count: number };
  totalArea?: string;
  confidence?: string;
}

interface ThreeViewerProps {
  analysisData: AnalysisData | null;
}

const STYLES = {
  default: {
    wallColor: '#475569',
    floorColor: '#1e293b',
    floorRoughness: 0.9,
    ambientColor: '#ffffff',
    ambientIntensity: 0.4,
    pointLight1Color: '#06b6d4',
    pointLight2Color: '#8b5cf6',
    gridColor: '#1e3a5f',
    gridSectionColor: '#2563eb'
  },
  japandi: {
    wallColor: '#e7e5e4', // Warm stone/beige
    floorColor: '#d97706', // Oak wood
    floorRoughness: 0.6,
    ambientColor: '#fef3c7', // Warm glow
    ambientIntensity: 0.6,
    pointLight1Color: '#f97316', // Orange
    pointLight2Color: '#eab308', // Soft yellow
    gridColor: '#78716c',
    gridSectionColor: '#a8a29e'
  },
  industrial: {
    wallColor: '#7f1d1d', // Brick red
    floorColor: '#6b7280', // Slate gray concrete
    floorRoughness: 0.85,
    ambientColor: '#cbd5e1', // Cool daylight
    ambientIntensity: 0.35,
    pointLight1Color: '#ffffff', // Spotlight white
    pointLight2Color: '#4b5563',
    gridColor: '#374151',
    gridSectionColor: '#6b7280'
  },
  minimalist: {
    wallColor: '#fafafa', // Clean pure white
    floorColor: '#cbd5e1', // Light ash wood
    floorRoughness: 0.5,
    ambientColor: '#ffffff',
    ambientIntensity: 0.7,
    pointLight1Color: '#38bdf8', // Light sky blue
    pointLight2Color: '#ffffff',
    gridColor: '#94a3b8',
    gridSectionColor: '#cbd5e1'
  },
  cyberpunk: {
    wallColor: '#0f172a', // Dark metal
    floorColor: '#020617', // Reflective glossy black
    floorRoughness: 0.1,
    ambientColor: '#311042', // Neon magenta ambient
    ambientIntensity: 0.25,
    pointLight1Color: '#ec4899', // Hot Pink
    pointLight2Color: '#06b6d4', // Cyan
    gridColor: '#ec4899',
    gridSectionColor: '#06b6d4'
  }
};

function Wall({ position, size, rotation = 0, color = '#94a3b8' }: { position: [number, number, number]; size: [number, number, number]; rotation?: number; color?: string }) {
  return (
    <mesh position={position} rotation={[0, rotation, 0]} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.7} metalness={0.1} />
    </mesh>
  );
}

function Floor({ size = 12, color = '#1e293b', roughness = 0.9 }: { size?: number; color?: string; roughness?: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

function Door({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.8, 1.0, 0.08]} />
        <meshStandardMaterial color="#92400e" roughness={0.6} />
      </mesh>
      <mesh position={[0.3, 0.5, 0.06]}>
        <sphereGeometry args={[0.04]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Window({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[1.0, 0.8, 0.1]} />
        <meshStandardMaterial color="#64748b" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[0.85, 0.65, 0.05]} />
        <meshStandardMaterial color="#7dd3fc" transparent opacity={0.4} roughness={0.1} metalness={0.3} />
      </mesh>
    </group>
  );
}

function RoomLabel({ position, text }: { position: [number, number, number]; text: string }) {
  return (
    <Text
      position={position}
      rotation={[-Math.PI / 2, 0, 0]}
      fontSize={0.25}
      color="#67e8f9"
      anchorX="center"
      anchorY="middle"
    >
      {text}
    </Text>
  );
}

function BuildingModel({ analysisData, stylePreset }: { analysisData: AnalysisData | null; stylePreset: keyof typeof STYLES }) {
  const groupRef = useRef<THREE.Group>(null);
  const config = STYLES[stylePreset];

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.05) * 0.03;
    }
  });

  const wallHeight = 2.5;
  const wallThickness = 0.15;

  const segments = (analysisData?.walls as any)?.segments || [];
  const roomsList = analysisData?.rooms?.detected || [];
  const doorsList = (analysisData?.doors as any)?.items || [];
  const windowsList = (analysisData?.windows as any)?.items || [];

  const customElements: React.ReactNode[] = [];

  // 1. Render custom detected walls (handling openings)
  segments.forEach((w: any, idx: number) => {
    const dx = w.x2 - w.x1;
    const dz = w.z2 - w.z1;
    const L = Math.sqrt(dx * dx + dz * dz);
    const cx = (w.x1 + w.x2) / 2;
    const cz = (w.z1 + w.z2) / 2;
    const angle = Math.atan2(dx, dz);

    if (!w.opening || w.opening === 'none') {
      customElements.push(
        <Wall
          key={`cwall-${idx}`}
          position={[cx, wallHeight / 2, cz]}
          size={[wallThickness, wallHeight, L]}
          rotation={angle}
          color={config.wallColor}
        />
      );
    } else {
      const W = 1.0; // width of door/window opening
      if (L <= W) {
        customElements.push(
          <Wall
            key={`cwall-${idx}`}
            position={[cx, wallHeight / 2, cz]}
            size={[wallThickness, wallHeight, L]}
            rotation={angle}
            color={config.wallColor}
          />
        );
      } else {
        const u = [dx / L, dz / L];
        const s1_len = (L - W) / 2;

        const c1x = w.x1 + u[0] * (s1_len / 2);
        const c1z = w.z1 + u[1] * (s1_len / 2);
        customElements.push(
          <Wall
            key={`cwall-${idx}-s1`}
            position={[c1x, wallHeight / 2, c1z]}
            size={[wallThickness, wallHeight, s1_len]}
            rotation={angle}
            color={config.wallColor}
          />
        );

        const c2x = w.x2 - u[0] * (s1_len / 2);
        const c2z = w.z2 - u[1] * (s1_len / 2);
        customElements.push(
          <Wall
            key={`cwall-${idx}-s2`}
            position={[c2x, wallHeight / 2, c2z]}
            size={[wallThickness, wallHeight, s1_len]}
            rotation={angle}
            color={config.wallColor}
          />
        );

        if (w.opening === 'door') {
          customElements.push(
            <Wall
              key={`cwall-${idx}-door-top`}
              position={[cx, 2.25, cz]}
              size={[wallThickness, 0.5, W]}
              rotation={angle}
              color={config.wallColor}
            />
          );
        } else if (w.opening === 'window') {
          customElements.push(
            <Wall
              key={`cwall-${idx}-window-bottom`}
              position={[cx, 0.4, cz]}
              size={[wallThickness, 0.8, W]}
              rotation={angle}
              color={config.wallColor}
            />
          );
          customElements.push(
            <Wall
              key={`cwall-${idx}-window-top`}
              position={[cx, 2.05, cz]}
              size={[wallThickness, 0.9, W]}
              rotation={angle}
              color={config.wallColor}
            />
          );
        }
      }
    }
  });

  // 2. Render room labels at their actual detected centers
  roomsList.forEach((room: any, idx: number) => {
    if (room.cx !== undefined && room.cz !== undefined) {
      customElements.push(
        <RoomLabel
          key={`clabel-${idx}`}
          position={[room.cx, 0.01, room.cz]}
          text={`${room.name}\n(${room.area})`}
        />
      );
    }
  });

  // 3. Render doors at their actual detected positions
  doorsList.forEach((d: any, idx: number) => {
    customElements.push(
      <Door
        key={`cdoor-${idx}`}
        position={[d.x, 0, d.z]}
        rotation={d.rotation}
      />
    );
  });

  // 4. Render windows at their actual detected positions
  windowsList.forEach((w: any, idx: number) => {
    customElements.push(
      <Window
        key={`cwindow-${idx}`}
        position={[w.x, 0, w.z]}
        rotation={w.rotation}
      />
    );
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <Floor size={20} color={config.floorColor} roughness={config.floorRoughness} />
      {customElements}
      <Grid
        args={[20, 20]}
        position={[0, -0.02, 0]}
        cellSize={1}
        cellThickness={0.5}
        cellColor={config.gridColor}
        sectionSize={5}
        sectionThickness={1}
        sectionColor={config.gridSectionColor}
        fadeDistance={25}
        infiniteGrid={false}
      />
    </group>
  );
}

function CustomControls({ selectedPreset }: { selectedPreset: keyof typeof STYLES }) {
  const gl = useThree((state) => state.gl);
  return (
    <OrbitControls
      domElement={gl.domElement}
      makeDefault
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={5}
      maxDistance={25}
      maxPolarAngle={Math.PI / 2.1}
      autoRotate={selectedPreset === 'cyberpunk'}
      autoRotateSpeed={0.3}
    />
  );
}

export default function ThreeViewer(props: ThreeViewerProps) {
  const [selectedPreset, setSelectedPreset] = useState<keyof typeof STYLES>('default');
  const config = STYLES[selectedPreset];

  return (
    <div className="w-full h-full min-h-[450px] rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 relative">
      <Canvas
        shadows
        camera={{ position: [10, 8, 10], fov: 50 }}
        gl={{ antialias: true }}
        style={{ pointerEvents: 'auto' }}
      >
        <color attach="background" args={[selectedPreset === 'cyberpunk' ? '#07000d' : '#0f172a']} />
        <fog attach="fog" args={[selectedPreset === 'cyberpunk' ? '#07000d' : '#0f172a', 15, 30]} />

        <ambientLight intensity={config.ambientIntensity} color={config.ambientColor} />
        <directionalLight
          position={[8, 12, 5]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <pointLight position={[-5, 5, -5]} intensity={0.6} color={config.pointLight1Color} />
        <pointLight position={[5, 3, 5]} intensity={0.4} color={config.pointLight2Color} />

        <BuildingModel analysisData={props.analysisData} stylePreset={selectedPreset} />

        <CustomControls selectedPreset={selectedPreset} />
      </Canvas>

      {/* Theme Selection */}
      <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
        <div className="bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 flex items-center gap-2">
          <Palette className="w-4 h-4 text-cyan-400" />
          <select
            value={selectedPreset}
            onChange={(e) => setSelectedPreset(e.target.value as any)}
            className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="default">Default Theme</option>
            <option value="japandi">Japandi Cozy</option>
            <option value="industrial">Industrial Loft</option>
            <option value="minimalist">Modern Minimalist</option>
            <option value="cyberpunk">Cyberpunk / Neon</option>
          </select>
        </div>
      </div>

      {/* Standard controls overlay */}
      <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-sm rounded-lg px-4 py-2 border border-slate-700">
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span>🖱️ Rotate</span>
          <span>⚙️ Scroll to Zoom</span>
          <span>🔄 Right-click Pan</span>
        </div>
      </div>
    </div>
  );
}
