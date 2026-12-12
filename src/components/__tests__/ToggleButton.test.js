/* eslint-env jest */
import { fireEvent, render, screen } from "@testing-library/react-native";
import React from "react";
import { Animated } from "react-native";

import { ToggleButton } from "..";

// The knob is an Animated.View whose translateX is the component's internal
// Animated.Value — read it straight off the rendered style.
const knobX = () => {
  const knob = screen.getByRole("switch").children[0];
  return knob.props.style.transform[0].translateX;
};

const renderToggle = (props) =>
  render(<ToggleButton size={0.5} accessibilityLabel="Remember me" {...props} />);

describe("ToggleButton (controlled value sync)", () => {
  let timingSpy;

  beforeEach(() => {
    timingSpy = jest.spyOn(Animated, "timing");
  });

  afterEach(() => {
    timingSpy.mockRestore();
  });

  it("seeds the knob from the controlled value at mount without animating", () => {
    renderToggle({ value: true, onValueChange: jest.fn() });

    expect(knobX().__getValue()).toBe(16);
    expect(timingSpy).not.toHaveBeenCalled();
  });

  it("re-syncs the knob when the controlled value flips after mount", () => {
    const { rerender } = renderToggle({ value: false, onValueChange: jest.fn() });

    expect(knobX().__getValue()).toBe(0);

    rerender(
      <ToggleButton size={0.5} value accessibilityLabel="Remember me" onValueChange={jest.fn()} />,
    );

    expect(timingSpy).toHaveBeenCalledTimes(1);
    expect(timingSpy.mock.calls[0][1].toValue).toBe(16);

    rerender(
      <ToggleButton
        size={0.5}
        value={false}
        accessibilityLabel="Remember me"
        onValueChange={jest.fn()}
      />,
    );

    expect(timingSpy).toHaveBeenCalledTimes(2);
    expect(timingSpy.mock.calls[1][1].toValue).toBe(0);
  });

  it("keeps the a11y checked state in step with the controlled value", () => {
    const { rerender } = renderToggle({ value: false, onValueChange: jest.fn() });

    expect(screen.getByRole("switch").props.accessibilityState).toEqual({ checked: false });

    rerender(
      <ToggleButton size={0.5} value accessibilityLabel="Remember me" onValueChange={jest.fn()} />,
    );

    expect(screen.getByRole("switch").props.accessibilityState).toEqual({ checked: true });
  });

  it("animates the knob when pressed in uncontrolled mode", () => {
    renderToggle({});

    fireEvent.press(screen.getByRole("switch"));

    expect(screen.getByRole("switch").props.accessibilityState).toEqual({ checked: true });
    expect(timingSpy).toHaveBeenCalledTimes(1);
    expect(timingSpy.mock.calls[0][1].toValue).toBe(16);
  });

  it("reports the press but leaves the knob to the controlled parent", () => {
    const onValueChange = jest.fn();
    renderToggle({ value: false, onValueChange });

    fireEvent.press(screen.getByRole("switch"));

    expect(onValueChange).toHaveBeenCalledWith(true);
    // No external value change yet — but press state is now driven by the
    // effect after the parent (if it) updates value; with value unchanged
    // the component must not move the knob on its own.
    expect(screen.getByRole("switch").props.accessibilityState).toEqual({ checked: false });
    expect(knobX().__getValue()).toBe(0);
  });

  it("re-animates to the right offset when size changes", () => {
    const { rerender } = renderToggle({ value: true, onValueChange: jest.fn() });

    rerender(
      <ToggleButton size={1} value accessibilityLabel="Remember me" onValueChange={jest.fn()} />,
    );

    expect(timingSpy).toHaveBeenCalledTimes(1);
    expect(timingSpy.mock.calls[0][1].toValue).toBe(32);
  });
});
