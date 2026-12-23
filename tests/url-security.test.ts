import { describe, it, expect } from 'vitest';
import { parseSource, isPublicAddress, validateDestination, detectFormat, sanitizeFilename } from '@vidload/media-core';
describe('URL normalization and platform detection', () => {
  it.each([
    [' https://instagram.com/reels/Abc_12/?igsh=tracking#x ', 'instagram', 'https://www.instagram.com/reel/Abc_12/'],
    ['https://youtu.be/abcdefghijk?t=1', 'youtube', 'https://www.youtube.com/watch?v=abcdefghijk'],
    ['https://m.youtube.com/shorts/abcdefghijk', 'youtube', 'https://www.youtube.com/watch?v=abcdefghijk'],
    ['https://facebook.com/demo/videos/12345/?tracking=1', 'facebook', 'https://www.facebook.com/watch/?v=12345'],
    ['https://www.snapchat.com/spotlight/W7_EDlXWTBiXAEEniNoMPw?utm=1', 'snapchat', 'https://www.snapchat.com/spotlight/W7_EDlXWTBiXAEEniNoMPw'],
    ['https://www.snapchat.com/@creator_name/spotlight/Abc_123/', 'snapchat', 'https://www.snapchat.com/spotlight/Abc_123'],
    ['https://story.snapchat.com/s/StoryId_99', 'snapchat', 'https://story.snapchat.com/s/StoryId_99'],
    ['https://t.snapchat.com/AbCdEf123/', 'snapchat', 'https://t.snapchat.com/AbCdEf123'],
    ['https://www.instagram.com/share/reel/Abc_123?utm_source=ig_web', 'instagram', 'https://www.instagram.com/share/reel/Abc_123/'],
    ['https://web.facebook.com/share/r/Abc_987/', 'facebook', 'https://www.facebook.com/share/r/Abc_987/'],
    ['https://fb.watch/XyZ123/?ref=share', 'facebook', 'https://fb.watch/XyZ123/'],
    ['https://media.vidload.test/media/original.mp4?utm_source=unused', 'owned-test', 'https://media.vidload.test/media/original.mp4']
  ])('%s', (raw, platform, normalized) => { expect(parseSource(raw)).toMatchObject({ platform, url: normalized }); });
  it.each(['invalid', 'javascript:alert(1)', 'http://instagram.com/p/a/', 'https://user:password@instagram.com/p/a/', 'https://instagram.com:444/p/a/', 'https://instagram.com/\\evil', 'https://instagram.com/p/a/\nmalicious'])('rejects malformed URL %s', raw => expect(() => parseSource(raw)).toThrow());
  it.each(['https://instagram.com.attacker.example/p/abc/', 'https://snapchat.com.evil.example/spotlight/abc', 'https://evil.example/a.mp4', 'https://instagram.com./p/a/'])('rejects unlisted hosts %s', raw => expect(() => parseSource(raw)).toThrow());
  it.each(['https://127.0.0.1/a', 'https://2130706433/a', 'https://0x7f000001/a', 'https://[::1]/a', 'https://localhost/a', 'https://169.254.169.254/a'])('blocks numeric/local URL %s', raw => expect(() => parseSource(raw)).toThrow());
  it.each(['https://instagram.com/person/', 'https://youtube.com/watch?v=short', 'https://facebook.com/profile.php?id=1', 'https://www.snapchat.com/add/someone', 'https://snapchat.com/settings'])('rejects non-media URL %s', raw => expect(() => parseSource(raw)).toThrow());
});
describe('network boundaries', () => {
  it.each(['127.0.0.1', '10.0.0.1', '172.16.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1', '::1', 'fc00::1', 'fe80::1', '::ffff:127.0.0.1', '2001:db8::1'])('blocks private/reserved %s', address => expect(isPublicAddress(address)).toBe(false));
  it.each(['1.1.1.1', '8.8.8.8', '2606:4700:4700::1111'])('accepts public %s', address => expect(isPublicAddress(address)).toBe(true));
  it('does not grant arbitrary loopback or redirect ports', () => {
    const policy = { allowedHosts: ['cdn.example'], maxBytes: 1, timeoutMs: 1, fixtureOrigin: 'http://127.0.0.1:1234' };
    expect(validateDestination(new URL('http://127.0.0.1:1234/media/original.mp4'), policy)).toBe(true);
    for (const url of ['http://127.0.0.1:1235/a', 'http://169.254.169.254/a', 'https://cdn.example.evil/a', 'https://user@cdn.example/a', 'https://cdn.example:444/a']) expect(validateDestination(new URL(url), policy)).toBe(false);
  });
  it('rejects HTML disguised as a video', () => expect(() => detectFormat(Buffer.from('<html>error</html>'), 'video/mp4')).toThrow());
  it('sanitizes filenames against traversal and header injection', () => {
    expect(sanitizeFilename('../../evil\r\nname".mp4', 'mp4')).toBe('evilname.mp4');
    expect(sanitizeFilename('clip video name', 'mp4')).toBe('clip-video-name.mp4');
    expect(sanitizeFilename('', 'webm')).toBe('vidload-media.webm');
    expect(sanitizeFilename('..\\secret\\file.mp4', 'mp4')).toBe('file.mp4');
  });
});
