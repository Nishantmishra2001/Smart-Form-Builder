// src/SettingsPanel.js
import React, { useEffect } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import InputMask from 'react-input-mask';
import DatePicker from 'react-datepicker';
import CurrencyInput from 'react-currency-input-field';
import SignatureCanvas from 'react-signature-canvas';
import ReactQuill from 'react-quill';
import AceEditor from 'react-ace';
import {
  TextField,
  Checkbox,
  FormControlLabel,
  MenuItem,
  Select,
  Button
} from '@mui/material';
import 'react-datepicker/dist/react-datepicker.css';
import 'react-quill/dist/quill.snow.css';
import 'brace/mode/html';
import 'brace/theme/github';

import { fieldConfig } from './settingsConfig';

export default function SettingsPanel({ field, onChange }) {
  const { control, register, handleSubmit, reset } = useForm({ defaultValues: field || {} });
  useEffect(() => {
    reset(field || {});
  }, [field, reset]);

  if (!field) return <div>Select a field to edit</div>;

  const config = fieldConfig[field.type] || { editors: [] };
  const onSubmit = data => onChange(data);

  const renderEditor = name => {
    switch (name) {
      case 'Label':
        return <Controller name="label" control={control} render={({ field }) => <TextField {...field} fullWidth label="Label" />} />;
      case 'Key':
        return <Controller name="key" control={control} render={({ field }) => <TextField {...field} fullWidth label="Key" />} />;
      case 'Placeholder':
        return <Controller name="placeholder" control={control} render={({ field }) => <TextField {...field} fullWidth label="Placeholder" />} />;
      case 'Required':
        return <Controller name="required" control={control} render={({ field }) => <FormControlLabel control={<Checkbox {...field} checked={!!field.value} />} label="Required" />} />;
      case 'MaxLength':
        return <Controller name="maxLength" control={control} render={({ field }) => <TextField {...field} fullWidth type="number" label="Max Length" />} />;
      case 'Rows':
        return <Controller name="rows" control={control} render={({ field }) => <TextField {...field} fullWidth type="number" label="Rows" />} />;
      case 'Min':
        return <Controller name="min" control={control} render={({ field }) => <TextField {...field} fullWidth type="number" label="Min" />} />;
      case 'Max':
        return <Controller name="max" control={control} render={({ field }) => <TextField {...field} fullWidth type="number" label="Max" />} />;
      case 'Step':
        return <Controller name="step" control={control} render={({ field }) => <TextField {...field} fullWidth type="number" label="Step" />} />;
      case 'Pattern':
        return <Controller name="pattern" control={control} render={({ field }) => <TextField {...field} fullWidth label="Pattern (Regex)" />} />;
      case 'MinLength':
        return <Controller name="minLength" control={control} render={({ field }) => <TextField {...field} fullWidth type="number" label="Min Length" />} />;

      case 'Options':
        return <OptionsEditor control={control} />;
      case 'Multiple':
        return <Controller name="multiple" control={control} render={({ field }) => <FormControlLabel control={<Checkbox {...field} checked={!!field.value} />} label="Multiple" />} />;
      case 'Tags':
        return <TagsEditor control={control} />;
      case 'SurveyQuestions':
        return <SurveyEditor control={control} />;

      case 'EmailValidation':
        return <Controller name="pattern" control={control} render={({ field }) => <TextField {...field} fullWidth label="Email Regex" />} />;
      case 'URLValidation':
        return <Controller name="pattern" control={control} render={({ field }) => <TextField {...field} fullWidth label="URL Regex" />} />;
      case 'PhoneMask':
        return <InputMask mask="(999) 999-9999" {...register('pattern')}>{props => <TextField {...props} fullWidth label="Phone Mask" />}</InputMask>;
      case 'Autocomplete':
        return <Controller name="autocomplete" control={control} render={({ field }) => <Select {...field} fullWidth><MenuItem value="google">Google</MenuItem><MenuItem value="mapbox">Mapbox</MenuItem></Select>} />;

      // Layout editors
      case 'Columns':
        return <Controller name="cols" control={control} render={({ field }) => <TextField {...field} fullWidth type="number" label="Columns" />} />;
      case 'Rows':
        return <Controller name="rows" control={control} render={({ field }) => <TextField {...field} fullWidth type="number" label="Rows" />} />;
      case 'Gap':
        return <Controller name="gap" control={control} render={({ field }) => <TextField {...field} fullWidth type="number" label="Gap (px)" />} />;
      case 'Headers':
        return <Controller name="headers" control={control} render={({ field }) => <TextField {...field} fullWidth label="Table Headers (JSON)" />} />;
      case 'Labels':
        return <Controller name="labels" control={control} render={({ field }) => <TextField {...field} fullWidth label="Tab Labels (comma-separated)" />} />;
      case 'Default':
        return <Controller name="defaultTab" control={control} render={({ field }) => <TextField {...field} fullWidth type="number" label="Default Tab Index" />} />;
      case 'Collapsible':
        return <Controller name="collapsible" control={control} render={({ field }) => <FormControlLabel control={<Checkbox {...field} />} label="Collapsible" />} />;
      case 'Style':
        return <Controller name="style" control={control} render={({ field }) => <TextField {...field} fullWidth label="CSS Style" />} />;
      case 'Action':
        return <Controller name="action" control={control} render={({ field }) => <TextField {...field} fullWidth label="Button Action" />} />;

      // Data editors
      case 'Repeatable':
        return <Controller name="repeatable" control={control} render={({ field }) => <FormControlLabel control={<Checkbox {...field} />} label="Repeatable" />} />;
      case 'PageSize':
        return <Controller name="pageSize" control={control} render={({ field }) => <TextField {...field} fullWidth type="number" label="Page Size" />} />;
      case 'Mappings':
        return <Controller name="mappings" control={control} render={({ field }) => <TextField {...field} fullWidth label="Data Mappings (JSON)" />} />;

      // Premium editors
      case 'Types':
        return <Controller name="fileTypes" control={control} render={({ field }) => <TextField {...field} fullWidth label="Allowed File Types (comma-separated)" />} />;
      case 'Size':
        return <Controller name="maxSize" control={control} render={({ field }) => <TextField {...field} fullWidth type="number" label="Max File Size (KB)" />} />;

      // Rich editors
      case 'RawHTML':
        return <Controller name="html" control={control} render={({ field }) => <AceEditor mode="html" theme="github" onChange={field.onChange} value={field.value} />} />;
      case 'RichText':
        return <Controller name="html" control={control} render={({ field }) => <ReactQuill {...field} />} />;
      case 'DefaultValue':
        return <Controller name="defaultValue" control={control} render={({ field }) => <DatePicker {...field} />} />;
      case 'DateTime':
        return <Controller name="defaultValue" control={control} render={({ field }) => <DatePicker {...field} showTimeSelect dateFormat="Pp" />} />;
      case 'Currency':
        return <Controller name="defaultValue" control={control} render={({ field }) => <CurrencyInput {...field} fullWidth />} />;

      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ padding: 16 }}>
      {config.editors.map(name => (
        <div key={name} style={{ marginBottom: 12 }}>
          {renderEditor(name)}
        </div>
      ))}
      <Button variant="contained" color="primary" type="submit">Save</Button>
    </form>
  );
}

