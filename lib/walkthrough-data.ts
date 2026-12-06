// lib/walkthrough-data.ts
// ─────────────────────────────────────────────────────────────
// Content for the step-by-step walkthrough page (/walkthrough).
//
// USED BY: app/walkthrough/page.tsx, WalkthroughSidebar, CADiagram.
//
// One user interaction is traced through the CA engine, one step at a
// time. The steps follow the examples in the CAVE README:
//   - "The CA cycle": View → Controller → Interactor → Data Access →
//     business logic → Data Access → Presenter → View Model → View
//   - "Log in": a small, complete login use case. This example also
//     has Java code for every component (lib/walkthrough-code/login.ts),
//     shown in a code panel with the lines used in each step highlighted.
//   - "Bank transfer": transferring money from one bank account to
//     another (the README's nine-step flow)
//
// All examples share the same ten steps (WALKTHROUGH_STEPS), so the
// highlighted part of the diagram is identical; only the wording and
// the class names change per example.
//
// Component ids are the ids used in lib/ca-data.ts. Arrow ids are
// `<source>-><target>` and match the arrows drawn in CADiagram.
// ─────────────────────────────────────────────────────────────

import { LOGIN_CODE_FILES } from '@/lib/walkthrough-code/login'

export type ArrowId = `${string}->${string}`

export interface WalkthroughStep {
  id: string
  /** The component this step is about. Its layer colours the sidebar. */
  focus: string
  /** Every component that takes part in the step (highlighted on the diagram). */
  components: string[]
  /** Dependency / implements arrows used in the step (highlighted on the diagram). */
  arrows: ArrowId[]
}

export interface WalkthroughStepText {
  title: string
  body: string
  /** What is being passed around at this point, shown in monospace. */
  data: string
  /**
   * Lines to highlight in the code panel, per component id. A line is
   * highlighted when it contains one of the strings. Only used by
   * examples that have `codeFiles`.
   */
  code?: Partial<Record<string, string[]>>
}

/** One source file of an example's code. */
export interface CodeFile {
  /** The ca-data component this file is. Leave out for wiring code such as Main. */
  component?: string
  /** Path from the project root, e.g. src/main/java/use_case/login/LoginInteractor.java */
  path: string
  language: 'java' | 'csv'
  code: string
}

export type ExampleId = 'ca-cycle' | 'login' | 'bank-transfer'

export interface WalkthroughExample {
  id: ExampleId
  /** Short label for the example switcher. */
  label: string
  /** One-sentence summary shown under the page heading. */
  summary: string
  /** Name of each component in this example, keyed by ca-data component id. */
  classNames: Record<string, string>
  /** Text for each step, keyed by WalkthroughStep id. */
  steps: Record<string, WalkthroughStepText>
  /** Source code for the example, if it has any. Turns on the code panel. */
  codeFiles?: CodeFile[]
}

// Data access is the same round trip in both directions: the Interactor
// calls the Data Access Interface, the Data Access Object implements it
// and talks to the Database, and Entities come back (or go in).
const DATA_ACCESS_COMPONENTS = [
  'use-case-interactor',
  'data-access-interface',
  'data-access',
  'database',
  'entities',
]
const DATA_ACCESS_ARROWS: ArrowId[] = [
  'use-case-interactor->data-access-interface',
  'data-access->data-access-interface',
  'data-access->database',
]

export const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    id: 'view',
    focus: 'view',
    components: ['view', 'controller'],
    arrows: ['view->controller'],
  },
  {
    id: 'controller',
    focus: 'controller',
    components: ['controller', 'input-data'],
    arrows: ['controller->input-data'],
  },
  {
    id: 'input-boundary',
    focus: 'input-boundary',
    components: ['controller', 'input-boundary', 'use-case-interactor', 'input-data'],
    arrows: [
      'controller->input-boundary',
      'use-case-interactor->input-boundary',
      'use-case-interactor->input-data',
    ],
  },
  {
    id: 'load',
    focus: 'data-access-interface',
    components: DATA_ACCESS_COMPONENTS,
    arrows: DATA_ACCESS_ARROWS,
  },
  {
    id: 'logic',
    focus: 'entities',
    components: ['use-case-interactor', 'entities'],
    arrows: ['use-case-interactor->entities'],
  },
  {
    id: 'save',
    focus: 'data-access',
    components: DATA_ACCESS_COMPONENTS,
    arrows: DATA_ACCESS_ARROWS,
  },
  {
    id: 'output-data',
    focus: 'output-data',
    components: ['use-case-interactor', 'output-data'],
    arrows: ['use-case-interactor->output-data'],
  },
  {
    id: 'presenter',
    focus: 'presenter',
    components: ['use-case-interactor', 'output-boundary', 'presenter', 'output-data'],
    arrows: [
      'use-case-interactor->output-boundary',
      'presenter->output-boundary',
      'presenter->output-data',
    ],
  },
  {
    id: 'view-model',
    focus: 'view-model',
    components: ['presenter', 'view-model'],
    arrows: ['presenter->view-model'],
  },
  {
    id: 'view-update',
    focus: 'view',
    components: ['view-model', 'view'],
    arrows: ['view->view-model'],
  },
]

