// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract LoR {
    enum Status { Registered, Pending, Approved }
    struct Student {
        string name;
        string course;
        string email;
        address account;
        Status status;
        address approvedBy;
    }

    address public immutable owner = msg.sender;
    uint public studentCount;
    mapping(address => bool) public approvers;
    mapping(address => uint) public studentIds;
    mapping(uint => Student) private records;

    event StudentAdded(uint indexed studentId, address indexed account);
    event Requested(uint indexed studentId);
    event Approved(uint indexed studentId, address indexed faculty);
    event AccessChanged(address indexed faculty, bool authorized);

    modifier onlyOwner() {
        require(msg.sender == owner, "Owner only");
        _;
    }

    function authorizeApprover(address faculty) external onlyOwner {
        require(faculty != address(0), "Invalid address");
        approvers[faculty] = true;
        emit AccessChanged(faculty, true);
    }

    function deauthorizeApprover(address faculty) external onlyOwner {
        approvers[faculty] = false;
        emit AccessChanged(faculty, false);
    }

    function addStudent(string calldata name, string calldata course, string calldata email) external {
        require(studentIds[msg.sender] == 0, "Already registered");
        require(bytes(name).length > 0 && bytes(course).length > 0 && bytes(email).length > 0, "Missing details");
        uint id = ++studentCount;
        records[id] = Student(name, course, email, msg.sender, Status.Registered, address(0));
        studentIds[msg.sender] = id;
        emit StudentAdded(id, msg.sender);
    }

    function _student(uint id) private view returns (Student storage s) {
        require(id > 0 && id <= studentCount, "Unknown student");
        return records[id];
    }

    function getStudent(uint studentId) external view returns (Student memory) {
        return _student(studentId);
    }

    function requestRecommendation(uint studentId) external {
        Student storage s = _student(studentId);
        require(s.account == msg.sender, "Student only");
        require(s.status == Status.Registered, "Already requested");
        s.status = Status.Pending;
        emit Requested(studentId);
    }

    function approveRecommendation(uint studentId) external {
        require(approvers[msg.sender], "Faculty only");
        Student storage s = _student(studentId);
        require(s.account != msg.sender, "No self approval");
        require(s.status == Status.Pending, "No pending request");
        s.status = Status.Approved;
        s.approvedBy = msg.sender;
        emit Approved(studentId, msg.sender);
    }
}
