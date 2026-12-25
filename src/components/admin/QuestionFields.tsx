import {
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/FormDialog";
import type { QuizInput } from "@/lib/courses/types";
import {
  MAX_EXPLANATION_LENGTH,
  MAX_OPTION_LENGTH,
  MAX_QUESTION_LENGTH,
} from "@/lib/courses/validation";

export const LETTERS = ["A", "B", "C", "D"] as const;
const OPTION_FIELDS = ["option0", "option1", "option2", "option3"] as const;

/** The fields of a multiple choice question, for inside a FormDialog. */
export function QuestionFields({ defaults }: { defaults?: QuizInput }) {
  return (
    <>
      <TextAreaField
        name="question"
        label="Question"
        required
        data-autofocus
        rows={2}
        maxLength={MAX_QUESTION_LENGTH}
        defaultValue={defaults?.question}
      />
      {OPTION_FIELDS.map((name, index) => (
        <TextField
          key={name}
          name={name}
          label={`Option ${LETTERS[index]}`}
          required
          autoComplete="off"
          maxLength={MAX_OPTION_LENGTH}
          defaultValue={defaults?.[name]}
        />
      ))}
      <SelectField
        name="correctIndex"
        label="Correct option"
        required
        placeholder="Choose the correct option"
        defaultValue={defaults?.correctIndex}
        options={LETTERS.map((letter, index) => ({
          value: index.toString(),
          label: `Option ${letter}`,
        }))}
      />
      <TextAreaField
        name="explanation"
        label="Explanation"
        hint="Only admins see this."
        required
        rows={3}
        maxLength={MAX_EXPLANATION_LENGTH}
        defaultValue={defaults?.explanation}
      />
    </>
  );
}
