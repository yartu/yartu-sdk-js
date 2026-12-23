import {
  GetChatConfigRequest,
  GetChatLoginTokenRequest,
  SaveChatMediaToDriveRequest,
  GrantRoomReadAccessRequest,
  ResolveChatUserRequest,
  StartRoomMeetingRequest,
  ListExternalOrganizationsRequest,
  ResolveExternalChatUserRequest,
  StartChatCallRequest,
  AnswerChatCallRequest,
  DeclineChatCallRequest,
  EndChatCallRequest,
  JoinChatCallRequest,
  GetChatCallRequest,
  GetActiveChatCallRequest,
  SetChatDndRequest,
  AckChatPushRequest,
  SetChatNotifyRouteRequest
} from './service-pb.cjs';

import { YChatClient } from './service-grpc-web-pb.cjs';
import { handleError, getDeviceId } from '../utils/helper';
import { CALL_ERRORS } from './callContract';

const parseJoin = (join) => {
  if (!join || Array.isArray(join)) return null;
  let configOverrides = {};
  try {
    const parsed = JSON.parse(join.getConfigOverrides() || '{}');
    if (parsed && typeof parsed === 'object') configOverrides = parsed;
  } catch {
    configOverrides = {};
  }
  return {
    domain: join.getDomain(),
    room: join.getRoom(),
    jwt: join.getJwt(),
    expiresAtMs: join.getExpiresAtMs(),
    video: join.getVideo(),
    configOverrides
  };
};

const callRpc = (client, rpc, request, metadata, map, onFail) =>
  new Promise((resolve, reject) => {
    client[rpc](request, metadata, (error, response) => {
      if (error) {
        handleError(error, reject);
      } else {
        const code = response.getCode();
        if (code == 0) {
          resolve({ code: 0, ...map(response) });
        } else {
          const failure = { code: code, message: response.getMessage() };
          if (onFail) onFail(response, failure);
          reject(failure);
        }
      }
    });
  });

