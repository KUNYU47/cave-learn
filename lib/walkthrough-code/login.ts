// lib/walkthrough-code/login.ts
// ─────────────────────────────────────────────────────────────
// A small, complete "log in" use case in Java, one file per CA
// component. Shown in the code panel of the walkthrough page when the
// "Log in" example is picked.
//
// The packages follow the usual CSC207 layout: one folder per layer,
// then one folder per use case.
//   view/                      → Frameworks & Drivers (UI)
//   interface_adapter/login/   → Interface Adapters
//   use_case/login/            → Application Business Rules
//   entity/                    → Enterprise Business Rules
//   data_access/               → Frameworks & Drivers (storage)
//   app/                       → wiring (not a CA component)
//
// Keep each file short: the point is to show how the pieces connect,
// not to be production-ready. Which lines light up in each step is set
// in lib/walkthrough-data.ts (the `code` field of each step).
// ─────────────────────────────────────────────────────────────

import type { CodeFile } from '@/lib/walkthrough-data'

const JAVA = 'src/main/java/'

export const LOGIN_CODE_FILES: CodeFile[] = [
  {
    component: 'view',
    path: `${JAVA}view/LoginView.java`,
    language: 'java',
    code: `package view;

import interface_adapter.login.LoginController;
import interface_adapter.login.LoginViewModel;

import javax.swing.*;
import java.beans.PropertyChangeEvent;
import java.beans.PropertyChangeListener;

/** The screen the user types into. It only knows the Controller and the ViewModel. */
public class LoginView extends JPanel implements PropertyChangeListener {
    private final LoginViewModel loginViewModel;

    private final JTextField usernameField = new JTextField(15);
    private final JPasswordField passwordField = new JPasswordField(15);
    private final JLabel messageLabel = new JLabel();

    public LoginView(LoginController loginController, LoginViewModel loginViewModel) {
        this.loginViewModel = loginViewModel;
        loginViewModel.addPropertyChangeListener(this);

        JButton logInButton = new JButton("Log in");
        logInButton.addActionListener(event -> loginController.execute(
                usernameField.getText(),
                new String(passwordField.getPassword())));

        add(usernameField);
        add(passwordField);
        add(logInButton);
        add(messageLabel);
    }

    /** Called by the ViewModel whenever its state changes. */
    @Override
    public void propertyChange(PropertyChangeEvent event) {
        messageLabel.setText(loginViewModel.getMessage());
    }
}
`,
  },
  {
    component: 'controller',
    path: `${JAVA}interface_adapter/login/LoginController.java`,
    language: 'java',
    code: `package interface_adapter.login;

import use_case.login.LoginInputBoundary;
import use_case.login.LoginInputData;

/** Turns raw UI values into LoginInputData and starts the use case. */
public class LoginController {
    private final LoginInputBoundary loginInteractor;

    public LoginController(LoginInputBoundary loginInteractor) {
        this.loginInteractor = loginInteractor;
    }

    public void execute(String username, String password) {
        LoginInputData inputData = new LoginInputData(username, password);
        loginInteractor.execute(inputData);
    }
}
`,
  },
  {
    component: 'presenter',
    path: `${JAVA}interface_adapter/login/LoginPresenter.java`,
    language: 'java',
    code: `package interface_adapter.login;

import use_case.login.LoginOutputBoundary;
import use_case.login.LoginOutputData;

/** Turns the use case's results into text the View can show. */
public class LoginPresenter implements LoginOutputBoundary {
    private final LoginViewModel loginViewModel;

    public LoginPresenter(LoginViewModel loginViewModel) {
        this.loginViewModel = loginViewModel;
    }

    @Override
    public void prepareSuccessView(LoginOutputData outputData) {
        loginViewModel.setMessage("Welcome back, " + outputData.getUsername() + "!");
    }

    @Override
    public void prepareFailView(String errorMessage) {
        loginViewModel.setMessage(errorMessage);
    }
}
`,
  },
  {
    component: 'view-model',
    path: `${JAVA}interface_adapter/login/LoginViewModel.java`,
    language: 'java',
    code: `package interface_adapter.login;

import java.beans.PropertyChangeListener;
import java.beans.PropertyChangeSupport;

/** The state the View shows. Views subscribe to it (the Observer pattern). */
public class LoginViewModel {
    private final PropertyChangeSupport support = new PropertyChangeSupport(this);
    private String message = "";

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
        support.firePropertyChange("message", null, message);
    }

    public void addPropertyChangeListener(PropertyChangeListener listener) {
        support.addPropertyChangeListener(listener);
    }
}
`,
  },
  {
    component: 'input-data',
    path: `${JAVA}use_case/login/LoginInputData.java`,
    language: 'java',
    code: `package use_case.login;

/** The data the use case needs, as plain Java types. No Entities here. */
public class LoginInputData {
    private final String username;
    private final String password;

    public LoginInputData(String username, String password) {
        this.username = username;
        this.password = password;
    }

    public String getUsername() {
        return username;
    }

    public String getPassword() {
        return password;
    }
}
`,
  },
  {
    component: 'input-boundary',
    path: `${JAVA}use_case/login/LoginInputBoundary.java`,
    language: 'java',
    code: `package use_case.login;

/** What the Controller is allowed to call. LoginInteractor implements it. */
public interface LoginInputBoundary {
    void execute(LoginInputData inputData);
}
`,
  },
  {
    component: 'use-case-interactor',
    path: `${JAVA}use_case/login/LoginInteractor.java`,
    language: 'java',
    code: `package use_case.login;

import entity.User;

/** The login use case. It depends only on interfaces and Entities. */
public class LoginInteractor implements LoginInputBoundary {
    private final LoginUserDataAccessInterface userDataAccess;
    private final LoginOutputBoundary loginPresenter;

    public LoginInteractor(LoginUserDataAccessInterface userDataAccess,
                           LoginOutputBoundary loginPresenter) {
        this.userDataAccess = userDataAccess;
        this.loginPresenter = loginPresenter;
    }

    @Override
    public void execute(LoginInputData inputData) {
        String username = inputData.getUsername();
        String password = inputData.getPassword();

        if (!userDataAccess.existsByName(username)) {
            loginPresenter.prepareFailView(username + ": account does not exist.");
            return;
        }

        User user = userDataAccess.get(username);
        if (!user.passwordMatches(password)) {
            loginPresenter.prepareFailView("Incorrect password for " + username + ".");
            return;
        }

        userDataAccess.setCurrentUsername(username);

        LoginOutputData outputData = new LoginOutputData(user.getName());
        loginPresenter.prepareSuccessView(outputData);
    }
}
`,
  },
  {
    component: 'data-access-interface',
    path: `${JAVA}use_case/login/LoginUserDataAccessInterface.java`,
    language: 'java',
    code: `package use_case.login;

import entity.User;

/** What the login use case needs from storage. Declared here, implemented in data_access. */
public interface LoginUserDataAccessInterface {
    boolean existsByName(String username);

    User get(String username);

    void setCurrentUsername(String username);
}
`,
  },
  {
    component: 'output-data',
    path: `${JAVA}use_case/login/LoginOutputData.java`,
    language: 'java',
    code: `package use_case.login;

/** What the use case reports back. Plain values: the User Entity never leaves this layer. */
public class LoginOutputData {
    private final String username;

    public LoginOutputData(String username) {
        this.username = username;
    }

    public String getUsername() {
        return username;
    }
}
`,
  },
  {
    component: 'output-boundary',
    path: `${JAVA}use_case/login/LoginOutputBoundary.java`,
    language: 'java',
    code: `package use_case.login;

/** How the use case reports results. LoginPresenter implements it. */
public interface LoginOutputBoundary {
    void prepareSuccessView(LoginOutputData outputData);

    void prepareFailView(String errorMessage);
}
`,
  },
  {
    component: 'entities',
    path: `${JAVA}entity/User.java`,
    language: 'java',
    code: `package entity;

/** An Entity: a business rule that knows nothing about UI, files or use cases. */
public class User {
    private final String name;
    private final String password;

    public User(String name, String password) {
        this.name = name;
        this.password = password;
    }

    public String getName() {
        return name;
    }

    // Kept simple for teaching: a real app stores and compares password hashes.
    public boolean passwordMatches(String attempt) {
        return password.equals(attempt);
    }
}
`,
  },
  {
    component: 'data-access',
    path: `${JAVA}data_access/FileUserDataAccessObject.java`,
    language: 'java',
    code: `package data_access;

import entity.User;
import use_case.login.LoginUserDataAccessInterface;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Reads users from a CSV file. Swap it for a database class and the use case does not change. */
public class FileUserDataAccessObject implements LoginUserDataAccessInterface {
    private final Map<String, User> users = new HashMap<>();
    private String currentUsername;  // read by other use cases, e.g. logout

    public FileUserDataAccessObject(Path csvFile) throws IOException {
        List<String> rows = Files.readAllLines(csvFile);
        for (String row : rows.subList(1, rows.size())) {  // skip the header row
            String[] columns = row.split(",");
            users.put(columns[0], new User(columns[0], columns[1]));
        }
    }

    @Override
    public boolean existsByName(String username) {
        return users.containsKey(username);
    }

    @Override
    public User get(String username) {
        return users.get(username);
    }

    @Override
    public void setCurrentUsername(String username) {
        this.currentUsername = username;
    }
}
`,
  },
  {
    component: 'database',
    path: 'users.csv',
    language: 'csv',
    code: `username,password
alice,correct-horse
bob,hunter2
`,
  },
  {
    // Not a CA component: the one place that creates every object and
    // plugs them together (dependency injection by hand).
    path: `${JAVA}app/Main.java`,
    language: 'java',
    code: `package app;

import data_access.FileUserDataAccessObject;
import interface_adapter.login.LoginController;
import interface_adapter.login.LoginPresenter;
import interface_adapter.login.LoginViewModel;
import use_case.login.LoginInputBoundary;
import use_case.login.LoginInteractor;
import use_case.login.LoginOutputBoundary;
import view.LoginView;

import javax.swing.*;
import java.io.IOException;
import java.nio.file.Path;

/** Builds every object and plugs them together. The only class that knows them all. */
public class Main {
    public static void main(String[] args) throws IOException {
        FileUserDataAccessObject userDataAccess = new FileUserDataAccessObject(Path.of("users.csv"));
        LoginViewModel loginViewModel = new LoginViewModel();
        LoginOutputBoundary loginPresenter = new LoginPresenter(loginViewModel);
        LoginInputBoundary loginInteractor = new LoginInteractor(userDataAccess, loginPresenter);
        LoginController loginController = new LoginController(loginInteractor);

        JFrame frame = new JFrame("Log in");
        frame.add(new LoginView(loginController, loginViewModel));
        frame.pack();
        frame.setVisible(true);
    }
}
`,
  },
]
