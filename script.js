// script.js

const cargos = [];

let draggedCargo = null;

let dragOffsetX = 0;

let dragOffsetY = 0;

let currentScale = 0.05;

const truckTypes = {

  "1ton": {
    name: "1톤",
    length: 2850,
    width: 1600,
    floorHeight: 800,
    maxCargoHeight: 1800,
    maxWeight: 1000
  },

  "1.4ton": {
    name: "1.4톤",
    length: 3100,
    width: 1700,
    floorHeight: 850,
    maxCargoHeight: 2000,
    maxWeight: 1400
  },

  "2.5ton": {
    name: "2.5톤",
    length: 4300,
    width: 1800,
    floorHeight: 900,
    maxCargoHeight: 2000,
    maxWeight: 2500
  },

  "3.5ton": {
    name: "3.5톤",
    length: 4800,
    width: 2050,
    floorHeight: 1000,
    maxCargoHeight: 2000,
    maxWeight: 3500
  },

  "5ton": {
    name: "5톤",
    length: 6200,
    width: 2300,
    floorHeight: 1000,
    maxCargoHeight: 2000,
    maxWeight: 5000
  },

  "5tonaxle": {
    name: "5톤축/플러스",
    length: 7500,
    width: 2300,
    floorHeight: 1100,
    maxCargoHeight: 2300,
    maxWeight: 8000
  },

  "11to15ton": {
    name: "11~15톤",
    length: 9100,
    width: 2350,
    floorHeight: 1400,
    maxCargoHeight: 2500,
    maxWeight: 15000
  },

  "18ton": {
    name: "18톤",
    length: 10100,
    width: 2350,
    floorHeight: 1400,
    maxCargoHeight: 2500,
    maxWeight: 18000
  },

  "25ton": {
    name: "25톤",
    length: 10100,
    width: 2350,
    floorHeight: 1400,
    maxCargoHeight: 2700,
    maxWeight: 25000
  }

};

function changeTruck() {

  const type =
    document.getElementById(
      "truckType"
    ).value;

  const truck =
    truckTypes[type];

  document.getElementById(
    "truckInfo"
  ).innerHTML = `

    차량:
    ${truck.name}

    <br><br>

    적재함 길이:
    ${truck.length} mm

    <br>

    적재함 넓이:
    ${truck.width} mm

    <br>

    적재함 높이:
    ${truck.floorHeight} mm

    <br>

    탑높이:
    ${truck.maxCargoHeight} mm

    <br>

    최대 적재:
    ${truck.maxWeight} kg

  `;
}

function addCargo() {

  const name =
    document.getElementById(
      "cargoName"
    ).value;

  const length =
    parseFloat(
      document.getElementById(
        "cargoLength"
      ).value
    );

  const width =
    parseFloat(
      document.getElementById(
        "cargoWidth"
      ).value
    );

  const height =
    parseFloat(
      document.getElementById(
        "cargoHeight"
      ).value
    );

  const weight =
    parseFloat(
      document.getElementById(
        "cargoWeight"
      ).value
    );

  const canRotate =
    document.getElementById(
      "canRotate"
    ).checked;

  cargos.push({

    id: Date.now(),

    name,

    length,

    width,

    height,

    weight,

    canRotate,

    x: 0,

    y: 0

  });

  renderCargoList();

}

function renderCargoList() {

  const list =
    document.getElementById(
      "cargoList"
    );

  list.innerHTML = "";

  cargos.forEach((cargo, index) => {

    list.innerHTML += `

      <div class="cargo-item">

        ${index + 1}.
        ${cargo.name}

        <br>

        ${cargo.length}
        ×
        ${cargo.width}
        ×
        ${cargo.height}

        mm

        <br>

        중량:
        ${cargo.weight} kg

        <br><br>

        <button onclick="rotateCargo(${cargo.id})">
          회전
        </button>

        <button onclick="deleteCargo(${cargo.id})">
          삭제
        </button>

      </div>

    `;
  });

}

function rotateCargo(id) {

  const cargo =
    cargos.find(
      c => c.id === id
    );

  const temp =
    cargo.length;

  cargo.length =
    cargo.width;

  cargo.width =
    temp;

  redrawCanvas();

  renderCargoList();

}

function deleteCargo(id) {

  const index =
    cargos.findIndex(
      c => c.id === id
    );

  cargos.splice(index, 1);

  redrawCanvas();

  renderCargoList();

}