// Subcomponents
function OptionsEditor({ control }) {
  const { fields, append, remove, move } = useFieldArray({ control, name: 'options' });
  return (
    <div>
      {fields.map((opt, i) => (
        <div key={opt.id} style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
          <Controller name={`options.${i}`} control={control} render={({ field }) => <TextField {...field} label={`Option ${i+1}`} />} />
          <Button onClick={() => remove(i)}>Delete</Button>
          {i < fields.length - 1 && <Button onClick={() => move(i, i+1)}>↓</Button>}
        </div>
      ))}
      <Button onClick={() => append('')}>Add Option</Button>
    </div>
  );
}

function SurveyEditor({ control }) {
  const { fields, append, remove } = useFieldArray({ control, name: 'surveyQuestions' });
  return (
    <div>
      {fields.map((q, i) => (
        <div key={q.id} style={{ marginBottom: 8 }}>
          <Controller name={`surveyQuestions.${i}.question`} control={control} render={({ field }) => <TextField {...field} fullWidth label="Question" />} />
          <Controller name={`surveyQuestions.${i}.type`} control={control} render={({ field }) => (
            <Select {...field} fullWidth>
              <MenuItem value="likert">Likert</MenuItem>
              <MenuItem value="rating">Rating</MenuItem>
              <MenuItem value="matrix">Matrix</MenuItem>
            </Select>
          )} />
          <Button onClick={() => remove(i)}>Delete</Button>
        </div>
      ))}
      <Button onClick={() => append({ question: '', type: 'likert' })}>Add Question</Button>
    </div>
  );
}

function TagsEditor({ control }) {
  const { fields, append, remove } = useFieldArray({ control, name: 'tags' });
  return (
    <div>
      {fields.map((t, i) => (
        <div key={t.id} style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
          <Controller name={`tags.${i}`} control={control} render={({ field }) => <TextField {...field} label={`Tag ${i+1}`} />} />
          <Button onClick={() => remove(i)}>Delete</Button>
        </div>
      ))}
      <Button onClick={() => append('')}>Add Tag</Button>
    </div>
  );
}
