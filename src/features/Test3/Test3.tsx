import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';

const CANVAS_HEIGHT = 400;
const MIN_CANVAS_WIDTH = 600;
const PADDING = 10;
const LABEL_HEIGHT = 16;
const MAX_BLOCK_SIZE = 48;
const DETAIL_THRESHOLD = 4;
const DRAW_DEBOUNCE_MS = 150;
const BORDER_COLOR = '#111827';
const FILL_COLOR = '#2563eb';
const LABEL_COLOR = '#6b7280';

const drawBorderBlock = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
) => {
  ctx.strokeStyle = BORDER_COLOR;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, size, size);
};

const drawFilledBlock = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
) => {
  ctx.fillStyle = FILL_COLOR;
  ctx.fillRect(x, y, size, size);
};

const drawSegment = (
  ctx: CanvasRenderingContext2D,
  x: number,
  startLevel: number,
  endLevel: number,
  blockSize: number,
  gridBottom: number,
  kind: 'wall' | 'water',
) => {
  if (endLevel <= startLevel) return;

  if (blockSize >= DETAIL_THRESHOLD) {
    for (let level = startLevel; level < endLevel; level += 1) {
      const y = gridBottom - (level + 1) * blockSize;
      if (kind === 'wall') {
        drawBorderBlock(ctx, x, y, blockSize);
      } else {
        drawFilledBlock(ctx, x, y, blockSize);
      }
    }
    return;
  }

  const yTop = gridBottom - endLevel * blockSize;
  const height = (endLevel - startLevel) * blockSize;
  if (kind === 'wall') {
    ctx.strokeStyle = BORDER_COLOR;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, yTop, blockSize, height);
  } else {
    ctx.fillStyle = FILL_COLOR;
    ctx.fillRect(x, yTop, blockSize, height);
  }
};

const parseHeights = (value: string): number[] =>
  value
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part !== '')
    .map(Number)
    .filter((num) => Number.isFinite(num) && num >= 0)
    .map((num) => Math.floor(num));

const getWaterLevels = (heights: number[]): number[] => {
  const n = heights.length;
  const waterLevels = new Array<number>(n).fill(0);

  let leftMax = 0;
  let rightMax = 0;
  const leftMaxAt = new Array<number>(n).fill(0);

  for (let i = 0; i < n; i += 1) {
    leftMax = Math.max(leftMax, heights[i]);
    leftMaxAt[i] = leftMax;
  }
  for (let i = n - 1; i >= 0; i -= 1) {
    rightMax = Math.max(rightMax, heights[i]);
    waterLevels[i] = Math.min(leftMaxAt[i], rightMax);
  }

  return waterLevels;
};

const getTotalWater = (heights: number[]): number => {
  const waterLevels = getWaterLevels(heights);
  return heights.reduce(
    (total, height, index) => total + (waterLevels[index] - height),
    0,
  );
};

const drawScene = (canvas: HTMLCanvasElement, heights: number[]) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const n = heights.length;
  const maxHeight = heights.length ? Math.max(...heights) : 0;

  const usableHeight = CANVAS_HEIGHT - PADDING * 2 - LABEL_HEIGHT;
  const blockSize = maxHeight
    ? Math.min(usableHeight / maxHeight, MAX_BLOCK_SIZE)
    : MAX_BLOCK_SIZE;

  canvas.width = Math.max(MIN_CANVAS_WIDTH, PADDING * 2 + n * blockSize);
  canvas.height = CANVAS_HEIGHT;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const waterLevels = getWaterLevels(heights);
  const gridBottom = canvas.height - PADDING - LABEL_HEIGHT;

  for (let col = 0; col < n; col += 1) {
    const x = PADDING + col * blockSize;
    drawSegment(ctx, x, 0, heights[col], blockSize, gridBottom, 'wall');
    drawSegment(
      ctx,
      x,
      heights[col],
      waterLevels[col],
      blockSize,
      gridBottom,
      'water',
    );
  }

  ctx.fillStyle = LABEL_COLOR;
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let col = 0; col < n; col += 1) {
    const x = PADDING + col * blockSize + blockSize / 2;
    ctx.fillText(String(col), x, gridBottom + LABEL_HEIGHT / 2);
  }
};

const Test3 = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [value, setValue] = useState('');

  const totalWater = getTotalWater(parseHeights(value));

  useEffect(() => {
    const timer = setTimeout(() => {
      if (canvasRef.current) {
        drawScene(canvasRef.current, parseHeights(value));
      }
    }, DRAW_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="flex flex-col gap-4 p-6">
      <Input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="e.g. 3, 0, 2, 0, 4"
        className="max-w-sm"
      />
      <p className="text-sm">
        Water blocks: <span className="font-semibold">{totalWater}</span>
      </p>
      <div className="max-w-full overflow-x-auto">
        <canvas
          ref={canvasRef}
          className="h-100 w-auto rounded-lg border border-border bg-card"
        />
      </div>
    </div>
  );
};

export default Test3;
