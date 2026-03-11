import Map "mo:core/Map";
import Array "mo:core/Array";
import Set "mo:core/Set";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import List "mo:core/List";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  module PollStatus {
    public type Type = {
      #draft;
      #active;
      #closed;
    };
  };

  type Poll = {
    id : Nat;
    title : Text;
    description : Text;
    options : [Text];
    status : PollStatus.Type;
    createdAt : Int;
  };

  let polls = Map.empty<Nat, Poll>();
  let pollVoters = Map.empty<Nat, Set.Set<Principal>>();
  let votes = Map.empty<Nat, List.List<Nat>>();
  var nextPollId = 0;

  // Authorization state and mixin must be inside actor
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public shared ({ caller }) func createPoll(title : Text, description : Text, options : [Text]) : async Nat {
    // Authorization check
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create polls");
    };

    if (title == "") {
      Runtime.trap("Title cannot be empty!");
    };
    if (options.size() < 2 or options.size() > 10) {
      Runtime.trap("Number of options must be between 2 and 10");
    };

    let pollId = nextPollId;
    let newPoll : Poll = {
      id = pollId;
      title;
      description;
      options;
      status = #draft;
      createdAt = Time.now();
    };
    polls.add(pollId, newPoll);
    nextPollId += 1;
    pollId;
  };

  public shared ({ caller }) func activatePoll(pollId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can activate polls");
    };

    switch (polls.get(pollId)) {
      case (null) { Runtime.trap("Poll not found") };
      case (?poll) {
        if (poll.status == #closed) {
          Runtime.trap("Cannot activate closed poll");
        };
        let updatedPoll : Poll = { poll with status = #active };
        polls.add(pollId, updatedPoll);
      };
    };
  };

  public shared ({ caller }) func closePoll(pollId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can close polls");
    };

    switch (polls.get(pollId)) {
      case (null) { Runtime.trap("Poll not found") };
      case (?poll) {
        let updatedPoll : Poll = { poll with status = #closed };
        polls.add(pollId, updatedPoll);
      };
    };
  };

  public query ({ caller }) func getPoll(pollId : Nat) : async Poll {
    switch (polls.get(pollId)) {
      case (null) { Runtime.trap("Poll not found") };
      case (?poll) { poll };
    };
  };

  public query ({ caller }) func getActivePolls() : async [Poll] {
    polls.values().toArray().filter(
      func(poll) {
        poll.status == #active;
      }
    );
  };

  public query ({ caller }) func getAllPolls() : async [Poll] {
    polls.values().toArray();
  };

  public shared ({ caller }) func vote(pollId : Nat, optionIndex : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can vote");
    };

    switch (polls.get(pollId)) {
      case (null) { Runtime.trap("Poll not found") };
      case (?poll) {
        if (poll.status != #active) {
          Runtime.trap("Poll is not active");
        };
        if (optionIndex >= poll.options.size()) {
          Runtime.trap("Invalid option index");
        };

        let voters = switch (pollVoters.get(pollId)) {
          case (null) { Set.empty<Principal>() };
          case (?existing) { existing };
        };

        if (voters.contains(caller)) {
          Runtime.trap("Caller has already voted in this poll");
        };

        voters.add(caller);
        pollVoters.add(pollId, voters);

        let currentVotes = switch (votes.get(pollId)) {
          case (null) { List.empty<Nat>() };
          case (?existing) { existing };
        };
        currentVotes.add(optionIndex);
        votes.add(pollId, currentVotes);
      };
    };
  };

  public query ({ caller }) func getVoteCounts(pollId : Nat) : async [Nat] {
    switch (polls.get(pollId)) {
      case (null) { Runtime.trap("Poll not found") };
      case (?poll) {
        let votesForPoll = switch (votes.get(pollId)) {
          case (null) { List.empty<Nat>() };
          case (?existing) { existing };
        };

        let resultArray = Array.tabulate(
          poll.options.size(),
          func(i) {
            votesForPoll.values().filter(
              func(voteIndex) {
                voteIndex == i;
              }
            ).toArray().size();
          },
        );

        resultArray;
      };
    };
  };

  public query ({ caller }) func hasVoted(pollId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can check vote status");
    };

    switch (pollVoters.get(pollId)) {
      case (null) { false };
      case (?voters) {
        voters.contains(caller);
      };
    };
  };

  public query ({ caller }) func getAllVoteCounts(pollId : Nat) : async [Nat] {
    switch (polls.get(pollId)) {
      case (null) { Runtime.trap("Poll not found") };
      case (?poll) {
        let votesForPoll = switch (votes.get(pollId)) {
          case (null) { List.empty<Nat>() };
          case (?existing) { existing };
        };

        let resultArray = Array.tabulate(
          poll.options.size(),
          func(i) {
            votesForPoll.values().filter(
              func(voteIndex) {
                voteIndex == i;
              }
            ).toArray().size();
          },
        );

        resultArray;
      };
    };
  };
};
