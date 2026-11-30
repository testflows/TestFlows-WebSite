/*
 * Use
 * {% hello_world_window %}
 *
 * One window, static: test.py with a Hello TestFlows scenario on top, then a terminal bar and
 * the output of running it. The output is copied from a real run, its colors from the terminal's.
 * The front page's Framework card and the Framework hero show it.
 */

'use strict';

var CODE = [
  '<span class="cw-ln">1</span><span class="cw-kw">from</span> testflows.core <span class="cw-kw">import</span> Scenario',
  '<span class="cw-ln">2</span>',
  '<span class="cw-ln">3</span><span class="cw-kw">with</span> Scenario(<span class="cw-str">"Hello TestFlows"</span>):',
  '<span class="cw-ln">4</span>    <span class="cw-kw">pass</span>'
];

var OUTPUT = [
  '<span class="cw-prompt">$</span> python3 ./test.py',
  '<span class="cw-dim">Nov 29,2026 16:25:30</span>   ⟥  <span class="cw-strong">Scenario</span> Hello TestFlows',
  '<span class="cw-dim">                 3ms</span>   ⟥⟤ <span class="cw-ok">OK</span> Hello TestFlows, /Hello TestFlows',
  '',
  '<span class="cw-strong">Passing</span>',
  '',
  '<span class="cw-ok">✔ [ OK ]</span> \'/Hello TestFlows\' <span class="cw-dim">(3ms)</span>',
  '',
  '<span class="cw-strong">1 scenario</span> (<span class="cw-ok">1 ok</span>)',
  '',
  '<span class="cw-dim">Total time 3ms</span>',
  '',
  '<span class="cw-dim">Executed on Nov 29,2026 16:25</span>',
  '<span class="cw-dim">TestFlows.com Open-Source Software Testing Framework v2.0.250110.1002922</span>'
];

hexo.extend.tag.register('hello_world_window', function () {
  return '<div class="code-window" role="img" aria-label="test.py with a Hello TestFlows scenario, and the terminal running it: 1 scenario, 1 ok">' +
    '<div class="index-start-step-file"><p>test.py</p></div>' +
    '<pre class="code-window-code">' + CODE.join('\n') + '</pre>' +
    '<div class="index-start-step-file code-window-divider"><p>terminal</p></div>' +
    '<pre class="code-window-out">' + OUTPUT.join('\n') + '</pre>' +
    '</div>';
}, { ends: false });
