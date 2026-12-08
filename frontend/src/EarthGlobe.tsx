
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Billboard, OrbitControls, Stars } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";

type Satellite = {
    id: number;
    inclination: number;
    phase: number;
    speed: number;
    tracked: boolean;
};

const satellites: Satellite[] = [
    { id: 3, inclination: 25, phase: 0, speed: 0.12, tracked: true },
    { id: 8, inclination: 55, phase: 1.2, speed: 0.1, tracked: true },
    { id: 11, inclination: 80, phase: 2.4, speed: 0.11, tracked: true },
    { id: 17, inclination: 35, phase: 3.6, speed: 0.09, tracked: false },
    { id: 22, inclination: 65, phase: 4.8, speed: 0.13, tracked: true },
    { id: 27, inclination: 45, phase: 5.5, speed: 0.105, tracked: true },
];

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
    satellite: Satellite;
    onSelect: (satellite: Satellite) => void;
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
    const controls = useRef<any>(null);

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


export default function EarthGlobe() {
    const [selected, setSelected] = useState<Satellite | null>(null);
    const [highlightedIndex, setHighlightedIndex] = useState(0);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.repeat && ["n", "N", "Enter", "Escape"].includes(event.key)) {
                return;
            }

            if (event.key.toLowerCase() === "n") {
            event.preventDefault();

            setHighlightedIndex((current) => {
                const next = (current + 1) % satellites.length;

                setSelected((previous) =>
                previous ? satellites[next] : null
                );

                return next;
            });
            }

            if (event.key === "Enter") {
                event.preventDefault();
                setSelected(satellites[highlightedIndex]);
            }

            if (event.key === "Escape") {
                event.preventDefault();
                setSelected(null);
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [highlightedIndex]);

    const selectSatellite = (satellite: Satellite) => {
        setHighlightedIndex(
            satellites.findIndex((sat) => sat.id === satellite.id)
        );
        setSelected(satellite);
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

                    {satellites.map((sat) => (
                        <group key={sat.id}>
                            <OrbitPath inclination={sat.inclination} />
                            <OrbitingSatellite
                                satellite={sat}
                                onSelect={selectSatellite}
                                highlighted={sat.id === satellites[highlightedIndex].id}
                            />
                        </group>
                    ))}

                    <KeyboardGlobeControls />
                </Canvas>

                {selected && (
                    <div className="globe-satellite-popup">
                        <strong>
                            SATELLITE G{selected.id.toString().padStart(2, "0")}
                        </strong>
                        <span>
                            {selected.tracked ? "● TRACKED" : "○ NOT TRACKED"}
                        </span>
                        <button onClick={() => setSelected(null)}>×</button>
                    </div>
                )}
            </div>

            <p className="globe-hint">
            DRAG / ARROWS: ROTATE · N: NEXT SAT · ENTER: SELECT · ESC: BACK
            </p>
        </div>
    );
}
