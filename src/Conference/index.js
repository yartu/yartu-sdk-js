import {
  ListConferenceRequest,
  GetConferenceRequest,
  UpsertInstantConferenceRequest,
  StartConferenceRequest,
  FinishConferenceRequest,
  DeleteConferenceRequest,
  ShareConferenceRequest,
  UnshareConferenceRequest,
  UpsertConferenceRequest,
  SessionParticipant,
  UpsertSessionParticipantRequest,
  ListConferenceRecordsRequest,
  DeleteRecordRequest,
  ListSessionParticipantRequest,
  CheckPublicConferenceRequest,
  GetPublicConferenceRequest,
  StartPublicConferenceRequest,
  DuplicateConferenceRequest,
  LockConferenceRequest,
  CallYartuUserRequest,
  TakeCallRequest,
  CancelCallRequest,
  ConvertToScheduledConferenceRequest,
  CopyConferenceRecordToDriveRequest,
  ListTranscriptsRequest,
  GetTranscriptRequest,
  DownloadTranscriptRequest,
  DeleteTranscriptRequest,
  GetTranscriptDefaultsRequest,
  SetTranscriptOptionsRequest,
  GetMeetingTranscriptRequest,
  GetTranscriptAccessRequest,
  UpdateTranscriptAccessRequest,
  GetLiveCaptionTokenRequest,
  RequestJoinRequest,
  GetJoinStatusRequest,
  CancelJoinRequest,
  ListJoinRequestsRequest,
  AnswerJoinRequestRequest
} from './service-pb.cjs';

import { Query } from '../utils/definitions_pb.cjs';
import { YConferenceClient } from './service-grpc-web-pb.cjs';
import { handleError } from '../utils/helper';

