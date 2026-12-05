import { useContext, useRef } from "react";
import { TextContext } from "../App";
import { Button } from "./ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "./ui/field";
import { Slider } from "./ui/slider";
import { Textarea } from "./ui/textarea";

export default function TextExtraction({ setState, speed, setSpeed }) {
  const textRef = useRef(null);
  const { setText } = useContext(TextContext);

  const handleGetText = e => {
    e.preventDefault();
    if (!textRef.current) return; // Guard against null ref

    setText(textRef.current.value);
    setState("play");
  };

  return (
    <div>
      <FieldSet>
        <FieldLegend>Text to read</FieldLegend>
        <FieldDescription>Paste the text to read, or extract from pdf(beta)</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel>Paste the string</FieldLabel>
            <Textarea ref={textRef}></Textarea>
          </Field>
          {/* TODO: To add string extraction from pdf */}
          {/* <Field>
            <FieldLabel>Upload the PDF</FieldLabel>
            <Input type={"file"}></Input>
          </Field> */}
        </FieldGroup>
        <div className="flex justify-between">
          <FieldLabel>Delay</FieldLabel>
          {speed} ms
        </div>
        <Slider max={1000} step={50} value={speed} onValueChange={value => setSpeed(value)}></Slider>
        <Button size="lg" onClick={handleGetText}>
          Read
        </Button>
      </FieldSet>
    </div>
  );
}
