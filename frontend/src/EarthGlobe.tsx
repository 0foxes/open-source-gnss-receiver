
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Billboard, OrbitControls, Stars } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { Satellite } from "./types";

type OrbitSatellite = Satellite & {
    inclination: number;
    phase: number;
    speed: number;
};

function Earth() {
    const texture = useLoader(THREE.TextureLoader, "/earth-texture.jpg");
    const ref = useRef<THREE.Mesh>(null);

    useFrame((_, delta) => {
        if (ref.current) {
            ref.current.rotation.y += delta * 0.025;
        }
    });

    return (
        <>
            <mesh ref={ref}>
                <sphereGeometry args={[2, 64, 64]} />
                <meshStandardMaterial map={texture} roughness={1} />
            </mesh>

            {/* Subtle atmospheric glow */}
            <mesh>
                <sphereGeometry args={[2.035, 64, 64]} />
                <meshBasicMaterial
                    color="#4d9dff"
                    transparent
                    opacity={0.08}
                    side={THREE.BackSide}
                    depthWrite={false}
                />
            </mesh>
        </>
    );

}


function OrbitingSatellite({
    satellite,
    onSelect,
    highlighted,
}: {
    satellite: OrbitSatellite;
    onSelect: (satellite: OrbitSatellite) => void;
    highlighted: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    const orbitRadius = 3.1;
    const inclination = THREE.MathUtils.degToRad(satellite.inclination);

    useFrame(({ clock }) => {
        if (!ref.current) return;

        const angle =
            clock.getElapsedTime() * satellite.speed + satellite.phase;

        const x = orbitRadius * Math.cos(angle);
        const y = orbitRadius * Math.sin(angle) * Math.sin(inclination);
        const z = orbitRadius * Math.sin(angle) * Math.cos(inclination);

        ref.current.position.set(x, y, z);
    });

    return (
        <group ref={ref}>
            {/* Visible satellite */}
            <mesh>
                <sphereGeometry args={[0.1, 12, 12]} />
                <meshBasicMaterial
                    color={satellite.tracked ? "#a6f0b4" : "#ff8da9"}
                />
            </mesh>

            {/* Glow */}
            <mesh>
                <sphereGeometry args={[0.16, 12, 12]} />
                <meshBasicMaterial
                    color={satellite.tracked ? "#a6f0b4" : "#ff8da9"}
                    transparent
                    opacity={0.15}
                    depthWrite={false}
                />
            </mesh>


            {/* Selection outline */}
            {highlighted && (
                <Billboard follow={true}>
                    <mesh position={[-0.22, 0.22, 0]}>
                        <boxGeometry args={[0.12, 0.025, 0.025]} />
                        <meshBasicMaterial color="#ff75b5" depthTest={false} />
                    </mesh>
                    <mesh position={[-0.27, 0.17, 0]}>
                        <boxGeometry args={[0.025, 0.12, 0.025]} />
                        <meshBasicMaterial color="#ff75b5" depthTest={false} />
                    </mesh>

                    <mesh position={[0.22, 0.22, 0]}>
                        <boxGeometry args={[0.12, 0.025, 0.025]} />
                        <meshBasicMaterial color="#ff75b5" depthTest={false} />
                    </mesh>
                    <mesh position={[0.27, 0.17, 0]}>
                        <boxGeometry args={[0.025, 0.12, 0.025]} />
                        <meshBasicMaterial color="#ff75b5" depthTest={false} />
                    </mesh>

                    <mesh position={[-0.22, -0.22, 0]}>
                        <boxGeometry args={[0.12, 0.025, 0.025]} />
                        <meshBasicMaterial color="#ff75b5" depthTest={false} />
                    </mesh>
                    <mesh position={[-0.27, -0.17, 0]}>
                        <boxGeometry args={[0.025, 0.12, 0.025]} />
                        <meshBasicMaterial color="#ff75b5" depthTest={false} />
                    </mesh>

                    <mesh position={[0.22, -0.22, 0]}>
                        <boxGeometry args={[0.12, 0.025, 0.025]} />
                        <meshBasicMaterial color="#ff75b5" depthTest={false} />
                    </mesh>
                    <mesh position={[0.27, -0.17, 0]}>
                        <boxGeometry args={[0.025, 0.12, 0.025]} />
                        <meshBasicMaterial color="#ff75b5" depthTest={false} />
                    </mesh>
                </Billboard>
            )}


            {/* Larger invisible click target */}
            <mesh
                onClick={(event) => {
                    event.stopPropagation();
                    onSelect(satellite);
                }}
            >
                <sphereGeometry args={[0.3, 12, 12]} />
                <meshBasicMaterial
                    transparent
                    opacity={0}
                    depthWrite={false}
                />
            </mesh>
        </group>
    );
}


function OrbitPath({ inclination }: { inclination: number }) {
    const points: THREE.Vector3[] = [];
    const radius = 3.1;
    const tilt = THREE.MathUtils.degToRad(inclination);

    for (let i = 0; i <= 128; i++) {
        const angle = (i / 128) * Math.PI * 2;
        points.push(
            new THREE.Vector3(
                radius * Math.cos(angle),
                radius * Math.sin(angle) * Math.sin(tilt),
                radius * Math.sin(angle) * Math.cos(tilt)
            )
        );
    }

    const curve = new THREE.CatmullRomCurve3(points, true);

    return (
        <mesh>
            <tubeGeometry args={[curve, 128, 0.008, 4, true]} />
            <meshBasicMaterial
                color="#b57bc4"
                transparent
                opacity={0.35}
            />
        </mesh>
    );
}


function KeyboardGlobeControls() {
    const controls = useRef<OrbitControlsImpl>(null);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (!controls.current) return;

            const camera = controls.current.object;
            const target = controls.current.target;

            const offset = camera.position.clone().sub(target);
            const spherical = new THREE.Spherical().setFromVector3(offset);

            const step = 0.12;

            switch (event.key) {
                case "ArrowLeft":
                    spherical.theta -= step;
                    break;
                case "ArrowRight":
                    spherical.theta += step;
                    break;
                case "ArrowUp":
                    spherical.phi -= step;
                    break;
                case "ArrowDown":
                    spherical.phi += step;
                    break;
                default:
                    return;
            }

            event.preventDefault();

            spherical.phi = THREE.MathUtils.clamp(
                spherical.phi,
                0.1,
                Math.PI - 0.1
            );

            offset.setFromSpherical(spherical);
            camera.position.copy(target).add(offset);

            controls.current.update();
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    return (
        <OrbitControls
            ref={controls}
            enablePan={false}
            minDistance={5}
            maxDistance={14}
            enableDamping={false}
        />
    );
}


export default function EarthGlobe({ satellites }: { satellites: Satellite[] }) {
    const orbitSatellites = useMemo(
        () => satellites.map((satellite, index) => ({
            ...satellite,
            inclination: 25 + ((satellite.id * 7 + index * 13) % 56),
            phase: (satellite.id * 0.37 + index * 0.9) % (Math.PI * 2),
            speed: 0.09 + (satellite.id % 5) * 0.008,
        })),
        [satellites],
    );
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const selected = orbitSatellites.find((satellite) => satellite.id === selectedId);
    const currentHighlightedIndex = orbitSatellites.length
        ? highlightedIndex % orbitSatellites.length
        : 0;

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.repeat && ["n", "N", "Enter", "Escape"].includes(event.key)) {
                return;
            }

            if (event.key.toLowerCase() === "n") {
                if (!orbitSatellites.length) return;
                event.preventDefault();
                const next = (currentHighlightedIndex + 1) % orbitSatellites.length;
                setHighlightedIndex(next);
                if (selectedId !== null) {
                    setSelectedId(orbitSatellites[next].id);
                }
            }

            if (event.key === "Enter") {
                event.preventDefault();
                setSelectedId(orbitSatellites[currentHighlightedIndex]?.id ?? null);
            }

            if (event.key === "Escape") {
                event.preventDefault();
                setSelectedId(null);
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [currentHighlightedIndex, orbitSatellites, selectedId]);

    const selectSatellite = (satellite: OrbitSatellite) => {
        setHighlightedIndex(
            orbitSatellites.findIndex((sat) => sat.id === satellite.id)
        );
        setSelectedId(satellite.id);
    };

    return (
        <div className="globe-panel">
            <div className="globe-canvas">
                <Canvas camera={{ position: [0, 2, 9], fov: 50 }}>
                    <color attach="background" args={["#080712"]} />

                    <ambientLight intensity={0.35} />
                    <directionalLight
                        position={[5, 3, 5]}
                        intensity={2.5}
                        color="#fff0dc"
                    />
                    <Stars
                        radius={100}
                        depth={50}
                        count={1500}
                        factor={3}
                        saturation={0}
                        fade
                    />

                    <Suspense fallback={null}>
                        <Earth />
                    </Suspense>

                    {orbitSatellites.map((sat) => (
                        <group key={sat.id}>
                            <OrbitPath inclination={sat.inclination} />
                            <OrbitingSatellite
                                satellite={sat}
                                onSelect={selectSatellite}
                                highlighted={orbitSatellites[currentHighlightedIndex]?.id === sat.id}
                            />
                        </group>
                    ))}

                    <KeyboardGlobeControls />
                </Canvas>

                {selected && (
                    <div className="globe-satellite-popup">
                        <strong>
                            Satellite G{selected.id.toString().padStart(2, "0")}
                        </strong>
                        <span>
                            {selected.tracked ? "Tracked" : "Not tracked"}
                        </span>
                        <button onClick={() => setSelectedId(null)}>×</button>
                    </div>
                )}
            </div>

            <p className="globe-hint">
            Orbit simulation. Drag or use arrow keys to rotate. N selects the next satellite.
            </p>
        </div>
    );
}
