import * as Clipboard from 'expo-clipboard';
import React, { useState } from 'react';
import { Alert, TextInput, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { SectionLabel } from '@/components/SectionLabel';
import { useTranslation } from '@/i18n/context';
import { isFamilySyncConfigured } from '@/lib/sync/config';
import { apiCreateFamily, apiJoinFamily, SyncApiError } from '@/lib/sync/api';
import { runFamilySync } from '@/lib/sync/run-sync';
import { useSyncLink } from '@/store/sync';

/** Opt-in multi-device sync (Neon-backed API). Hidden when EXPO_PUBLIC_SYNC_API_URL is unset. */
export function DeviceSyncSection() {
  const { t } = useTranslation();
  const sync = useSyncLink();
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isFamilySyncConfigured()) {
    return null;
  }

  const linked = Boolean(sync.deviceToken);

  const onCreate = async () => {
    setBusy(true);
    try {
      const res = await apiCreateFamily();
      sync.linkDevice({
        familyId: res.familyId,
        inviteCode: res.inviteCode,
        deviceToken: res.deviceToken,
      });
      Alert.alert(t('sync.createdTitle'), t('sync.createdMessage', { code: res.inviteCode }));
    } catch (e) {
      const message = e instanceof SyncApiError ? e.message : t('sync.errorGeneric');
      sync.setLastError(message);
      Alert.alert(t('sync.errorTitle'), message);
    } finally {
      setBusy(false);
    }
  };

  const onJoin = async () => {
    if (!joinCode.trim()) {
      Alert.alert(t('sync.errorTitle'), t('sync.joinCodeRequired'));
      return;
    }
    setBusy(true);
    try {
      const res = await apiJoinFamily(joinCode);
      sync.linkDevice({
        familyId: res.familyId,
        inviteCode: res.inviteCode,
        deviceToken: res.deviceToken,
      });
      setJoinCode('');
      Alert.alert(t('sync.joinedTitle'), t('sync.joinedMessage'));
    } catch (e) {
      const message = e instanceof SyncApiError ? e.message : t('sync.errorGeneric');
      sync.setLastError(message);
      Alert.alert(t('sync.errorTitle'), message);
    } finally {
      setBusy(false);
    }
  };

  const onSyncNow = async () => {
    if (!sync.deviceToken) return;
    setBusy(true);
    try {
      const result = await runFamilySync(sync.deviceToken, sync.serverRevision);
      if (!result.ok) {
        sync.setLastError(result.error);
        Alert.alert(t('sync.errorTitle'), result.error);
        return;
      }
      sync.setServerRevision(result.revision);
      sync.setLastSynced(new Date().toISOString());
      Alert.alert(t('sync.successTitle'), t('sync.successMessage'));
    } finally {
      setBusy(false);
    }
  };

  const copyInvite = async () => {
    if (!sync.inviteCode) return;
    await Clipboard.setStringAsync(sync.inviteCode);
    Alert.alert(t('sync.copiedTitle'), t('sync.copiedMessage'));
  };

  return (
    <>
      <SectionLabel>{t('sync.section')}</SectionLabel>
      {linked ? (
        <Card>
          <AppText variant="body" bold>
            {t('sync.linkedTitle')}
          </AppText>
          <AppText variant="body" style={{ marginTop: 8 }}>
            {t('sync.inviteLabel')}: {sync.inviteCode}
          </AppText>
          {sync.lastSyncedAt ? (
            <AppText variant="caption" style={{ marginTop: 4 }}>
              {t('sync.lastSynced', { date: new Date(sync.lastSyncedAt).toLocaleString() })}
            </AppText>
          ) : null}
          {sync.lastError ? (
            <AppText variant="caption" style={{ marginTop: 4 }}>
              {sync.lastError}
            </AppText>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <AppButton
              label={t('sync.syncNow')}
              onPress={onSyncNow}
              disabled={busy}
              style={{ flexGrow: 1 }}
            />
            <AppButton
              label={t('sync.copyCode')}
              variant="secondary"
              onPress={copyInvite}
              disabled={busy}
              style={{ flexGrow: 1 }}
            />
          </View>
          <AppButton
            label={t('sync.unlink')}
            variant="secondary"
            onPress={() => {
              sync.unlinkDevice();
            }}
            disabled={busy}
            style={{ marginTop: 8 }}
          />
        </Card>
      ) : (
        <Card>
          <AppText variant="body">{t('sync.description')}</AppText>
          <AppButton
            label={t('sync.createFamily')}
            onPress={onCreate}
            disabled={busy}
            style={{ marginTop: 12 }}
          />
          <AppText variant="caption" style={{ marginTop: 16 }}>
            {t('sync.joinHint')}
          </AppText>
          <TextInput
            value={joinCode}
            onChangeText={setJoinCode}
            autoCapitalize="characters"
            placeholder={t('sync.joinPlaceholder')}
            style={{
              borderWidth: 1,
              borderColor: '#d4c4a8',
              borderRadius: 8,
              padding: 12,
              marginTop: 8,
            }}
          />
          <AppButton
            label={t('sync.joinFamily')}
            variant="secondary"
            onPress={onJoin}
            disabled={busy}
            style={{ marginTop: 8 }}
          />
        </Card>
      )}
    </>
  );
}