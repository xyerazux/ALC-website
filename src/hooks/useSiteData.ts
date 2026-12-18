import { useEffect, useState } from 'react';
import { DEFAULT_CONTACT_INFO, DEFAULT_SITE_PROFILE } from '../config/site';
import { fetchContactInfo, fetchSiteProfile } from '../services/publicContentService';
import type { ContactInfo, SiteProfile } from '../types/content';

export function useSiteProfile(): { profile: SiteProfile; loading: boolean } {
  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_SITE_PROFILE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchSiteProfile()
      .then((data) => {
        if (active) setProfile(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { profile, loading };
}

export function useContactInfo(): { contact: ContactInfo; loading: boolean } {
  const [contact, setContact] = useState<ContactInfo>(DEFAULT_CONTACT_INFO);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchContactInfo()
      .then((data) => {
        if (active) setContact(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { contact, loading };
}
