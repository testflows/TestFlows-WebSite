<!-- agents: TestFlows Framework docs index. Index: https://testflows.com/llms.txt -->

# TestFlows Framework

> TestFlows Framework is an open-source Python library for writing test programs. You write tests and define the test flow explicitly as Python code, with everything treated as a test, for functional, integration, acceptance and unit testing. It produces test reports and ties tests to requirements for coverage.

Install it with `pip3 install testflows`. It needs Python 3.8 or later on Linux, such as Ubuntu, and is known to run on other systems such as macOS. Each page below is one part of the Framework docs, in Markdown. The text uses [bracketed] names as links, and their targets are listed in references.md.

In the Markdown files, `{% attention %}` starts a note, `{% katex %}` and `{% endkatex %}` wrap math, and `{% html %}` and `{% endhtml %}` wrap HTML.

The whole manual is also one Markdown file, https://testflows.com/docs/framework/manual.md, with the parts below in order, and a PDF for print, https://github.com/testflows/TestFlows-WebSite/releases/download/docs/testflows-framework-manual.pdf.

## Start here

- [Introduction](https://testflows.com/docs/framework/introduction.md): What Framework is and what sets it apart, how to use the docs, the supported environment, installation and a Hello World test.
- [Defining tests](https://testflows.com/docs/framework/defining-tests.md): Define a test inline or as a decorated function, call decorated tests from other tests, and run a test program.
- [Writing tests](https://testflows.com/docs/framework/writing-tests.md): Write tests as plain Python, and break them into test steps that structure the code, document the test, show where it failed and generate test specifications.

## The rest of the docs, in page order

- [Test order control](https://testflows.com/docs/framework/test-order-control.md): Run tests conditionally or in the order the program decides, order tests automatically, set a test's result explicitly, and fail with a specific type.
- [Requirements](https://testflows.com/docs/framework/requirements.md): Requirement documents, generating requirement objects, and linking requirements and specifications.
- [Test structure](https://testflows.com/docs/framework/test-structure.md): The attributes of decorated tests and how to override or modify them, the top level test's name, tags, attributes and id, and the test program tree.
- [Logs and reports](https://testflows.com/docs/framework/logs-and-reports.md): The log file and how to transform it, the results, coverage, metrics, comparison and specification reports, and the test results.
- [Test parameters and naming](https://testflows.com/docs/framework/test-parameters-and-naming.md): Pass parameters and arguments to tests with `args` and `Args`, name tests with `name` and `Name`, and handle restricted characters with `clean()` or strict mode.
- [Test properties](https://testflows.com/docs/framework/test-properties.md): Give a test flags, tags, attributes, requirements, specifications and examples, as arguments of an inline test or with the decorator of each.
- [Expected failures](https://testflows.com/docs/framework/expected-failures.md): Cross out results a test is expected to give with xfails, xflags and xargs, and force any result, a Fail included, with ffails.
- [Timeouts and conditions](https://testflows.com/docs/framework/timeouts-and-conditions.md): Set a test's timeouts, run a test only when a condition holds with `when`, and use specialized keywords such as Given, When and Then.
- [Manual tests](https://testflows.com/docs/framework/manual-tests.md): Write semi-automated tests with manual steps, fully manual tests, and manual tests with automated steps, reading what the tester saw with `input()`.
- [Test definition classes](https://testflows.com/docs/framework/test-definition-classes.md): Module, Suite, Feature, Test, Scenario, Check, Example, Outline, Combination, Sketch and Iteration, and the step classes Step, Given, Background, When, And, By, Then, But and Finally.
- [Concepts and types](https://testflows.com/docs/framework/concepts-and-types.md): The concepts Framework is built on, everything is a test, the definitions of test, test order, tree, step, case, suite and module, and the test types.
- [Command line and filtering](https://testflows.com/docs/framework/command-line-and-filtering.md): Read command line arguments, filter tests by name with --only and --skip or in code, filter them by tags, and pause a test before or after it runs.
- [Contexts, setups and teardowns](https://testflows.com/docs/framework/contexts-and-setups.md): Share state between tests through the context, write setups and teardowns that handle resources with `yield` and cleanup functions, and return values from tests.
- [Loading tests](https://testflows.com/docs/framework/loading-tests.md): Load tests from other files with `load()`, `loads()` and `ordered()`, and load whole modules with `current_module()` and `load_module()`.
- [Combinatorial tests](https://testflows.com/docs/framework/combinatorial-tests.md): Generate combinations with nested loops, Cartesian products, sketches, combination outlines and covering arrays for pairwise and n-wise testing.
- [Async and parallel tests](https://testflows.com/docs/framework/async-and-parallel-tests.md): Write async tests inline or decorated, run tests in parallel and wait for them with `join()`, and run them on thread pool or async pool executors.
- [Crossing out and forcing results](https://testflows.com/docs/framework/crossing-out-and-forcing-results.md): Cross out any result but Skip so a known failure stops showing, set or clear test flags, and force a result with decorators such as Skipped and Failed.
- [Repeating and retrying](https://testflows.com/docs/framework/repeating-and-retrying.md): Repeat a test until it passes, fails or completes, retry a test that fails, and repeat or retry any code or function call.
- [Timing out](https://testflows.com/docs/framework/timing-out.md): Time out a test that runs too long, and time a block of code or time it out with `timer()` and `Timer()`.
- [YML config files](https://testflows.com/docs/framework/yml-config-files.md): Pass a test program its arguments, and custom arguments of its own, in YML configuration files, and apply several files at once.
- [Messages, metrics and input](https://testflows.com/docs/framework/messages-metrics-and-input.md): Add messages to a test's log with `note()`, `debug()`, `trace()`, `message()` and `exception()`, record metrics, and read input while tests run.
- [Test program options](https://testflows.com/docs/framework/test-program-options.md): Every option a test program accepts, such as --log, --output, --first-fail and the filters, and the test flags, such as TE, SKIP, XFAIL and PAUSE_BEFORE.
- [Controlling output](https://testflows.com/docs/framework/controlling-output.md): Output formats such as nice, brisk, short, classic and quiet, colors, aborting or continuing on fail, debug mode and test time.
- [Using secrets](https://testflows.com/docs/framework/using-secrets.md): Hide passwords, keys and other secret values in test logs with the `Secret` class, including secrets passed as command line arguments.
- [Testing documentation](https://testflows.com/docs/framework/testing-documentation.md): Write documentation whose examples run and are checked, with `testflows.texts`, and run it with `tfs document run`: arguments, output format and common errors.

## Optional

- [References](https://testflows.com/docs/framework/references.md): The link definitions for the [bracketed] names used throughout the docs.