function calculateTotalWeight() {

  let total = 0;

  cargos.forEach(cargo => {

    total += cargo.weight;

  });

  return total;

}

function canPlaceCargoes(truck) {

  let freeSpaces = [

    {
      x: 0,
      y: 0,
      width: truck.width,
      length: truck.length
    }

  ];

  for (const cargo of cargos) {

    let rotations = [

      {
        width: cargo.width,
        length: cargo.length
      }

    ];

    if (cargo.canRotate) {

      rotations.push({

        width: cargo.length,
        length: cargo.width

      });

    }

    let placed = false;

    for (const box of rotations) {

      for (
        let i = 0;
        i < freeSpaces.length;
        i++
      ) {

        const space =
          freeSpaces[i];

        if (

          box.width <=
          space.width &&

          box.length <=
          space.length

        ) {

          freeSpaces.splice(i, 1);

          freeSpaces.push({

            x:
              space.x +
              box.width,

            y:
              space.y,

            width:
              space.width -
              box.width,

            length:
              box.length

          });

          freeSpaces.push({

            x:
              space.x,

            y:
              space.y +
              box.length,

            width:
              space.width,

            length:
              space.length -
              box.length

          });

          placed = true;

          break;

        }

      }

      if (placed) {
        break;
      }

    }

    if (!placed) {

      return false;

    }

  }

  return true;

}

function runAI() {

  if (cargos.length === 0) {

    alert("화물을 추가하세요");

    return;

  }

  cargos.sort((a, b) => {

    return (

      (b.width * b.length) -

      (a.width * a.length)

    );

  });

  let recommended = null;

  for (const key in truckTypes) {

    const truck =
      truckTypes[key];

    const totalWeight =
      calculateTotalWeight();

    if (
      totalWeight >
      truck.maxWeight
    ) {

      continue;

    }

    const success =
      canPlaceCargoes(truck);

    if (success) {

      recommended = key;

      break;

    }

  }

  if (!recommended) {

    alert(
      "적재 가능한 차량 없음"
    );

    return;

  }

  document.getElementById(
    "truckType"
  ).value = recommended;

  changeTruck();

  generateLayout();

}

function generateLayout() {

  const type =
    document.getElementById(
      "truckType"
    ).value;

  const truck =
    truckTypes[type];

  const canvas =
    document.getElementById(
      "truckCanvas"
    );

  const ctx =
    canvas.getContext("2d");

  currentScale = 0.05;

  const scale =
    currentScale;

  canvas.width =
    truck.width * scale;

  canvas.height =
    truck.length * scale;

  let freeSpaces = [

    {
      x: 0,
      y: 0,
      width: truck.width,
      length: truck.length
    }

  ];

  cargos.forEach(cargo => {

    let rotations = [

      {
        width: cargo.width,
        length: cargo.length
      }

    ];

    if (cargo.canRotate) {

      rotations.push({

        width: cargo.length,
        length: cargo.width

      });

    }

    let placed = false;

    for (const box of rotations) {

      for (
        let i = 0;
        i < freeSpaces.length;
        i++
      ) {

        const space =
          freeSpaces[i];

        if (

          box.width <=
          space.width &&

          box.length <=
          space.length

        ) {

          cargo.x =
            space.x;

          cargo.y =
            space.y;

          cargo.width =
            box.width;

          cargo.length =
            box.length;

          freeSpaces.splice(i, 1);

          freeSpaces.push({

            x:
              space.x +
              box.width,

            y:
              space.y,

            width:
              space.width -
              box.width,

            length:
              box.length

          });

          freeSpaces.push({

            x:
              space.x,

            y:
              space.y +
              box.length,

            width:
              space.width,

            length:
              space.length -
              box.length

          });

          placed = true;

          break;

        }

      }

      if (placed) {
        break;
      }

    }

  });

  redrawCanvas();

  const totalWeight =
    calculateTotalWeight();

  document.getElementById(
    "resultInfo"
  ).innerHTML = `

    추천 차량:
    ${truck.name}

    <br><br>

    총 중량:
    ${totalWeight} kg

  `;

}

