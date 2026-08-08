// @ts-nocheck
const { DataTypes } = require('sequelize');
import * as database from './config/database';
const sequelize = database.sequelize;

export const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('admin', 'consultant', 'user'),
    defaultValue: 'user',
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  lastLogin: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  timestamps: true,
  tableName: 'users',
});

export const Project = sequelize.define('Project', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  constraints: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  industry: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  projectTypes: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  scale: {
    type: DataTypes.ENUM('small', 'medium', 'large', 'enterprise'),
    defaultValue: 'small',
  },
  userVolume: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  userVolumeType: {
    type: DataTypes.ENUM('daily', 'monthly'),
    defaultValue: 'monthly',
  },
  status: {
    type: DataTypes.ENUM('draft', 'in_progress', 'completed'),
    defaultValue: 'draft',
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id',
    },
  },
}, {
  timestamps: true,
  tableName: 'projects',
});

export const Module = sequelize.define('Module', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  projectId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'projects',
      key: 'id',
    },
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  isCustom: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'in_progress', 'completed'),
    defaultValue: 'pending',
  },
}, {
  timestamps: true,
  tableName: 'modules',
});

export const SubModule = sequelize.define('SubModule', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  moduleId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'modules',
      key: 'id',
    },
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  timestamps: true,
  tableName: 'sub_modules',
});

export const Question = sequelize.define('Question', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  moduleId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'modules',
      key: 'id',
    },
  },
  question: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  type: {
    type: DataTypes.ENUM('yesno', 'single', 'multiple', 'text', 'number', 'select'),
    defaultValue: 'single',
  },
  options: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  dependsOn: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  triggers: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  required: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  isSkippable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  allowMultiple: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: null,
  },
  allowOther: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  respondentPrompt: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  showRespondentPrompt: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  timestamps: true,
  tableName: 'questions',
});

export const Answer = sequelize.define('Answer', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  projectId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'projects',
      key: 'id',
    },
  },
  questionId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'questions',
      key: 'id',
    },
  },
  selectedOptions: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  textValue: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  numericValue: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
}, {
  timestamps: true,
  tableName: 'answers',
});

export const FRDDocument = sequelize.define('FRDDocument', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  projectId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
    references: {
      model: 'projects',
      key: 'id',
    },
  },
  content: {
    type: DataTypes.JSON,
    allowNull: false,
  },
  markdown: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
  },
  version: {
    type: DataTypes.STRING(50),
    defaultValue: '1.0.0',
  },
  status: {
    type: DataTypes.ENUM('draft', 'final', 'archived'),
    defaultValue: 'draft',
  },
  history: {
    type: DataTypes.JSON,
    allowNull: true,
  },

}, {
  timestamps: true,
  tableName: 'frd_documents',
});

export const FunctionalRequirement = sequelize.define('FunctionalRequirement', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  frdDocumentId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'frd_documents',
      key: 'id',
    },
  },
  moduleId: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  subModuleId: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  code: {
    type: DataTypes.STRING(20),
    allowNull: false,
  },
  requirement: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  priority: {
    type: DataTypes.ENUM('Must Have', 'Should Have', 'Could Have', 'Won\'t Have'),
    defaultValue: 'Should Have',
  },
  type: {
    type: DataTypes.ENUM('Functional', 'Technical', 'Business', 'Edge Case'),
    defaultValue: 'Functional',
  },
}, {
  timestamps: true,
  tableName: 'functional_requirements',
});

export const UserFlow = sequelize.define('UserFlow', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  frdDocumentId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'frd_documents',
      key: 'id',
    },
  },
  code: {
    type: DataTypes.STRING(20),
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  steps: {
    type: DataTypes.JSON,
    allowNull: false,
  },
}, {
  timestamps: true,
  tableName: 'user_flows',
});

export const Integration = sequelize.define('Integration', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  frdDocumentId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'frd_documents',
      key: 'id',
    },
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  required: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  configuration: {
    type: DataTypes.JSON,
    allowNull: true,
  },
}, {
  timestamps: true,
  tableName: 'integrations',
});

export const Decision = sequelize.define('Decision', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  frdDocumentId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'frd_documents',
      key: 'id',
    },
  },
  question: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  answer: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
}, {
  timestamps: true,
  tableName: 'decisions',
});

Project.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });
User.hasMany(Project, { foreignKey: 'userId', onDelete: 'CASCADE' });

Module.belongsTo(Project, { foreignKey: 'projectId', onDelete: 'CASCADE' });
Project.hasMany(Module, { foreignKey: 'projectId', onDelete: 'CASCADE' });

SubModule.belongsTo(Module, { foreignKey: 'moduleId', onDelete: 'CASCADE' });
Module.hasMany(SubModule, { foreignKey: 'moduleId', onDelete: 'CASCADE' });

Question.belongsTo(Module, { foreignKey: 'moduleId', onDelete: 'CASCADE' });
Module.hasMany(Question, { foreignKey: 'moduleId', onDelete: 'CASCADE' });

Answer.belongsTo(Project, { foreignKey: 'projectId', onDelete: 'CASCADE' });
Project.hasMany(Answer, { foreignKey: 'projectId', onDelete: 'CASCADE' });

Answer.belongsTo(Question, { foreignKey: 'questionId', onDelete: 'CASCADE' });
Question.hasMany(Answer, { foreignKey: 'questionId', onDelete: 'CASCADE' });

FRDDocument.belongsTo(Project, { foreignKey: 'projectId', onDelete: 'CASCADE' });
Project.hasOne(FRDDocument, { foreignKey: 'projectId', onDelete: 'CASCADE' });

FunctionalRequirement.belongsTo(FRDDocument, { foreignKey: 'frdDocumentId', onDelete: 'CASCADE' });
FRDDocument.hasMany(FunctionalRequirement, { foreignKey: 'frdDocumentId', onDelete: 'CASCADE' });

UserFlow.belongsTo(FRDDocument, { foreignKey: 'frdDocumentId', onDelete: 'CASCADE' });
FRDDocument.hasMany(UserFlow, { foreignKey: 'frdDocumentId', onDelete: 'CASCADE' });

Integration.belongsTo(FRDDocument, { foreignKey: 'frdDocumentId', onDelete: 'CASCADE' });
FRDDocument.hasMany(Integration, { foreignKey: 'frdDocumentId', onDelete: 'CASCADE' });

Decision.belongsTo(FRDDocument, { foreignKey: 'frdDocumentId', onDelete: 'CASCADE' });
FRDDocument.hasMany(Decision, { foreignKey: 'frdDocumentId', onDelete: 'CASCADE' });