export const WALKTHROUGH_EXAMPLES: WalkthroughExample[] = [
  {
    id: 'ca-cycle',
    label: 'The CA cycle',
    summary:
      'The path every user interaction takes: View → Controller → Interactor → Data Access → business logic → Data Access → Presenter → View Model → View.',
    classNames: {
      'view': 'View',
      'controller': 'Controller',
      'input-data': 'InputData',
      'input-boundary': 'InputBoundary',
      'use-case-interactor': 'Interactor',
      'data-access-interface': 'DataAccessInterface',
      'data-access': 'DataAccessObject',
      'database': 'Database',
      'entities': 'Entities',
      'output-data': 'OutputData',
      'output-boundary': 'OutputBoundary',
      'presenter': 'Presenter',
      'view-model': 'ViewModel',
    },
    steps: {
      'view': {
        title: 'The user does something',
        body: 'The user clicks a button or submits a form. The View collects the raw UI values and hands them straight to a Controller. The View has no business logic of its own.',
        data: 'Raw UI values',
      },
      'controller': {
        title: 'The Controller packs the Input Data',
        body: 'The Controller turns the raw values into one Input Data object, in the shape the Interactor asked for. There are no Entities yet, just plain data.',
        data: 'InputData',
      },
      'input-boundary': {
        title: 'Call the Interactor through the Input Boundary',
        body: 'The Controller only knows the Input Boundary, an interface the Interactor implements. That is why the Interactor can be swapped, or unit tested on its own, without touching the Controller.',
        data: 'InputData → Interactor',
      },
      'load': {
        title: 'Load the Entities',
        body: 'The Interactor asks the Data Access Interface for the Entities it needs (pure CRUD). The Data Access Object implements that interface and talks to the Database, so the Interactor never depends on the database itself.',
        data: 'Entities from storage',
      },
      'logic': {
        title: 'Run the business logic',
        body: 'The Interactor uses the Entities to carry out the rules for this interaction. This is the beating heart of the program, and it depends on nothing but Entities.',
        data: 'Updated Entities',
      },
      'save': {
        title: 'Save the changes',
        body: 'The Interactor goes through the Data Access Interface again, this time to save the changed Entities. The storage technology stays out in the Frameworks & Drivers layer.',
        data: 'Updated Entities → storage',
      },
      'output-data': {
        title: 'Pack the Output Data',
        body: 'The Interactor copies the results the user needs to see into an Output Data object. It holds plain values, not Entities: Entities never leave the inner layers.',
        data: 'OutputData',
      },
      'presenter': {
        title: 'Hand off to the Presenter',
        body: 'The Interactor calls the Output Boundary, an interface the Presenter implements, and passes it the Output Data. The Interactor never knows which UI it is talking to.',
        data: 'OutputData → Presenter',
      },
      'view-model': {
        title: 'Update the View Model',
        body: 'The Presenter turns the Output Data into readable strings and values and stores them in the View Model.',
        data: 'ViewModel state',
      },
      'view-update': {
        title: 'The View updates',
        body: 'The View observes the View Model (the Observer pattern). When the View Model changes, the View redraws and the user sees the result. The cycle is complete.',
        data: 'What the user sees',
      },
    },
  },
  {
    id: 'login',
    label: 'Log in',
    summary:
      'A complete, tiny login feature in Java. Follow the request through the diagram and read the code each component runs, file by file.',
    classNames: {
      'view': 'LoginView',
      'controller': 'LoginController',
      'input-data': 'LoginInputData',
      'input-boundary': 'LoginInputBoundary',
      'use-case-interactor': 'LoginInteractor',
      'data-access-interface': 'LoginUserDataAccessInterface',
      'data-access': 'FileUserDataAccessObject',
      'database': 'users.csv',
      'entities': 'User',
      'output-data': 'LoginOutputData',
      'output-boundary': 'LoginOutputBoundary',
      'presenter': 'LoginPresenter',
      'view-model': 'LoginViewModel',
    },
    codeFiles: LOGIN_CODE_FILES,
    steps: {
      'view': {
        title: 'The user clicks Log in',
        body: 'The LoginView reads the username and password from its text fields and passes them, as plain Strings, to the LoginController. That is all the View does: no checks, no rules.',
        data: 'username, password (Strings)',
        code: {
          'view': ['logInButton.addActionListener', 'usernameField.getText()', 'passwordField.getPassword()'],
          'controller': ['public void execute(String username'],
        },
      },
      'controller': {
        title: 'LoginController builds the Input Data',
        body: 'The LoginController wraps the two Strings in a LoginInputData object, the shape the use case asked for.',
        data: 'LoginInputData',
        code: {
          'controller': ['public void execute(String username', 'new LoginInputData('],
          'input-data': ['public LoginInputData(', 'this.username = username', 'this.password = password'],
        },
      },
      'input-boundary': {
        title: 'Call the LoginInteractor',
        body: 'The LoginController holds a LoginInputBoundary, not a LoginInteractor. The Interactor implements that interface, so the Controller never depends on the use case class itself.',
        data: 'LoginInputData → LoginInteractor',
        code: {
          'controller': ['private final LoginInputBoundary', 'loginInteractor.execute(inputData)'],
          'input-boundary': ['void execute(LoginInputData'],
          'use-case-interactor': ['implements LoginInputBoundary', 'public void execute(LoginInputData', 'inputData.getUsername()', 'inputData.getPassword()'],
          'input-data': ['public String getUsername()', 'public String getPassword()'],
        },
      },
      'load': {
        title: 'Look up the User',
        body: 'The LoginInteractor asks the LoginUserDataAccessInterface whether the account exists and, if it does, for the User Entity. FileUserDataAccessObject implements that interface by reading users.csv.',
        data: 'User (from users.csv)',
        code: {
          'use-case-interactor': ['userDataAccess.existsByName', 'userDataAccess.get('],
          'data-access-interface': ['boolean existsByName', 'User get('],
          'data-access': ['implements LoginUserDataAccessInterface', 'Files.readAllLines', 'new User(columns', 'users.containsKey', 'return users.get'],
          'database': ['alice', 'bob'],
          'entities': ['public User(String name'],
        },
      },
      'logic': {
        title: 'Check the password',
        body: 'The business rule lives on the Entity: User.passwordMatches. If the account is missing or the password is wrong, the Interactor reports a failure through the Output Boundary and stops.',
        data: 'Login allowed or refused',
        code: {
          'use-case-interactor': ['user.passwordMatches', 'prepareFailView("Incorrect'],
          'entities': ['public boolean passwordMatches', 'password.equals(attempt)'],
        },
      },
      'save': {
        title: 'Remember who is logged in',
        body: 'The LoginInteractor tells the data access layer who the current user is, so later use cases (log out, change password) can find them. It still only talks to the interface.',
        data: 'currentUsername → data access',
        code: {
          'use-case-interactor': ['userDataAccess.setCurrentUsername'],
          'data-access-interface': ['void setCurrentUsername'],
          'data-access': ['public void setCurrentUsername', 'this.currentUsername = username'],
        },
      },
      'output-data': {
        title: 'Build the LoginOutputData',
        body: 'The LoginInteractor copies the username into a LoginOutputData object. It holds a plain String, not the User: Entities never leave the inner layers.',
        data: 'LoginOutputData',
        code: {
          'use-case-interactor': ['new LoginOutputData('],
          'output-data': ['public LoginOutputData(', 'this.username = username'],
        },
      },
      'presenter': {
        title: 'Hand off to the LoginPresenter',
        body: 'The LoginInteractor calls prepareSuccessView on the LoginOutputBoundary. LoginPresenter implements it, so the use case never knows it is talking to a Swing app.',
        data: 'LoginOutputData → LoginPresenter',
        code: {
          'use-case-interactor': ['loginPresenter.prepareSuccessView'],
          'output-boundary': ['void prepareSuccessView'],
          'presenter': ['implements LoginOutputBoundary', 'public void prepareSuccessView'],
          'output-data': ['public String getUsername()'],
        },
      },
      'view-model': {
        title: 'Update the LoginViewModel',
        body: 'The LoginPresenter turns the result into text for people, "Welcome back, alice!", and stores it in the LoginViewModel. The ViewModel then notifies everyone listening.',
        data: 'message = "Welcome back, alice!"',
        code: {
          'presenter': ['loginViewModel.setMessage("Welcome'],
          'view-model': ['public void setMessage', 'this.message = message', 'firePropertyChange'],
        },
      },
      'view-update': {
        title: 'The LoginView shows the result',
        body: 'The LoginView subscribed to the LoginViewModel when it was created. propertyChange runs, the label updates, and the user sees the welcome message.',
        data: 'Welcome message on screen',
        code: {
          'view-model': ['public void addPropertyChangeListener', 'firePropertyChange'],
          'view': ['implements PropertyChangeListener', 'addPropertyChangeListener(this)', 'public void propertyChange', 'messageLabel.setText'],
        },
      },
    },
  },
  {
    id: 'bank-transfer',
    label: 'Bank transfer',
    summary:
      'The README example: moving money from one bank account to another. The Entities are two BankAccount objects and a Money object.',
    classNames: {
      'view': 'TransferView',
      'controller': 'TransferController',
      'input-data': 'TransferInputData',
      'input-boundary': 'TransferInputBoundary',
      'use-case-interactor': 'TransferInteractor',
      'data-access-interface': 'BankAccountDataAccessInterface',
      'data-access': 'BankAccountDAO',
      'database': 'Database',
      'entities': 'BankAccount, Money',
      'output-data': 'TransferOutputData',
      'output-boundary': 'TransferOutputBoundary',
      'presenter': 'TransferPresenter',
      'view-model': 'TransferViewModel',
    },
    steps: {
      'view': {
        title: 'The user starts a transfer',
        body: 'In the TransferView, the user picks a From account, a To account and an amount, then clicks Transfer. actionPerformed simply sends this data, plus a timestamp, to the TransferController.',
        data: 'fromAccount, toAccount, amount, timestamp',
      },
      'controller': {
        title: 'TransferController builds the Input Data',
        body: 'The TransferController wraps the account numbers, the amount and the timestamp (as a java.util.Date) into a single TransferInputData object. There are no Entities yet, just raw data.',
        data: 'TransferInputData',
      },
      'input-boundary': {
        title: 'Invoke the TransferInteractor',
        body: 'The TransferController calls the TransferInputBoundary, which the TransferInteractor implements, passing it the TransferInputData.',
        data: 'TransferInputData → TransferInteractor',
      },
      'load': {
        title: 'Load the two BankAccounts',
        body: 'The TransferInteractor asks a Data Access Object (pure CRUD) to load the two BankAccount Entities, each with a currentBalance of type Money. One DAO can serve many Interactors, so it implements every Data Access Interface they need.',
        data: 'BankAccount (from), BankAccount (to)',
      },
      'logic': {
        title: 'Move the money',
        body: 'The TransferInteractor subtracts the Money from one BankAccount balance and adds it to the other. This is the business logic, and it only touches Entities.',
        data: 'Updated balances',
      },
      'save': {
        title: 'Save the BankAccounts',
        body: 'The TransferInteractor asks the Data Access Object to save the new BankAccount information.',
        data: 'Updated BankAccounts → storage',
      },
      'output-data': {
        title: 'Build the TransferOutputData',
        body: 'The TransferInteractor wraps the two account numbers, the new balances, the timestamp and the amount into a TransferOutputData object. This is raw data, not Entities: Entities never leak into the Interface Adapters layer.',
        data: 'TransferOutputData',
      },
      'presenter': {
        title: 'Pass it to the TransferPresenter',
        body: 'The TransferInteractor passes the TransferOutputData to the TransferPresenter by calling the TransferOutputBoundary, which the Presenter implements.',
        data: 'TransferOutputData → TransferPresenter',
      },
      'view-model': {
        title: 'Update the TransferViewModel',
        body: 'The TransferPresenter makes the necessary changes to the relevant View Models, such as the new balances and a confirmation message.',
        data: 'TransferViewModel state',
      },
      'view-update': {
        title: 'The View reacts',
        body: 'The TransferView observes the TransferViewModel and updates the UI to show the completed transfer.',
        data: 'New balances on screen',
      },
    },
  },
]

/** How long each step stays on screen while the walkthrough is playing. */
export const AUTOPLAY_INTERVAL_MS = 4500

export const DEFAULT_EXAMPLE_ID: ExampleId = 'ca-cycle'

export function getExample(id: string | null | undefined): WalkthroughExample {
  return WALKTHROUGH_EXAMPLES.find((example) => example.id === id) ?? WALKTHROUGH_EXAMPLES[0]
}

/** Index of the first step that is about `componentId`, or -1 if none is. */
export function findStepForComponent(componentId: string): number {
  const byFocus = WALKTHROUGH_STEPS.findIndex((step) => step.focus === componentId)
  if (byFocus !== -1) return byFocus
  return WALKTHROUGH_STEPS.findIndex((step) => step.components.includes(componentId))
}