function redrawCanvas() {

  const canvas =
    document.getElementById(
      "truckCanvas"
    );

  const ctx =
    canvas.getContext("2d");

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  ctx.strokeRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  cargos.forEach(cargo => {

    ctx.fillStyle =
      "#60a5fa";

    ctx.fillRect(

      cargo.x * currentScale,

      cargo.y * currentScale,

      cargo.width * currentScale,

      cargo.length * currentScale

    );

    ctx.strokeRect(

      cargo.x * currentScale,

      cargo.y * currentScale,

      cargo.width * currentScale,

      cargo.length * currentScale

    );

    ctx.fillStyle =
      "black";

    ctx.font =
      "12px sans-serif";

    ctx.fillText(

      cargo.name,

      cargo.x * currentScale + 5,

      cargo.y * currentScale + 15

    );

  });

}

function isColliding(
  movingCargo,
  newX,
  newY
) {

  for (const cargo of cargos) {

    if (
      cargo.id ===
      movingCargo.id
    ) {
      continue;
    }

    const overlap =

      newX <
      cargo.x + cargo.width &&

      newX +
      movingCargo.width >
      cargo.x &&

      newY <
      cargo.y + cargo.length &&

      newY +
      movingCargo.length >
      cargo.y;

    if (overlap) {

      return true;

    }

  }

  return false;

}

function startDrag(event) {

  const canvas =
    document.getElementById(
      "truckCanvas"
    );

  const rect =
    canvas.getBoundingClientRect();

  const mouseX =

    (event.clientX - rect.left)
    / currentScale;

  const mouseY =

    (event.clientY - rect.top)
    / currentScale;

  for (const cargo of cargos) {

    if (

      mouseX >= cargo.x &&
      mouseX <= cargo.x + cargo.width &&

      mouseY >= cargo.y &&
      mouseY <= cargo.y + cargo.length

    ) {

      draggedCargo = cargo;

      dragOffsetX =
        mouseX - cargo.x;

      dragOffsetY =
        mouseY - cargo.y;

      break;

    }

  }

}

function dragging(event) {

  if (!draggedCargo) {
    return;
  }

  const type =
    document.getElementById(
      "truckType"
    ).value;

  const truck =
    truckTypes[type];

  const canvas =
    document.getElementById(
      "truckCanvas"
    );

  const rect =
    canvas.getBoundingClientRect();

  let mouseX =

    (event.clientX - rect.left)
    / currentScale;

  let mouseY =

    (event.clientY - rect.top)
    / currentScale;

  let newX =
    mouseX - dragOffsetX;

  let newY =
    mouseY - dragOffsetY;

  newX = Math.max(
    0,
    Math.min(
      newX,
      truck.width -
      draggedCargo.width
    )
  );

  newY = Math.max(
    0,
    Math.min(
      newY,
      truck.length -
      draggedCargo.length
    )
  );

  if (

    !isColliding(
      draggedCargo,
      newX,
      newY
    )

  ) {

    draggedCargo.x = newX;

    draggedCargo.y = newY;

    redrawCanvas();

  }

}

function stopDrag() {

  draggedCargo = null;

}

function saveData() {

  const truckType =
    document.getElementById(
      "truckType"
    ).value;

  localStorage.setItem(

    "truckLoaderSave",

    JSON.stringify({

      truckType,

      cargos

    })

  );

  alert("저장 완료");

}

function loadData() {

  const data =
    localStorage.getItem(
      "truckLoaderSave"
    );

  if (!data) {

    alert(
      "저장 데이터 없음"
    );

    return;
  }

  const parsed =
    JSON.parse(data);

  document.getElementById(
    "truckType"
  ).value =
    parsed.truckType;

  cargos.length = 0;

  parsed.cargos.forEach(cargo => {

    cargos.push(cargo);

  });

  changeTruck();

  renderCargoList();

  redrawCanvas();

}

async function downloadPDF() {

  const { jsPDF } =
    window.jspdf;

  const pdf =
    new jsPDF();

  const canvas =
    document.getElementById(
      "truckCanvas"
    );

  const image =
    canvas.toDataURL(
      "image/png"
    );

  pdf.text(
    "화물 상차도",
    10,
    10
  );

  pdf.addImage(
    image,
    "PNG",
    10,
    20,
    180,
    120
  );

  pdf.save(
    "상차도.pdf"
  );

}

function open3D() {

  alert(
    "3D 기능은 PC에서 사용하는 것을 추천합니다."
  );

}

const canvas =
  document.getElementById(
    "truckCanvas"
  );

canvas.addEventListener(
  "mousedown",
  startDrag
);

canvas.addEventListener(
  "mousemove",
  dragging
);

canvas.addEventListener(
  "mouseup",
  stopDrag
);

canvas.addEventListener(
  "mouseleave",
  stopDrag
);

changeTruck();