"""Six static grain plates, cycled by ColorGrading."""
import subprocess
import numpy as np

rng = np.random.default_rng(1)
for i in range(6):
    plate = np.clip(128 + rng.normal(0, 42, (1920, 1080)), 0, 255).astype("uint8")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", "1080x1920", "-i", "-",
                    "-frames:v", "1", f"public/grain/{i}.png"], input=plate.tobytes(), check=True)
