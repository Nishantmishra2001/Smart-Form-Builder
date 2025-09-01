export const fieldConfig = {
  // Basic
  text:        { editors: ['Label','Key','Placeholder','MaxLength'] },
  textarea:    { editors: ['Label','Key','Placeholder','Rows','MaxLength'] },
  number:      { editors: ['Label','Key','Min','Max','Step'] },
  password:    { editors: ['Label','Key','Pattern','MinLength'] },
  checkbox:    { editors: ['Label','Key'] },
  select:      { editors: ['Label','Key','Options','Multiple'] },
  selectboxes: { editors: ['Label','Key','Options','Multiple'] },
  radio:       { editors: ['Label','Key','Options'] },
  button:      { editors: ['Label','Key','Style','Action'] },

  // Advanced
  email:       { editors: ['Label','Key','EmailValidation'] },
  url:         { editors: ['Label','Key','URLValidation'] },
  phone:       { editors: ['Label','Key','PhoneMask'] },
  tags:        { editors: ['Label','Key','Tags'] },
  address:     { editors: ['Label','Key','Autocomplete'] },
  datetime:    { editors: ['Label','Key','DateTime'] },
  day:         { editors: ['Label','Key','Date'] },
  time:        { editors: ['Label','Key','Time'] },
  currency:    { editors: ['Label','Key','Currency'] },
  survey:      { editors: ['Label','Key','Survey'] },
  signature:   { editors: ['Label','Key','Signature'] },

  // Layout
  htmlelement: { editors: ['RawHTML'] },
  content:     { editors: ['Label','RichText'] },
  columns:     { editors: ['Columns','Gap'] },
  fieldset:    { editors: ['Label','Collapsible'] },
  panel:       { editors: ['Label','Collapsible'] },
  table:       { editors: ['Rows','Columns','Gap'] },
  tabs:        { editors: ['Label','Labels','Default'] },
  well:        { editors: ['Label','Style'] },

  // Data
  hidden:      { editors: ['Label','Key','DefaultValue','Conditional'] },
  container:   { editors: ['Label','Key','Repeatable'] },
  datamap:     { editors: ['Label','Key','Mappings'] },
  datagrid:    { editors: ['Label','Key','Columns','InlineEdit','PageSize'] },
  editgrid:    { editors: ['Label','Key','Columns','InlineEdit','PageSize'] },

  // Premium
  file:        { editors: ['Label','Key','Types','Size'] },
  nested:      { editors: ['Label','Key','FormId'] },
  form:        { editors: ['Label','Key','FormId'] },
  custom:      { editors: ['Label','Key','ComponentName'] }
};