export default (config) =>
  class Conference {
    endpoint = 'http://localhost:5001';
    client = undefined;
    yartuSdk = undefined;
    shareUuid = undefined;

    constructor(config) {
      this.endpoint = config.endpoint;
      this.client = new YConferenceClient(this.endpoint, '', '');
      const yartu_token = window.localStorage.getItem('yartu-token');
      this.metadata = { Authentication: yartu_token };
    }

    listConference(query = {}) {
      return new Promise((resolve, reject) => {
        const request = new ListConferenceRequest();
        const queryData = new Query();

        request.setQuery(queryData);
        request.setIsInvited(query.isInvited);

        this.client.listConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                const dataList = response
                  .getSessionList()
                  .map((data) => data.toObject());
                resolve({
                  conferences: dataList,
                  pagination: response.getPagination().toObject()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    getConference(conferenceUuid) {
      return new Promise((resolve, reject) => {
        const request = new GetConferenceRequest();
        request.setUuid(conferenceUuid);
        this.client.getConference(request, this.metadata, (error, response) => {
          if (error) {
            handleError(error, reject);
          } else {
            const code = response.getCode();

            if (code == 0) {
              resolve({
                code,
                conference: response.toObject().session
              });
            } else {
              reject({
                code: code,
                message: response.getMessage()
              });
            }
          }
        });
      });
    }

    upsertInstantConference() {
      return new Promise((resolve, reject) => {
        const request = new UpsertInstantConferenceRequest();

        this.client.upsertInstantConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  conference: response.toObject().session
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    startConference(conferenceUuid, password = '') {
      return new Promise((resolve, reject) => {
        const request = new StartConferenceRequest();
        request.setUuid(conferenceUuid);
        request.setPassword(password);

        this.client.startConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  key: response.getKey(),
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  key: '',
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    finishConference(conferenceUuid) {
      return new Promise((resolve, reject) => {
        const request = new FinishConferenceRequest();
        request.setUuid(conferenceUuid);

        this.client.finishConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    deleteConference(conferenceId) {
      return new Promise((resolve, reject) => {
        const request = new DeleteConferenceRequest();
        request.setId(conferenceId);

        this.client.deleteConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    shareConference(sharedData) {
      return new Promise((resolve, reject) => {
        const request = new ShareConferenceRequest();
        request.setUuid(sharedData.uuid);

        const participantsList = [];
        for (const participant of sharedData.participantsList) {
          // console.log('participant:', participant);
          const sessionParticipant = new SessionParticipant();
          sessionParticipant.setUsername(participant.username);
          sessionParticipant.setParticipantType(1);
          sessionParticipant.setIsGroup(participant.isGroup);
          participantsList.push(sessionParticipant);
        }
        // console.log('shareConference:participantsList:', participantsList);
        request.setParticipantListList(participantsList);

        this.client.shareConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    unshareConference(sharedData) {
      return new Promise((resolve, reject) => {
        const request = new UnshareConferenceRequest();
        request.setUuid(sharedData.uuid);

        const participantsList = [];
        for (const participant of sharedData.participantsList) {
          const sessionParticipant = new SessionParticipant();
          sessionParticipant.setId(participant.id);
          sessionParticipant.setUsername(participant.username);
          participantsList.push(sessionParticipant);
        }

        request.setParticipantListList(participantsList);

        this.client.unshareConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    upsertConference(conferenceData) {
      return new Promise((resolve, reject) => {
        const request = new UpsertConferenceRequest();

        // console.log('upsertConference:conferenceData:', conferenceData);

        request.setId(conferenceData.id);
        request.setName(conferenceData.name);
        request.setRrule(conferenceData.rrule);
        request.setScheduledToStartAt(conferenceData.scheduledToStartAt);
        request.setTimezone(conferenceData.timezone);

        if (conferenceData.hasDuration) {
          request.setDuration(conferenceData.duration);
        }

        if (conferenceData.hasPassword) {
          request.setPassword(conferenceData.password);
        }

        for (const participant of conferenceData.participantsList) {
          const sessionParticipant = new SessionParticipant();
          sessionParticipant.setEmail(participant.email);
          sessionParticipant.setUsername(participant.username);
          sessionParticipant.setIsGroup(participant.isGroup);
          sessionParticipant.setParticipantType(participant.participant_type);
          request.addParticipants(sessionParticipant);
        }

        const reminderList = conferenceData.reminderList.map((r) => r.value);
        request.setReminderList(reminderList);

        this.client.upsertConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  message: response.getMessage(),
                  uuid: response.getUuid()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage(),
                  uuid: null
                });
              }
            }
          }
        );
      });
    }

    upsertSessionUser(sharedData) {
      return new Promise((resolve, reject) => {
        const request = new UpsertSessionParticipantRequest();
        request.setId(sharedData.id);
        request.setEmail(sharedData.email);
        request.setUserType(sharedData.userType);

        this.client.upsertSessionUser(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    listConferenceRecords(conferenceUuid = null) {
      return new Promise((resolve, reject) => {
        const request = new ListConferenceRecordsRequest();
        request.setUuid(conferenceUuid);

        this.client.listConferenceRecords(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                const dataList = response
                  .getRecordList()
                  .map((data) => data.toObject());
                resolve({
                  code,
                  records: dataList,
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    deleteRecord(recordId) {
      return new Promise((resolve, reject) => {
        const request = new DeleteRecordRequest();
        request.setId(recordId);

        this.client.deleteRecord(request, this.metadata, (error, response) => {
          if (error) {
            handleError(error, reject);
          } else {
            const code = response.getCode();

            if (code == 0) {
              resolve({
                code,
                message: response.getMessage()
              });
            } else {
              reject({
                code: code,
                message: response.getMessage()
              });
            }
          }
        });
      });
    }

    listSessionParticipant(conferenceUuid) {
      return new Promise((resolve, reject) => {
        const request = new ListSessionParticipantRequest();
        request.setUuid(conferenceUuid);

        this.client.listSessionParticipant(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  data: response.toObject(),
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    checkPublicConference(conferenceUuid) {
      return new Promise((resolve, reject) => {
        const request = new CheckPublicConferenceRequest();
        request.setUuid(conferenceUuid);

        this.client.checkPublicConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    getPublicConference(conferenceUuid, name, requestUuid = '') {
      return new Promise((resolve, reject) => {
        const request = new GetPublicConferenceRequest();
        request.setUuid(conferenceUuid);
        request.setName(name);
        request.setRequestUuid(requestUuid);

        this.client.getPublicConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  conference: response.toObject().session,
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    startPublicConference(conferenceUuid, password) {
      return new Promise((resolve, reject) => {
        const request = new StartPublicConferenceRequest();
        request.setUuid(conferenceUuid);
        request.setPassword(password);

        this.client.startPublicConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  key: response.getKey(),
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  key: null,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    duplicateConference(conferenceId) {
      return new Promise((resolve, reject) => {
        const request = new DuplicateConferenceRequest();
        request.setId(conferenceId);

        this.client.duplicateConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  message: response.getMessage(),
                  uuid: response.getUuid()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    lockConference(conferenceUuid, locked = false) {
      return new Promise((resolve, reject) => {
        const request = new LockConferenceRequest();
        request.setUuid(conferenceUuid);
        request.setLocked(locked);

        this.client.lockConference(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    callYartuUser(conferenceData) {
      return new Promise((resolve, reject) => {
        const request = new CallYartuUserRequest();

        const sessionParticipant = new SessionParticipant();

        if (conferenceData.id) {
          sessionParticipant.setId(conferenceData.id);
        }

        if (conferenceData.email) {
          sessionParticipant.setEmail(conferenceData.email);
        }

        if (conferenceData.username) {
          sessionParticipant.setUsername(conferenceData.username);
        }

        if (conferenceData.isGroup) {
          sessionParticipant.setIsGroup(conferenceData.isGroup);
        }

        request.setParticipant(sessionParticipant);

        this.client.callYartuUser(request, this.metadata, (error, response) => {
          if (error) {
            handleError(error, reject);
          } else {
            const code = response.getCode();
            const session = response.getSession();
            try {
              if (code == 0) {
                resolve({
                  code: code,
                  message: response.getMessage(),
                  session: session ? session.toObject() : {},
                  isUserOnline: response.getIsUserOnline()
                });
              }
            } catch (error_) {
              console.log(`[error] on callYartuUser, err: ${error_}`);
              reject({
                code: code,
                message: response.getMessage()
              });
            }
          }
        });
      });
    }

    takeCall(sessionUuid, status) {
      return new Promise((resolve, reject) => {
        const request = new TakeCallRequest();

        request.setUuid(sessionUuid);
        request.setStatus(status);

        this.client.takeCall(request, this.metadata, (error, response) => {
          if (error) {
            handleError(error, reject);
          } else {
            const code = response.getCode();

            if (code == 0) {
              resolve({
                code,
                message: response.getMessage()
              });
            } else {
              reject({
                code: code,
                message: response.getMessage()
              });
            }
          }
        });
      });
    }

    convertToScheduledConference(sessionUuid, name) {
      return new Promise((resolve, reject) => {
        const request = new ConvertToScheduledConferenceRequest();

        request.setUuid(sessionUuid);
        request.setName(name);

        this.client.convertToScheduledConference(request, this.metadata, (error, response) => {
          if (error) {
            handleError(error, reject);
          } else {
            const code = response.getCode();

            if (code == 0) {
              resolve({
                code,
                message: response.getMessage()
              });
            } else {
              reject({
                code: code,
                message: response.getMessage()
              });
            }
          }
        });
      });
    }

    cancelCall(sessionUuid) {
      return new Promise((resolve, reject) => {
        const request = new CancelCallRequest();

        request.setUuid(sessionUuid);

        this.client.cancelCall(request, this.metadata, (error, response) => {
          if (error) {
            handleError(error, reject);
          } else {
            const code = response.getCode();

            if (code == 0) {
              resolve({
                code,
                message: response.getMessage()
              });
            } else {
              reject({
                code: code,
                message: response.getMessage()
              });
            }
          }
        });
      });
    }

    copyConferenceRecordToDrive(sessionId, recordUUID, repoId, path) {
      return new Promise((resolve, reject) => {
        const request = new CopyConferenceRecordToDriveRequest();
        request.setSessionId(sessionId);
        request.setRecordUuid(recordUUID);
        request.setRepoId(repoId);
        request.setPath(path);

        this.client.copyConferenceRecordToDrive(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    listTranscripts(query = {}) {
      return new Promise((resolve, reject) => {
        const request = new ListTranscriptsRequest();
        const queryData = new Query();
        if (query.page) queryData.setPage(query.page);
        if (query.perPage) queryData.setPerPage(query.perPage);
        request.setQuery(queryData);

        this.client.listTranscripts(request, this.metadata, (error, response) => {
          if (error) {
            handleError(error, reject);
          } else {
            const code = response.getCode();

            if (code == 0) {
              const pagination = response.getPagination();
              resolve({
                code,
                transcripts: response.getTranscriptList().map((t) => t.toObject()),
                pagination: pagination ? pagination.toObject() : {}
              });
            } else {
              reject({
                code: code,
                message: response.getMessage()
              });
            }
          }
        });
      });
    }

    getTranscript(transcriptUuid) {
      return new Promise((resolve, reject) => {
        const request = new GetTranscriptRequest();
        request.setUuid(transcriptUuid);

        this.client.getTranscript(request, this.metadata, (error, response) => {
          if (error) {
            handleError(error, reject);
          } else {
            const code = response.getCode();

            if (code == 0) {
              const data = response.toObject();
              resolve({
                code,
                transcript: data.transcript,
                speakers: data.speakersList,
                segments: data.segmentsList
              });
            } else {
              reject({
                code: code,
                message: response.getMessage()
              });
            }
          }
        });
      });
    }

    downloadTranscript(transcriptUuid, format = 'txt') {
      return new Promise((resolve, reject) => {
        if (format !== 'txt' && format !== 'vtt') {
          reject({ code: 1, message: 'invalid_format' });
          return;
        }
        const request = new DownloadTranscriptRequest();
        request.setUuid(transcriptUuid);
        request.setFormat(format);

        this.client.downloadTranscript(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  filename: response.getFilename(),
                  mimeType: response.getMimeType(),
                  content: response.getContent_asU8()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    deleteTranscript(transcriptUuid) {
      return new Promise((resolve, reject) => {
        const request = new DeleteTranscriptRequest();
        request.setUuid(transcriptUuid);

        this.client.deleteTranscript(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();

              if (code == 0) {
                resolve({
                  code,
                  message: response.getMessage()
                });
              } else {
                reject({
                  code: code,
                  message: response.getMessage()
                });
              }
            }
          }
        );
      });
    }

    unaryCall(method, request, map = (response) => ({})) {
      return new Promise((resolve, reject) => {
        this.client[method](request, this.metadata, (error, response) => {
          if (error) {
            handleError(error, reject);
          } else {
            const code = response.getCode();

            if (code == 0) {
              resolve({ code, message: response.getMessage(), ...map(response) });
            } else {
              reject({
                code: code,
                message: response.getMessage()
              });
            }
          }
        });
      });
    }

    getTranscriptDefaults() {
      return this.unaryCall('getTranscriptDefaults', new GetTranscriptDefaultsRequest(), (r) => r.toObject());
    }

    setTranscriptOptions({ sessionUuid = '', callUuid = '', language = 'tr', autoLanguage = false, allowLateJoiners = true } = {}) {
      const request = new SetTranscriptOptionsRequest();
      request.setSessionUuid(sessionUuid);
      request.setCallUuid(callUuid);
      request.setLanguage(language);
      request.setAutoLanguage(autoLanguage);
      request.setAllowLateJoiners(allowLateJoiners);
      return this.unaryCall('setTranscriptOptions', request);
    }

    getMeetingTranscript({ sessionUuid = '', callUuid = '' } = {}) {
      const request = new GetMeetingTranscriptRequest();
      request.setSessionUuid(sessionUuid);
      request.setCallUuid(callUuid);
      return this.unaryCall('getMeetingTranscript', request, (r) => ({
        status: r.getStatus(),
        transcriptUuid: r.getTranscriptUuid()
      }));
    }

    getLiveCaptionToken(room) {
      const request = new GetLiveCaptionTokenRequest();
      request.setRoom(room);
      return this.unaryCall('getLiveCaptionToken', request, (r) => ({ token: r.getToken(), expiresAt: r.getExpiresAt() }));
    }

    getTranscriptAccess(transcriptUuid) {
      const request = new GetTranscriptAccessRequest();
      request.setUuid(transcriptUuid);
      return this.unaryCall('getTranscriptAccess', request, (r) => ({
        allowLateJoiners: r.getAllowLateJoiners(),
        entries: r.getEntriesList().map((e) => e.toObject())
      }));
    }

    updateTranscriptAccess({ uuid, allowLateJoiners, grantUsernames = [], revokeUsernames = [] }) {
      const request = new UpdateTranscriptAccessRequest();
      request.setUuid(uuid);
      if (typeof allowLateJoiners === 'boolean') request.setAllowLateJoiners(allowLateJoiners);
      request.setGrantUsernamesList(grantUsernames);
      request.setRevokeUsernamesList(revokeUsernames);
      return this.unaryCall('updateTranscriptAccess', request);
    }

    requestJoin(conferenceUuid, { password = '', guestName = '', guestToken = '' } = {}) {
      const request = new RequestJoinRequest();
      request.setUuid(conferenceUuid);
      request.setPassword(password);
      request.setGuestName(guestName);
      request.setGuestToken(guestToken);
      return this.unaryCall('requestJoin', request, (r) => ({
        requestUuid: r.getRequestUuid(),
        status: r.getStatus(),
        expiresIn: r.getExpiresIn(),
        guestToken: r.getGuestToken()
      }));
    }

    getJoinStatus(requestUuid) {
      const request = new GetJoinStatusRequest();
      request.setRequestUuid(requestUuid);
      return this.unaryCall('getJoinStatus', request, (r) => ({ status: r.getStatus(), key: r.getKey() }));
    }

    cancelJoin(requestUuid) {
      const request = new CancelJoinRequest();
      request.setRequestUuid(requestUuid);
      return this.unaryCall('cancelJoin', request);
    }

    listJoinRequests(conferenceUuid) {
      const request = new ListJoinRequestsRequest();
      request.setUuid(conferenceUuid);
      return this.unaryCall('listJoinRequests', request, (r) => ({ requests: r.getRequestsList().map((i) => i.toObject()) }));
    }

    answerJoinRequest(requestUuid, accept) {
      const request = new AnswerJoinRequestRequest();
      request.setRequestUuid(requestUuid);
      request.setAccept(accept);
      return this.unaryCall('answerJoinRequest', request);
    }
  };
