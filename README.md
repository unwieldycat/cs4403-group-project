# Path Traversal and Chaining Project 

by: Alex Yates, Solomon Turchin, Cristian Pineda Delgado

## Description 

This project examines the extent to which path traversal vulnerabilities can put a website's services at risk. In this repository, you may find three branches that showcase how a path traversal vulnerability can endanger a web application at a basic and more complex level, and how to defend aganst it. 

The project is composed of the following branches: 

- basic-example
  - in this branch, we show how a path traversal vulnerability can allow a user to exfiltrate sensitive data from a simple unproteted app.
- login-exploit
  - here, we show how the same path traversal vulnerability can be chained with a more sophisticated JWT forgery attack to elevate an attacker's user privileges and either exfiltrate sensitive data, or upload malware into the system. 
- secure-app
  - here, we show how this vulnerability can be eliminated in a simple manner
    - first, by ensuring that users cannot access sensitive directories, 
    - and second, by tracking user privilege through a safe backend in the server, not trusting information on JWTs. 