export default (config) =>
  class Chat {
    endpoint = 'http://localhost:5001';
    client = undefined;
    metadata = undefined;

    constructor(config) {
      this.endpoint = config.endpoint;
      this.client = new YChatClient(this.endpoint, '', '');

      const yartu_token = window.localStorage.getItem('yartu-token');
      this.metadata = { Authentication: yartu_token };
    }

    getChatDeviceId() {
      return `YARTU_${getDeviceId()}`;
    }

    getChatConfig() {
      return new Promise((resolve, reject) => {
        const request = new GetChatConfigRequest();

        this.client.getChatConfig(request, this.metadata, (error, response) => {
          if (error) {
            handleError(error, reject);
          } else {
            const code = response.getCode();
            if (code == 0) {
              resolve({
                code: 0,
                enabled: response.getEnabled(),
                homeserverUrl: response.getHomeserverUrl(),
                serverName: response.getServerName(),
                userId: response.getUserId(),
                pushGatewayUrl: response.getPushGatewayUrl(),
                botUserId: response.getBotUserId(),
                botEnabled: response.getBotEnabled(),
                notifyRoute: response.getNotifyRoute(),
                callsEnabled: response.getCallsEnabled(),
                callRingMax: response.getCallRingMax(),
                presenceEnabled: response.getPresenceEnabled(),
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

    getChatLoginToken() {
      return new Promise((resolve, reject) => {
        const request = new GetChatLoginTokenRequest();

        this.client.getChatLoginToken(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();
              if (code == 0) {
                resolve({
                  code: 0,
                  token: response.getToken(),
                  expiresIn: response.getExpiresIn(),
                  deviceId: this.getChatDeviceId(),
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

    saveChatMediaToDrive(mxcUri, repoId, path, roomId) {
      return new Promise((resolve, reject) => {
        const request = new SaveChatMediaToDriveRequest();
        request.setMxcUri(mxcUri);
        request.setRepoId(repoId);
        request.setPath(path);
        request.setRoomId(roomId);

        this.client.saveChatMediaToDrive(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();
              if (code == 0) {
                resolve({
                  code: 0,
                  name: response.getName(),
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

    grantRoomReadAccess(roomId, repoId, path) {
      return new Promise((resolve, reject) => {
        const request = new GrantRoomReadAccessRequest();
        request.setRoomId(roomId);
        request.setRepoId(repoId);
        request.setPath(path);

        this.client.grantRoomReadAccess(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();
              if (code == 0) {
                resolve({
                  code: 0,
                  granted: response.getGranted(),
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

    resolveChatUser(username) {
      return new Promise((resolve, reject) => {
        const request = new ResolveChatUserRequest();
        request.setUsername(username);

        this.client.resolveChatUser(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();
              if (code == 0) {
                resolve({
                  code: 0,
                  mxid: response.getMxid(),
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

    resolveExternalChatUser(address) {
      return new Promise((resolve, reject) => {
        const request = new ResolveExternalChatUserRequest();
        request.setAddress(address);

        this.client.resolveExternalChatUser(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();
              if (code == 0) {
                resolve({
                  code: 0,
                  userId: response.getUserId(),
                  displayName: response.getDisplayName(),
                  unverified: response.getUnverified(),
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

    startRoomMeeting(roomId, title) {
      return new Promise((resolve, reject) => {
        const request = new StartRoomMeetingRequest();
        request.setRoomId(roomId);
        request.setTitle(title);

        this.client.startRoomMeeting(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();
              if (code == 0) {
                resolve({
                  code: 0,
                  uuid: response.getUuid(),
                  added: response.getAdded(),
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

    listExternalOrganizations() {
      return new Promise((resolve, reject) => {
        const request = new ListExternalOrganizationsRequest();

        this.client.listExternalOrganizations(
          request,
          this.metadata,
          (error, response) => {
            if (error) {
              handleError(error, reject);
            } else {
              const code = response.getCode();
              if (code == 0) {
                resolve({
                  code: 0,
                  serverName: response.getServerName(),
                  contact: response.getContact(),
                  realmMode: response.getRealmMode(),
                  allowlist: response.getAllowlistList(),
                  organizations: response.getOrganizationsList().map((o) => ({
                    serverName: o.getServerName(),
                    name: o.getName(),
                    domain: o.getDomain(),
                    status: o.getStatus(),
                    allowed: o.getAllowed()
                  })),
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

    startChatCall(roomId, video, ring, deviceId = this.getChatDeviceId()) {
      const request = new StartChatCallRequest();
      request.setRoomId(roomId);
      request.setVideo(video);
      request.setRing(ring);
      request.setDeviceId(deviceId);
      return callRpc(
        this.client,
        'startChatCall',
        request,
        this.metadata,
        (r) => ({
          callId: r.getCallId(),
          state: r.getState(),
          notificationType: r.getNotificationType(),
          merged: r.getMerged(),
          lifetimeMs: r.getLifetimeMs(),
          serverNowMs: r.getServerNowMs()
        }),
        (r, failure) => {
          if (failure.message === CALL_ERRORS.CALLEE_BUSY) failure.callId = r.getCallId();
        }
      );
    }

    answerChatCall(callId, deviceId = this.getChatDeviceId()) {
      const request = new AnswerChatCallRequest();
      request.setCallId(callId);
      request.setDeviceId(deviceId);
      return callRpc(
        this.client,
        'answerChatCall',
        request,
        this.metadata,
        (r) => ({
          join: parseJoin(r.getJoin()),
          serverNowMs: r.getServerNowMs()
        })
      );
    }

    declineChatCall(callId, deviceId = this.getChatDeviceId()) {
      const request = new DeclineChatCallRequest();
      request.setCallId(callId);
      request.setDeviceId(deviceId);
      return callRpc(
        this.client,
        'declineChatCall',
        request,
        this.metadata,
        () => ({})
      );
    }

    endChatCall(callId) {
      const request = new EndChatCallRequest();
      request.setCallId(callId);
      return callRpc(
        this.client,
        'endChatCall',
        request,
        this.metadata,
        (r) => ({
          endReason: r.getEndReason()
        })
      );
    }

    joinChatCall(callId, deviceId = this.getChatDeviceId()) {
      const request = new JoinChatCallRequest();
      request.setCallId(callId);
      request.setDeviceId(deviceId);
      return callRpc(
        this.client,
        'joinChatCall',
        request,
        this.metadata,
        (r) => ({
          join: parseJoin(r.getJoin()),
          serverNowMs: r.getServerNowMs()
        })
      );
    }

    getChatCall(callId) {
      const request = new GetChatCallRequest();
      request.setCallId(callId);
      return callRpc(
        this.client,
        'getChatCall',
        request,
        this.metadata,
        (r) => {
          const caller = r.getCaller();
          const participants = r.getParticipants();
          return {
            state: r.getState(),
            kind: r.getKind(),
            scope: r.getScope(),
            roomId: r.getRoomId(),
            caller: caller
              ? {
                  mxid: caller.getMxid(),
                  displayName: caller.getDisplayName(),
                  avatarMxc: caller.getAvatarMxc()
                }
              : null,
            endReason: r.getEndReason(),
            remainingMs: r.getRemainingMs(),
            serverNowMs: r.getServerNowMs(),
            participants: participants
              ? {
                  total: participants.getTotal(),
                  accepted: participants.getAccepted(),
                  declined: participants.getDeclined(),
                  selfState: participants.getSelfState()
                }
              : null
          };
        }
      );
    }

    getActiveChatCall() {
      const request = new GetActiveChatCallRequest();
      return callRpc(
        this.client,
        'getActiveChatCall',
        request,
        this.metadata,
        (r) => ({
          found: r.getFound(),
          callId: r.getCallId(),
          state: r.getState(),
          direction: r.getDirection(),
          kind: r.getKind(),
          scope: r.getScope(),
          roomId: r.getRoomId(),
          remainingMs: r.getRemainingMs(),
          serverNowMs: r.getServerNowMs()
        })
      );
    }

    setChatDnd(enabled, untilMs = 0) {
      const request = new SetChatDndRequest();
      request.setEnabled(enabled);
      request.setUntilMs(untilMs);
      return callRpc(
        this.client,
        'setChatDnd',
        request,
        this.metadata,
        (r) => ({
          enabled: r.getEnabled(),
          untilMs: r.getUntilMs()
        })
      );
    }

    ackChatPush(callId, pushkey) {
      const request = new AckChatPushRequest();
      request.setCallId(callId);
      request.setPushkey(pushkey);
      return callRpc(this.client, 'ackChatPush', request, this.metadata, () => ({}));
    }

    setChatNotifyRoute(mode) {
      const request = new SetChatNotifyRouteRequest();
      request.setMode(mode);
      return callRpc(
        this.client,
        'setChatNotifyRoute',
        request,
        this.metadata,
        (r) => ({ mode: r.getMode() })
      );
    }
  };
