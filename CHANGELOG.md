# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Examples menu in the toolbar with ready-made circuits (gates, adder, latch, flip-flop, counter)
- Projects are remembered on this device and restored on the next visit
- Save and open projects as files from the toolbar
- Clear all button that first keeps the circuit in the recent projects
- Recent projects (last 5) in the Open menu, kept in this browser
- Editable project name in the toolbar, kept in saved projects and used as the file name
- Auto, light and dark color modes, remembered between visits
- Signals panel with a timing diagram of the selected components' ports, and watching to keep a component listed

### Changed

- Redesigned the interface with Material UI in the style of IntelliJ's Islands theme
- Side panels open and collapse from icon stripes
- Replaced the color picker with a faster one that only accepts valid colors

### Removed

- Unused `material-symbols`, `flexlayout-react` and `mui-color-input` dependencies

### Fixed

- Clock continuing to tick after the simulation was stopped
- Clocks drifting out of sync with each other, for example in a background tab or after pausing
- T flip-flop never toggling back, and JK flip-flop not toggling or holding its state

## [0.3.0] - 2026-09-21

### Added

- Property editor for circuit components
- Button and switch input components
- Encoder and decoder components

## [0.2.0] - 2026-09-14

### Added

- Target handle ID in evaluation function
- SR Latch
- D, T, and JK Flip-Flops
- InputCircuitComponent type

### Changed

- Updated component tree styling
- Replace evaluation time input reading to a trigger time snapshot system
- Improved app CSS

## [0.1.0] - 2026-09-10

### Added

- Functioning toolbar
- Circuit flow simulation with live visualization
- Basic circuit components (clock, high, low, logic gates, light, multiplexer)

[Unreleased]: https://github.com/Privatech38/circuit-flow/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/Privatech38/circuit-flow/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/Privatech38/circuit-flow/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/Privatech38/circuit-flow/commits/v0.1.0