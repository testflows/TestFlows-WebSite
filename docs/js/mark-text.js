// The TestFlows mark and wordmark drawn in text: each cell of a <pre data-src="...">
// is a character as dense as the image is under it, lit from the top left. A pre
// gives its rows in data-rows, and data-crop "x,y,w,h" takes a part of its image.
// The columns follow from the image's shape and the width of a character in the
// font the browser chose, so the drawing keeps its shape in any monospace font.
// With data-frame, the inside of the mark's frame is a faint dot.
(function () {
    var SAMPLE = 8;                     // canvas pixels a cell samples, each way
    var LETTERS = " .:=+fwotsTFS#";     // dense last
    var LEVELS = 4;                     // opacity steps, spans .m1 to .m4
    var CELL_ASPECT = 0.6;              // a monospace cell, when the pre cannot be measured

    // A character's width over the line's height, in the pre's own font.
    function cellAspect(pre) {
        var probe = document.createElement("span");
        probe.textContent = "MMMMMMMMMM";
        pre.appendChild(probe);
        var width = probe.getBoundingClientRect().width / 10;
        pre.removeChild(probe);
        var line = parseFloat(getComputedStyle(pre).lineHeight);
        var aspect = width / line;
        return aspect > 0 ? aspect : CELL_ASPECT;
    }

    // A drawing wider than the space it is in, as the wordmark is on a phone, is set smaller
    // until it fits, its lines with it.
    function fit(pre) {
        var room = pre.parentNode.clientWidth, width = pre.scrollWidth;
        if (!room || width <= room) return;
        var style = getComputedStyle(pre), factor = room / width;
        pre.style.fontSize = parseFloat(style.fontSize) * factor + "px";
        pre.style.lineHeight = parseFloat(style.lineHeight) * factor + "px";
    }

    function draw(pre) {
        var rows = +pre.getAttribute("data-rows");
        var crop = pre.getAttribute("data-crop");
        var img = new Image();
        img.onload = function () {
            var c = crop ? crop.split(",").map(Number) : [0, 0, img.naturalWidth, img.naturalHeight];
            var cols = Math.round(rows * (c[2] / c[3]) / cellAspect(pre));
            var w = cols * SAMPLE, h = rows * SAMPLE;
            var canvas = document.createElement("canvas");
            canvas.width = w; canvas.height = h;
            var ctx = canvas.getContext("2d");
            // A whole image is drawn whole: Firefox draws an SVG at half its width when given a
            // source rectangle, so the rectangle is for a crop alone.
            if (crop) ctx.drawImage(img, c[0], c[1], c[2], c[3], 0, 0, w, h);
            else ctx.drawImage(img, 0, 0, w, h);
            var data = ctx.getImageData(0, 0, w, h).data;
            pre.innerHTML = render(data, w, cols, rows, pre.hasAttribute("data-frame"));
            fit(pre);
        };
        img.src = pre.getAttribute("data-src");
    }

    function coverage(data, w, col, row) {
        var sum = 0;
        for (var y = 0; y < SAMPLE; y++) {
            for (var x = 0; x < SAMPLE; x++) {
                sum += data[((row * SAMPLE + y) * w + col * SAMPLE + x) * 4 + 3];
            }
        }
        return sum / (SAMPLE * SAMPLE * 255);
    }

    // Inside the mark's outer frame: its corners are cut at the top left and bottom right.
    function inside(col, row, cols, rows) {
        var x = (col + 0.5) / cols, y = (row + 0.5) / rows;
        return x + y > 0.24 && x + y < 1.76;
    }

    function render(data, w, cols, rows, frame) {
        var lines = [];
        for (var row = 0; row < rows; row++) {
            var line = "";
            for (var col = 0; col < cols; col++) {
                var c = coverage(data, w, col, row);
                var light = 1 - 0.55 * ((col / cols + row / rows) / 2);
                if (c > 0.08) {
                    var ch = LETTERS[Math.min(LETTERS.length - 1, 4 + Math.round(c * light * (LETTERS.length - 5)))];
                    var level = Math.max(2, Math.min(LEVELS, Math.round(c * light * LEVELS + 0.5)));
                    line += '<span class="m' + level + '">' + ch + "</span>";
                } else if (frame && inside(col, row, cols, rows)) {
                    line += '<span class="m1">' + (light > 0.8 ? ":" : ".") + "</span>";
                } else {
                    line += " ";
                }
            }
            lines.push(line);
        }
        return lines.join("\n");
    }

    var pres = document.querySelectorAll("pre[data-src]");
    for (var i = 0; i < pres.length; i++) draw(pres[i]);
})();

// Copy a command: the button beside it copies the <code> before it. A command
// wider than its box is marked, so its end fades.
(function () {
    function fit() {
        var codes = document.querySelectorAll(".close-cmd code");
        for (var i = 0; i < codes.length; i++) {
            codes[i].classList.toggle("overflows", codes[i].scrollWidth > codes[i].clientWidth);
        }
    }
    fit();
    window.addEventListener("resize", fit);

    var buttons = document.querySelectorAll(".close-cmd-copy");
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener("click", function () {
            var button = this;
            var text = button.parentNode.querySelector("code").textContent;
            navigator.clipboard.writeText(text).then(function () {
                button.classList.add("copied");
                setTimeout(function () { button.classList.remove("copied"); }, 1600);
            });
        });
    }
})();
